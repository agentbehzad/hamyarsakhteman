import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const sp = new URL(req.url).searchParams;
    const proSlug = sp.get("pro") || undefined;
    const limit = Math.min(50, Number(sp.get("limit") || 24));

    const items = await db.project.findMany({
      where: {
        isPublished: true,
        pro: { verified: true, isActive: true, ...(proSlug ? { slug: proSlug } : {}) },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
      include: { pro: true, city: true, category: true },
    });

    return NextResponse.json({
      items: items.map((pr) => ({
        id: pr.id,
        title: pr.title,
        description: pr.description,
        beforeImage: pr.beforeImage,
        afterImage: pr.afterImage,
        gallery: JSON.parse(pr.galleryJson || "[]"),
        proSlug: pr.pro.slug,
        proTitle: pr.pro.title,
        categorySlug: pr.category.slug,
        categoryName: pr.category.name,
        citySlug: pr.city.slug,
        cityName: pr.city.name,
        createdAt: pr.createdAt,
      })),
    });
  } catch (e) {
    console.error("projects error", e);
    return NextResponse.json({ error: "خطا در دریافت نمونه‌کارها" }, { status: 500 });
  }
}
