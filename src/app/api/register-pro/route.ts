import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { guardRateLimit } from "@/lib/rate-limit";
import { isValidMobile, faToEnDigits } from "@/lib/format";

export const dynamic = "force-dynamic";

// Rate limit (audit C1 hardening): public write endpoint — 10 registrations per
// hour per IP. See src/lib/rate-limit.ts for the full window table.
const REGISTER_POINTS = 10;
const REGISTER_WINDOW = 60 * 60; // 1 hour

const schema = z.object({
  fullName: z.string().min(3, "نام و نام خانوادگی را کامل وارد کنید"),
  email: z.string().email("ایمیل معتبر وارد کنید"),
  phone: z.string().refine(isValidMobile, "شماره موبایل معتبر نیست"),
  title: z.string().min(3, "نام کسب‌وکار را وارد کنید"),
  type: z.enum(["service", "material"]),
  categorySlug: z.string().min(1, "دسته را انتخاب کنید"),
  citySlug: z.string().min(1, "شهر را انتخاب کنید"),
  address: z.string().optional().nullable(),
  bio: z.string().optional().nullable(),
});

export async function POST(req: NextRequest) {
  const limited = await guardRateLimit(req, "register-pro", REGISTER_POINTS, REGISTER_WINDOW);
  if (limited) return limited;
  try {
    const body = await req.json();
    const parsed = schema.safeParse({
      ...body,
      fullName: (body.fullName || "").trim(),
      email: String(body.email || "").trim().toLowerCase(),
      phone: faToEnDigits(body.phone || "").replace(/\s/g, ""),
      title: (body.title || "").trim(),
    });
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "اطلاعات ناقص است" },
        { status: 400 }
      );
    }
    const d = parsed.data;

    const existing = await db.profile.findUnique({ where: { email: d.email } });
    if (existing) {
      return NextResponse.json(
        { error: "با این ایمیل قبلاً حساب ساخته شده است. وارد شوید." },
        { status: 409 }
      );
    }
    const [category, city] = await Promise.all([
      db.category.findUnique({ where: { slug: d.categorySlug } }),
      db.city.findUnique({ where: { slug: d.citySlug } }),
    ]);
    if (!category || !city) {
      return NextResponse.json({ error: "دسته یا شهر معتبر نیست" }, { status: 400 });
    }

    const profile = await db.profile.create({
      data: {
        email: d.email,
        role: "pro",
        fullName: d.fullName,
        phone: d.phone,
        cityId: city.id,
      },
    });

    const slugSuffix = Math.random().toString(36).slice(2, 8);
    const slug = `pro-${slugSuffix}`;
    const pro = await db.pro.create({
      data: {
        userId: profile.id,
        type: d.type === category.type ? d.type : category.type,
        categoryId: category.id,
        title: d.title,
        slug,
        bio: d.bio || null,
        cityId: city.id,
        address: d.address || null,
        phone: d.phone,
        whatsapp: d.phone,
        verified: false,
        verificationNotes:
          "در انتظار ارسال مدارک (جواز کسب، کارت ملی) — پس از بررسی ادمین تأیید می‌شود.",
      },
    });

    const token = `${crypto.randomUUID()}${crypto.randomUUID()}`.replace(/-/g, "").slice(0, 48);
    await db.session.create({
      data: {
        id: token,
        userId: profile.id,
        expiresAt: new Date(Date.now() + 30 * 24 * 3600 * 1000),
      },
    });

    // C2 fix: session travels in the HttpOnly cookie — the token is NOT
    // returned in the JSON body (same policy as the verify/login route).
    const cookieSession = await getSession();
    cookieSession.token = token;
    cookieSession.profileId = profile.id;
    cookieSession.role = profile.role;
    await cookieSession.save();

    return NextResponse.json({
      ok: true,
      profile: {
        id: profile.id,
        email: profile.email,
        role: profile.role,
        fullName: profile.fullName,
        phone: profile.phone,
        proSlug: pro.slug,
        proVerified: pro.verified,
      },
    });
  } catch (e) {
    console.error("register-pro error", e);
    return NextResponse.json({ error: "خطا در ثبت‌نام" }, { status: 500 });
  }
}
