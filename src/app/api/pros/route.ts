import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { loadTaxonomy, coverageIds } from "@/lib/server-taxonomy";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const sp = new URL(req.url).searchParams;
    const type = sp.get("type") || undefined;
    const categorySlug = sp.get("category") || undefined;
    const citySlug = sp.get("city") || undefined;
    const q = sp.get("q") || undefined;
    const minRating = Number(sp.get("rating") || 0);
    const page = Math.max(1, Number(sp.get("page") || 1));
    const pageSize = 12;

    // D-010: demo-seeded rows never appear in production queries.
    const demoFilter = process.env.NODE_ENV === "production" ? { isDemo: false } : {};
    const where: Record<string, unknown> = {
      isActive: true,
      verified: true,
      ...demoFilter,
    };
    if (type === "service" || type === "material") where.type = type;
    if (minRating > 0) where.ratingAvg = { gte: minRating };

    if (categorySlug) {
      // Coverage filter: a pro attached to ANY descendant of the requested
      // category node matches; when the node's own subtree is empty, the
      // nearest ancestor branch with pros covers it (5-level taxonomy rollup).
      const tx = await loadTaxonomy();
      const cat = tx.bySlug.get(categorySlug);
      if (!cat) return NextResponse.json({ items: [], total: 0, page });
      where.categoryId = { in: await coverageIds(tx, cat.id) };
    }
    if (citySlug) {
      const city = await db.city.findUnique({ where: { slug: citySlug } });
      if (!city) return NextResponse.json({ items: [], total: 0, page });
      where.cityId = city.id;
    }
    if (q && q.trim()) {
      const term = q.trim();
      // full-text-ish search on title + bio + category name (SQLite LIKE)
      const cats = await db.category.findMany({
        where: { name: { contains: term } },
        select: { id: true },
      });
      where.OR = [
        { title: { contains: term } },
        { bio: { contains: term } },
        { address: { contains: term } },
        ...(cats.length ? [{ categoryId: { in: cats.map((c) => c.id) } }] : []),
      ];
    }

    const [items, total] = await Promise.all([
      db.pro.findMany({
        where,
        orderBy: [{ plan: "asc" }, { ratingAvg: "desc" }, { ratingCount: "desc" }],
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: { city: true, category: true },
      }),
      db.pro.count({ where }),
    ]);

    return NextResponse.json({
      items: items.map((p) => ({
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
      total,
      page,
      pageSize,
    });
  } catch (e) {
    console.error("pros search error", e);
    return NextResponse.json({ error: "خطا در جستجو" }, { status: 500 });
  }
}
