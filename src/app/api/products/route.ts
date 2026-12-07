import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { loadTaxonomy, subtreeIds } from "@/lib/server-taxonomy";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const sp = new URL(req.url).searchParams;
    const page = Math.max(1, Number(sp.get("page") || 1));
    const pageSize = Math.min(24, Math.max(1, Number(sp.get("pageSize") || 12)));
    const categorySlug = sp.get("category");
    const citySlug = sp.get("city");
    const q = sp.get("q");
    const sort = sp.get("sort") || "newest"; // newest | price-asc | price-desc

    // D-010: demo-seeded rows never appear in production queries.
    const demoFilter = process.env.NODE_ENV === "production" ? { isDemo: false } : {};
    const where: Record<string, unknown> = { isActive: true, ...demoFilter };
    if (categorySlug) {
      const tx = await loadTaxonomy();
      const cat = tx.bySlug.get(categorySlug);
      if (cat) where.categoryId = { in: subtreeIds(tx, cat.id) };
      else return NextResponse.json({ items: [], total: 0, page, pageSize, sellersCount: 0 });
    }
    if (citySlug) {
      const city = await db.city.findUnique({ where: { slug: citySlug }, select: { id: true } });
      if (city) where.cityId = city.id;
    }
    if (q && q.trim()) {
      const term = q.trim();
      where.OR = [
        { title: { contains: term } },
        { description: { contains: term } },
        { brand: { contains: term } },
        { seller: { is: { title: { contains: term } } } },
      ];
    }

    const orderBy =
      sort === "price-asc" ? { price: "asc" as const }
      : sort === "price-desc" ? { price: "desc" as const }
      : { createdAt: "desc" as const };

    const [items, total, sellers] = await Promise.all([
      db.materialProduct.findMany({
        where,
        orderBy,
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: {
          seller: { select: { id: true, title: true, slug: true, verified: true } },
          city: { select: { name: true, slug: true } },
          category: { select: { name: true, slug: true } },
        },
      }),
      db.materialProduct.count({ where }),
      db.pro.findMany({
        where: { type: "material", isActive: true, verified: true },
        select: { id: true },
      }),
    ]);

    return NextResponse.json({
      items: items.map((p) => ({
        id: p.id,
        slug: p.slug,
        title: p.title,
        description: p.description,
        price: p.price,
        unit: p.unit,
        minOrder: p.minOrder,
        stock: p.stock,
        image: p.image,
        brand: p.brand,
        sellerId: p.seller.id,
        sellerTitle: p.seller.title,
        sellerSlug: p.seller.slug,
        sellerVerified: p.seller.verified,
        cityName: p.city.name,
        citySlug: p.city.slug,
        categoryName: p.category.name,
        categorySlug: p.category.slug,
        createdAt: p.createdAt,
      })),
      total,
      page,
      pageSize,
      sellersCount: sellers.length,
    });
  } catch (e) {
    console.error("[products-api]", e);
    return NextResponse.json({ error: "خطا در دریافت محصولات" }, { status: 500 });
  }
}
