import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await params;
    const product = await db.materialProduct.findUnique({
      where: { slug },
      include: {
        seller: {
          select: { id: true, title: true, slug: true, verified: true, ratingAvg: true, ratingCount: true, type: true, isActive: true },
        },
        city: { select: { name: true, slug: true } },
        category: { select: { id: true, name: true, slug: true, level: true, parentId: true } },
      },
    });

    if (!product || !product.isActive || !product.seller.isActive) {
      return NextResponse.json({ error: "محصول یافت نشد" }, { status: 404 });
    }

    // full breadcrumb path (5-level taxonomy walk up)
    const ancestors = await db.category.findMany({
      where: { type: "material", isActive: true },
      select: { id: true, name: true, slug: true, level: true, parentId: true },
    });
    const byId = new Map(ancestors.map((c) => [c.id, c]));
    const path: { name: string; slug: string; level: number }[] = [];
    let cur: { id: string; name: string; slug: string; level: number; parentId: string | null } | undefined = product.category;
    const seen = new Set<string>();
    while (cur && !seen.has(cur.id)) {
      seen.add(cur.id);
      path.unshift({ name: cur.name, slug: cur.slug, level: cur.level });
      cur = cur.parentId ? byId.get(cur.parentId) : undefined;
    }

    // related products from the same category
    const related = await db.materialProduct.findMany({
      where: { categoryId: product.categoryId, isActive: true, id: { not: product.id } },
      orderBy: { createdAt: "desc" },
      take: 4,
      include: {
        seller: { select: { title: true, verified: true } },
        city: { select: { name: true } },
      },
    });

    // increment view counter (fire and forget)
    db.materialProduct.update({ where: { id: product.id }, data: { viewCount: { increment: 1 } } }).catch(() => {});

    return NextResponse.json({
      product: {
        id: product.id,
        slug: product.slug,
        title: product.title,
        description: product.description,
        price: product.price,
        unit: product.unit,
        minOrder: product.minOrder,
        stock: product.stock,
        image: product.image,
        brand: product.brand,
        createdAt: product.createdAt,
        seller: product.seller,
        cityName: product.city.name,
        citySlug: product.city.slug,
        categoryPath: path,
      },
      related: related.map((r) => ({
        id: r.id,
        slug: r.slug,
        title: r.title,
        price: r.price,
        unit: r.unit,
        image: r.image,
        sellerTitle: r.seller.title,
        cityName: r.city.name,
      })),
    });
  } catch {
    return NextResponse.json({ error: "خطا در دریافت محصول" }, { status: 500 });
  }
}
