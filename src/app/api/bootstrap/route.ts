import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    // D-010: demo-seeded rows never appear in production queries.
    const demoFilter = process.env.NODE_ENV === "production" ? { isDemo: false } : {};
    const [cities, categories, settingsRows, featuredPros, recentPosts, recentProjects, prosCount, leadsCount, categoryGroups] =
      await Promise.all([
        db.city.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
        db.category.findMany({
          where: { isActive: true },
          orderBy: [{ level: "asc" }, { sortOrder: "asc" }, { name: "asc" }],
        }),
        db.setting.findMany(),
        db.pro.findMany({
          where: { verified: true, isActive: true, ...demoFilter },
          orderBy: [{ ratingAvg: "desc" }, { ratingCount: "desc" }],
          take: 6,
          include: { city: true, category: true },
        }),
        db.post.findMany({
          where: { published: true, ...demoFilter },
          orderBy: { publishedAt: "desc" },
          take: 3,
        }),
        db.project.findMany({
          where: { isPublished: true, ...demoFilter, pro: { verified: true, isActive: true } },
          orderBy: { createdAt: "desc" },
          take: 3,
          include: { pro: true, city: true, category: true },
        }),
        db.pro.count({ where: { verified: true, isActive: true, ...demoFilter } }),
        db.lead.count(),
        // direct (non-rolled-up) pro count per category for subtree rollups
        db.pro.groupBy({
          by: ["categoryId"],
          where: { verified: true, isActive: true, ...demoFilter },
          _count: true,
        }),
      ]);

    const settings: Record<string, string> = {};
    for (const s of settingsRows) {
      try {
        settings[s.key] = JSON.parse(s.value);
      } catch {
        settings[s.key] = s.value;
      }
    }

    return NextResponse.json({
      cities,
      categories: categories.map((c) => ({
        id: c.id,
        slug: c.slug,
        name: c.name,
        type: c.type,
        parentId: c.parentId,
        level: c.level,
        order: c.sortOrder,
        icon: c.icon,
        description: c.description,
        commissionRate: c.commissionRate,
      })),
      categoryCounts: categoryGroups.map((g) => ({ categoryId: g.categoryId, count: g._count })),
      settings,
      featuredPros: featuredPros.map((p) => ({
        id: p.id,
        slug: p.slug,
        title: p.title,
        type: p.type,
        bio: p.bio,
        ratingAvg: p.ratingAvg,
        ratingCount: p.ratingCount,
        verified: p.verified,
        plan: p.plan,
        citySlug: p.city.slug,
        cityName: p.city.name,
        categorySlug: p.category.slug,
        categoryName: p.category.name,
      })),
      recentPosts: recentPosts.map((post) => ({
        slug: post.slug,
        title: post.title,
        excerpt: post.excerpt,
        category: post.category,
        coverImage: post.coverImage,
        publishedAt: post.publishedAt,
      })),
      recentProjects: recentProjects.map((pr) => ({
        id: pr.id,
        title: pr.title,
        description: pr.description,
        beforeImage: pr.beforeImage,
        afterImage: pr.afterImage,
        gallery: [],
        proSlug: pr.pro.slug,
        proTitle: pr.pro.title,
        categorySlug: pr.category.slug,
        categoryName: pr.category.name,
        citySlug: pr.city.slug,
        cityName: pr.city.name,
        createdAt: pr.createdAt,
      })),
      stats: { prosCount, leadsCount, citiesCount: cities.length },
    });
  } catch (e) {
    console.error("bootstrap error", e);
    return NextResponse.json({ error: "خطا در دریافت اطلاعات" }, { status: 500 });
  }
}
