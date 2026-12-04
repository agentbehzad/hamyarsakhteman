import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const sp = new URL(req.url).searchParams;
    const slug = sp.get("slug");

    if (slug) {
      const post = await db.post.findUnique({ where: { slug } });
      if (!post || !post.published) {
        return NextResponse.json({ error: "مقاله یافت نشد" }, { status: 404 });
      }
      return NextResponse.json({
        post: {
          slug: post.slug,
          title: post.title,
          excerpt: post.excerpt,
          content: post.content,
          coverImage: post.coverImage,
          category: post.category,
          keywords: JSON.parse(post.keywordsJson || "[]"),
          seoTitle: post.seoTitle,
          seoDescription: post.seoDescription,
          publishedAt: post.publishedAt,
        },
      });
    }

    const items = await db.post.findMany({
      where: { published: true },
      orderBy: { publishedAt: "desc" },
    });
    return NextResponse.json({
      items: items.map((p) => ({
        slug: p.slug,
        title: p.title,
        excerpt: p.excerpt,
        category: p.category,
        coverImage: p.coverImage,
        publishedAt: p.publishedAt,
      })),
    });
  } catch (e) {
    console.error("posts error", e);
    return NextResponse.json({ error: "خطا در دریافت مقالات" }, { status: 500 });
  }
}
