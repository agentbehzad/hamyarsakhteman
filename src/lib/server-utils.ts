import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";

export type AuthProfile = {
  id: string;
  email: string;
  role: string;
  fullName: string | null;
  phone: string | null;
};

/**
 * Resolve the authenticated Profile from the request.
 *
 * C2 fix: the session token now travels in an HttpOnly cookie (iron-session,
 * see src/lib/session.ts) — that is the primary source. The `Authorization:
 * Bearer` header is kept ONLY as a legacy fallback so existing clients/curl
 * scripts keep working during the transition.
 */
export async function getAuthUser(req: NextRequest): Promise<AuthProfile | null> {
  let token: string | null = null;
  try {
    const cookieSession = await getSession();
    token = cookieSession.token ?? null;
  } catch {
    // No cookie store in this context → fall through to the Bearer header.
  }
  if (!token) {
    const header = req.headers.get("authorization") || "";
    token = header.startsWith("Bearer ") ? header.slice(7) : null;
  }
  if (!token) return null;
  const sessionRow = await db.session.findUnique({ where: { id: token } });
  if (!sessionRow || sessionRow.expiresAt < new Date()) return null;
  const profile = await db.profile.findUnique({ where: { id: sessionRow.userId } });
  if (!profile) return null;
  return {
    id: profile.id,
    email: profile.email,
    role: profile.role,
    fullName: profile.fullName,
    phone: profile.phone,
  };
}

export async function requireAuth(req: NextRequest): Promise<AuthProfile> {
  const user = await getAuthUser(req);
  if (!user) throw new Error("UNAUTHORIZED");
  return user;
}

export async function requireAdmin(req: NextRequest): Promise<AuthProfile> {
  const user = await requireAuth(req);
  if (user.role !== "admin") throw new Error("FORBIDDEN");
  return user;
}

export async function logAudit(
  adminId: string,
  action: string,
  entity: string,
  entityId: string,
  detail?: string
) {
  await db.auditLog.create({
    data: { adminId, action, entity, entityId, detail: detail ?? null },
  });
}

/** Recompute rating_avg / rating_count from approved reviews. */
export async function recomputeProRating(proId: string) {
  const agg = await db.review.aggregate({
    where: { proId, isApproved: true },
    _avg: { rating: true },
    _count: { rating: true },
  });
  await db.pro.update({
    where: { id: proId },
    data: {
      ratingAvg: agg._count.rating > 0 ? Math.round((agg._avg.rating ?? 0) * 10) / 10 : 0,
      ratingCount: agg._count.rating,
    },
  });
}

/** Unique 6-digit tracking code. */
export async function generateTrackingCode(): Promise<string> {
  for (let i = 0; i < 20; i++) {
    const code = String(Math.floor(100000 + Math.random() * 900000));
    const exists = await db.lead.findUnique({ where: { trackingCode: code } });
    if (!exists) return code;
  }
  return String(Date.now()).slice(-6);
}

const FEATURE_SENTENCES = [
  "تمام متخصصان این مجموعه پیش از انتشار پروفایل، از نظر مدارک و سابقه کار بررسی می‌شوند و تنها پس از تأیید ادمین در نتایج جستجو نمایش داده می‌شوند.",
  "امتیاز و نظرات ثبت‌شده روی هر پروفایل از سفارش‌های واقعی و تأییدشده می‌آید؛ بنابراین می‌توانید با اطمینان تصمیم بگیرید.",
  "مدل کمیسیون ما شفاف است: تنها پس از انجام موفق کار و درخواست تماس ثبت‌شده، هزینه ثابتی از متخصص دریافت می‌شود و هیچ هزینه پنهانی به کارفرما تحمیل نمی‌شود.",
  "پروفایل‌ها شامل نمونه‌کار با تصاویر قبل و بعد هستند تا کیفیت واقعی اجرا را پیش از تماس ببینید.",
];

/**
 * Deterministic fallback intro generator for category × city pages
 * that do not have a seeded unique intro yet. Produces varied, readable
 * Persian copy (not lorem ipsum) by hashing the slug pair.
 */
export function generateIntro(categoryName: string, cityName: string, province: string): string {
  const seedStr = `${categoryName}|${cityName}`;
  let h = 0;
  for (let i = 0; i < seedStr.length; i++) h = (h * 31 + seedStr.charCodeAt(i)) >>> 0;
  const pick = (arr: string[], offset: number) => arr[(h + offset) % arr.length];
  const parts: string[] = [];

  parts.push(
    `اگر در ${cityName} به دنبال ${categoryName} باکیفیت و قابل اعتماد هستید، این صفحه دقیقاً برای شما آماده شده است. ${cityName} یکی از شهرهای فعال استان ${province} در حوزه ساختمان است و در سال‌های اخیر رشد چشمگیری در پروژه‌های بازسازی و ساخت‌وساز مسکونی و تجاری داشته است.`
  );
  parts.push(pick(FEATURE_SENTENCES, 0));
  parts.push(
    `در همیارساختمان، فهرست متخصصان ${categoryName} در ${cityName} را بر اساس امتیاز کاربران، تعداد سفارش موفق و وضعیت تأیید هویت می‌بینید. کافی است پروفایل‌ها را مقایسه کنید، نمونه‌کارها را ببینید و سپس با یک کلیک درخواست تماس ثبت کنید.`
  );
  parts.push(pick(FEATURE_SENTENCES, 1));
  parts.push(
    `پس از ثبت درخواست، یک کد شش‌رقمی پیگیری دریافت می‌کنید. متخصص منتخب شما با همین کد تماس می‌گیرد؛ این کد نشانه‌ی اصالت تماس از طریق همیارساختمان است. تا پیش از ثبت درخواست، شماره تماس متخصص‌ها به‌صورت ماسک‌شده نمایش داده می‌شود تا هر دو طرف با خیال راحت کار کنند.`
  );
  parts.push(pick(FEATURE_SENTENCES, 2));
  parts.push(
    `تیم پشتیبانی همیارساختمان کیفیت پاسخ‌گویی متخصصان را به‌صورت دوره‌ای بررسی می‌کند و در صورت ثبت گزارش غیرحرفه‌ای، پروفایل مربوطه را از فهرست حذف می‌کند. هدف ما ساده‌کردن مسیر «پیدا کردن همیار مطمئن» برای همه‌ی پروژه‌های ساختمانی در ${cityName} است.`
  );

  return parts.join("\n\n");
}

export function generateFaq(categoryName: string, cityName: string) {
  return [
    {
      q: `چطور از متخصصان ${categoryName} در ${cityName} درخواست تماس ثبت کنم؟`,
      a: `روی پروفایل متخصص موردنظر دکمه «درخواست تماس» را بزنید، فرم کوتاه (نام، موبایل و توضیح نیاز) را پر کنید. بلافاصله یک کد پیگیری شش‌رقمی دریافت می‌کنید و متخصص با همان کد با شما تماس می‌گیرد.`,
    },
    {
      q: `هزینه ثبت درخواست برای کارفرما چقدر است؟`,
      a: `ثبت درخواست تماس برای کارفرما کاملاً رایگان است. مدل درآمدی همیارساختمان بر پایه کمیسیون از متخصص است و هیچ هزینه پنهانی به شما تحمیل نمی‌شود.`,
    },
    {
      q: `امتیاز متخصصان در این صفحه چقدر قابل اعتماد است؟`,
      a: `نظرات فقط توسط کاربرانی ثبت می‌شود که سابقه درخواست تماس تأییدشده داشته‌اند و پیش از انتشار، توسط تیم همیارساختمان بررسی می‌شوند. به همین دلیل برچسب «خرید تأییدشده» روی نظرات واقعی درج می‌شود.`,
    },
    {
      q: `اگر از کار متخصص راضی نباشم چه کنم؟`,
      a: `از طریق صفحه تماس با ما گزارش خود را ثبت کنید. تیم پشتیبانی موضوع را بررسی و در صورت اثبات، پروفایل متخصص را غیرفعال یا حذف می‌کند.`,
    },
  ];
}
