import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getAuthUser, generateTrackingCode } from "@/lib/server-utils";
import { guardRateLimit } from "@/lib/rate-limit";
import { loadTaxonomy, coverageIds, effectiveCommission } from "@/lib/server-taxonomy";
import { maskPhone, isValidMobile, faToEnDigits } from "@/lib/format";

export const dynamic = "force-dynamic";

// Rate limit (audit C1 hardening): public write endpoint — 10 contact requests
// per hour per IP. See src/lib/rate-limit.ts for the full window table.
const LEADS_POINTS = 10;
const LEADS_WINDOW = 60 * 60; // 1 hour

const leadSchema = z
  .object({
    proSlug: z.string().optional().nullable(),
    categorySlug: z.string().optional().nullable(),
    citySlug: z.string().optional().nullable(),
    name: z.string().min(2, "نام را کامل وارد کنید"),
    phone: z.string().refine(isValidMobile, "شماره موبایل معتبر نیست (مثال: 09121234567)"),
    description: z.string().min(10, "توضیح نیاز خود را بنویسید (حداقل ۱۰ کاراکتر)"),
    budgetRange: z.string().optional().nullable(),
  })
  .refine((d) => !!d.proSlug || !!d.categorySlug, {
    message: "متخصص یا دسته خدمت را انتخاب کنید",
  });

export async function POST(req: NextRequest) {
  const limited = await guardRateLimit(req, "leads", LEADS_POINTS, LEADS_WINDOW);
  if (limited) return limited;
  try {
    const body = await req.json();
    const parsed = leadSchema.safeParse({
      ...body,
      name: (body.name || "").trim(),
      phone: faToEnDigits(body.phone || "").replace(/\s/g, ""),
      description: (body.description || "").trim(),
    });
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "اطلاعات ناقص است" },
        { status: 400 }
      );
    }
    const data = parsed.data;

    const user = await getAuthUser(req);
    const trackingCode = await generateTrackingCode();

    let proId: string;
    let categoryId: string;
    let cityId: string;
    let commissionAmount: number;
    let proTitle: string;
    let proPhoneMasked: string | null;
    let categoryName: string;
    let cityName: string;

    const tx = await loadTaxonomy();

    if (data.proSlug) {
      // Direct request to a specific pro
      const pro = await db.pro.findUnique({
        where: { slug: data.proSlug },
        include: { category: true, city: true },
      });
      if (!pro || !pro.isActive || !pro.verified) {
        return NextResponse.json({ error: "این متخصص در دسترس نیست" }, { status: 404 });
      }
      proId = pro.id;
      categoryId = pro.categoryId;
      cityId = pro.cityId;
      commissionAmount = effectiveCommission(tx, pro.categoryId);
      proTitle = pro.title;
      proPhoneMasked = maskPhone(pro.phone);
      categoryName = pro.category.name;
      cityName = pro.city.name;
    } else {
      // Category-based request: route to the best verified pro in the subtree
      const catSlug = data.categorySlug!;
      const cat = tx.bySlug.get(catSlug);
      if (!cat) return NextResponse.json({ error: "دسته انتخابی معتبر نیست" }, { status: 404 });

      const citySlug = data.citySlug || "takab";
      const city = await db.city.findUnique({ where: { slug: citySlug } });
      if (!city) return NextResponse.json({ error: "شهر معتبر نیست" }, { status: 400 });

      const inSubtree = { categoryId: { in: await coverageIds(tx, cat.id) }, verified: true, isActive: true };
      const pro =
        (await db.pro.findFirst({
          where: { ...inSubtree, cityId: city.id },
          orderBy: [{ plan: "desc" }, { ratingAvg: "desc" }, { ratingCount: "desc" }],
        })) ??
        (await db.pro.findFirst({
          where: inSubtree,
          orderBy: [{ plan: "desc" }, { ratingAvg: "desc" }, { ratingCount: "desc" }],
        }));

      if (!pro) {
        return NextResponse.json(
          { error: "در این دسته هنوز متخصصی تأییدشده ثبت‌نام نکرده است؛ بعداً دوباره تلاش کنید" },
          { status: 422 }
        );
      }

      proId = pro.id;
      categoryId = pro.categoryId;
      cityId = city.id;
      commissionAmount = effectiveCommission(tx, pro.categoryId);
      proTitle = pro.title;
      proPhoneMasked = maskPhone(pro.phone);
      categoryName = cat.name;
      cityName = city.name;
    }

    const lead = await db.lead.create({
      data: {
        trackingCode,
        userId: user?.id ?? null,
        proId,
        categoryId,
        cityId,
        name: data.name,
        phone: data.phone,
        description: data.description,
        budgetRange: data.budgetRange || null,
        commissionAmount,
        status: "new",
      },
    });

    return NextResponse.json({
      trackingCode: lead.trackingCode,
      proTitle,
      proPhoneMasked,
      categoryName,
      cityName,
    });
  } catch (e) {
    console.error("lead create error", e);
    return NextResponse.json({ error: "خطا در ثبت درخواست" }, { status: 500 });
  }
}
