import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { maskPhone } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  ctx: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await ctx.params;
    const pro = await db.pro.findUnique({
      where: { slug },
      include: { city: true, category: true, user: true },
    });
    if (!pro || !pro.isActive || !pro.verified) {
      return NextResponse.json({ error: "پروفایل یافت نشد" }, { status: 404 });
    }

    // Count the profile view
    await db.pro.update({ where: { id: pro.id }, data: { viewCount: { increment: 1 } } });

    const [reviews, projects, allPosts] = await Promise.all([
      db.review.findMany({
        where: { proId: pro.id, isApproved: true },
        orderBy: { createdAt: "desc" },
        take: 20,
        include: { user: true, lead: true },
      }),
      db.project.findMany({
        where: { proId: pro.id, isPublished: true },
        orderBy: { createdAt: "desc" },
      }),
      db.post.findMany({
        where: { published: true },
        orderBy: { publishedAt: "desc" },
        take: 30,
      }),
    ]);

    // Related posts: category field match or keywords mention the category name
    const relatedPosts = allPosts
      .filter(
        (p) =>
          p.category === pro.category.name ||
          (p.keywordsJson || "").includes(pro.category.name)
      )
      .slice(0, 3)
      .map((p) => ({
        slug: p.slug,
        title: p.title,
        excerpt: p.excerpt,
        category: p.category,
        coverImage: p.coverImage,
        publishedAt: p.publishedAt,
      }));

    return NextResponse.json({
      pro: {
        id: pro.id,
        slug: pro.slug,
        title: pro.title,
        type: pro.type,
        bio: pro.bio,
        bioFull: pro.bio || "",
        ratingAvg: pro.ratingAvg,
        ratingCount: pro.ratingCount,
        verified: pro.verified,
        plan: pro.plan,
        address: pro.address,
        phoneMasked: pro.phone ? maskPhone(pro.phone) : null,
        whatsapp: pro.whatsapp,
        viewCount: pro.viewCount,
        createdAt: pro.createdAt,
        citySlug: pro.city.slug,
        cityName: pro.city.name,
        categorySlug: pro.category.slug,
        categoryName: pro.category.name,
        ownerName: pro.user.fullName,
        reviews: reviews.map((r) => ({
          id: r.id,
          rating: r.rating,
          comment: r.comment,
          createdAt: r.createdAt,
          userName: r.user.fullName || "کاربر همیارساختمان",
          verifiedPurchase: !!r.leadId,
        })),
        projects: projects.map((pr) => ({
          id: pr.id,
          title: pr.title,
          description: pr.description,
          beforeImage: pr.beforeImage,
          afterImage: pr.afterImage,
          gallery: JSON.parse(pr.galleryJson || "[]"),
          proSlug: pro.slug,
          proTitle: pro.title,
          categorySlug: pro.category.slug,
          categoryName: pro.category.name,
          citySlug: pro.city.slug,
          cityName: pro.city.name,
          createdAt: pr.createdAt,
        })),
        relatedPosts,
      },
    });
  } catch (e) {
    console.error("pro detail error", e);
    return NextResponse.json({ error: "خطا در دریافت پروفایل" }, { status: 500 });
  }
}
