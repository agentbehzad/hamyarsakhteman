import type { MetadataRoute } from "next";
import { buildCategoryIndex, categoryHref } from "@/lib/taxonomy";
import type { PublicCategory } from "@/lib/types";

const BASE = "https://hamyarsakhteman.ir";

// Static pages of the SPA shell
const STATIC_ROUTES = [
  "", "/services", "/materials", "/pros", "/projects", "/blog",
  "/calculators", "/estimator",
  "/about", "/contact", "/pricing", "/request", "/register-pro", "/login",
];

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = STATIC_ROUTES.map((r) => ({
    url: `${BASE}${r}`,
    lastModified: new Date(),
    changeFrequency: r === "" ? "daily" : "weekly",
    priority: r === "" ? 1 : 0.7,
  }));

  try {
    // Prisma is loaded lazily to avoid issues at build time if DB is absent
    const { PrismaClient } = await import("@prisma/client");
    const db = new PrismaClient();
    const [cities, categories, pros, posts] = await Promise.all([
      db.city.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
      db.category.findMany({
        where: { isActive: true },
        orderBy: [{ level: "asc" }, { sortOrder: "asc" }],
      }),
      db.pro.findMany({ where: { verified: true, isActive: true }, select: { slug: true, createdAt: true } }),
      db.post.findMany({ where: { published: true }, select: { slug: true, publishedAt: true } }),
    ]);
    await db.$disconnect();

    // 5-level taxonomy pages: every node from sector (L1) to specialty (L5),
    // plus each node × city landing page
    const asPublic: PublicCategory[] = categories.map((c) => ({
      id: c.id, slug: c.slug, name: c.name,
      type: c.type as "service" | "material",
      parentId: c.parentId, level: c.level, order: c.sortOrder,
      icon: c.icon, description: c.description, commissionRate: c.commissionRate,
    }));
    const idx = buildCategoryIndex(asPublic);

    for (const cat of asPublic) {
      const href = categoryHref(cat, { idx });
      // depth-based priority: sector pages matter more than specialties
      const depthPriority = [0.8, 0.75, 0.7, 0.65, 0.6][Math.min(4, Math.max(0, cat.level - 1))];
      entries.push({
        url: `${BASE}${href}`,
        lastModified: new Date(),
        changeFrequency: "weekly",
        priority: depthPriority,
      });
      for (const city of cities) {
        entries.push({
          url: `${BASE}${href}?city=${city.slug}`,
          lastModified: new Date(),
          changeFrequency: "weekly",
          priority: Math.max(0.5, depthPriority - 0.1),
        });
      }
    }

    // pro profiles
    for (const p of pros) {
      entries.push({ url: `${BASE}/pros/${p.slug}`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.7 });
    }

    // blog posts
    for (const p of posts) {
      entries.push({
        url: `${BASE}/blog/${p.slug}`,
        lastModified: p.publishedAt ?? new Date(),
        changeFrequency: "monthly",
        priority: 0.6,
      });
    }
  } catch {
    // DB unavailable at build: static routes still emitted
  }

  return entries;
}
