import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generateIntro, generateFaq } from "@/lib/server-utils";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const sp = new URL(req.url).searchParams;
    const categorySlug = sp.get("category");
    const citySlug = sp.get("city");
    if (!categorySlug || !citySlug) {
      return NextResponse.json({ error: "پارامتر ناقص" }, { status: 400 });
    }

    const [category, city] = await Promise.all([
      db.category.findUnique({ where: { slug: categorySlug } }),
      db.city.findUnique({ where: { slug: citySlug } }),
    ]);
    if (!category || !city) {
      return NextResponse.json({ error: "یافت نشد" }, { status: 404 });
    }

    const row = await db.cityCategoryContent.findUnique({
      where: { categorySlug_citySlug: { categorySlug, citySlug } },
    });

    if (row) {
      return NextResponse.json({
        intro: row.intro,
        faq: JSON.parse(row.faqJson || "[]"),
        source: "seed",
      });
    }

    // Deterministic fallback content (varies per category × city pair)
    return NextResponse.json({
      intro: generateIntro(category.name, city.name, city.province),
      faq: generateFaq(category.name, city.name),
      source: "generated",
    });
  } catch (e) {
    console.error("content error", e);
    return NextResponse.json({ error: "خطا در دریافت محتوا" }, { status: 500 });
  }
}
