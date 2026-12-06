import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAuth, recomputeProRating } from "@/lib/server-utils";
import { isValidMobile, faToEnDigits } from "@/lib/format";

export const dynamic = "force-dynamic";

function err(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

/* ------------------------------------------------------------------
 * Zod validation for panel POST bodies (audit hardening).
 * requireAuth runs BEFORE validation; the per-action schemas mirror the
 * payloads the panel UIs send and the Prisma model fields.
 * ------------------------------------------------------------------ */
const idField = z.string({ error: "شناسه نامعتبر است" }).min(1, "شناسه نامعتبر است");

const updateProfileSchema = z.object({
  action: z.literal("update-profile"),
  fullName: z.string({ error: "نام را کامل وارد کنید" }),
  phone: z.string().optional(),
  citySlug: z.string().optional(),
});

const updateProSchema = z.object({
  action: z.literal("update-pro"),
  title: z.string({ error: "نام کسب‌وکار را وارد کنید" }),
  bio: z.string().optional(),
  address: z.string().optional(),
  phone: z.string().optional(),
  whatsapp: z.string().optional(),
});

const updateLeadStatusSchema = z.object({
  action: z.literal("update-lead-status"),
  leadId: idField,
  status: z.enum(["new", "contacted", "won", "lost"], "وضعیت نامعتبر است"),
  proResponseNote: z.string().optional(),
});

const submitReviewSchema = z.object({
  action: z.literal("submit-review"),
  proId: idField,
  rating: z.number({ error: "امتیاز باید بین ۱ تا ۵ باشد" }),
  comment: z.string({ error: "متن نظر حداقل ۱۰ کاراکتر باشد" }),
  leadId: z.string().optional(),
});

const addProjectSchema = z.object({
  action: z.literal("add-project"),
  title: z.string({ error: "عنوان نمونه‌کار را وارد کنید" }),
  description: z.string({ error: "توضیح نمونه‌کار را بنویسید" }),
  beforeImage: z.string().optional(),
  afterImage: z.string().optional(),
  gallery: z.array(z.string(), "گالری باید آرایه آدرس تصویر باشد").optional(),
});

const toggleProjectSchema = z.object({
  action: z.literal("toggle-project"),
  id: idField,
});

const panelPostSchema = z.discriminatedUnion("action", [
  updateProfileSchema,
  updateProSchema,
  updateLeadStatusSchema,
  submitReviewSchema,
  addProjectSchema,
  toggleProjectSchema,
]);

type PanelPostBody = z.infer<typeof panelPostSchema>;

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth(req);

    if (user.role === "pro") {
      const pro = await db.pro.findUnique({
        where: { userId: user.id },
        include: { category: true, city: true },
      });
      if (!pro) return err("پروفایل متخصص یافت نشد", 404);

      const [leads, reviews, projects, profile, wonLeads] = await Promise.all([
        db.lead.findMany({
          where: { proId: pro.id },
          orderBy: { createdAt: "desc" },
          include: { user: true, city: true, category: true },
        }),
        db.review.findMany({
          where: { proId: pro.id },
          orderBy: { createdAt: "desc" },
          include: { user: true, lead: true },
        }),
        db.project.findMany({ where: { proId: pro.id }, orderBy: { createdAt: "desc" } }),
        db.profile.findUnique({ where: { id: user.id }, include: { city: true } }),
        db.lead.aggregate({
          where: { proId: pro.id, status: "won" },
          _sum: { commissionAmount: true },
        }),
      ]);

      return NextResponse.json({
        role: "pro",
        profile: {
          id: profile?.id,
          email: profile?.email,
          fullName: profile?.fullName,
          phone: profile?.phone,
          citySlug: profile?.city?.slug ?? null,
        },
        pro: {
          id: pro.id,
          slug: pro.slug,
          title: pro.title,
          type: pro.type,
          bio: pro.bio,
          address: pro.address,
          phone: pro.phone,
          whatsapp: pro.whatsapp,
          verified: pro.verified,
          verificationNotes: pro.verificationNotes,
          ratingAvg: pro.ratingAvg,
          ratingCount: pro.ratingCount,
          viewCount: pro.viewCount,
          plan: pro.plan,
          isActive: pro.isActive,
          categorySlug: pro.category.slug,
          categoryName: pro.category.name,
          citySlug: pro.city.slug,
          cityName: pro.city.name,
        },
        leads: leads.map((l) => ({
          id: l.id,
          trackingCode: l.trackingCode,
          name: l.name,
          phone: l.phone,
          description: l.description,
          budgetRange: l.budgetRange,
          status: l.status,
          commissionAmount: l.commissionAmount,
          commissionPaid: l.commissionPaid,
          proResponseNote: l.proResponseNote,
          createdAt: l.createdAt,
          proTitle: pro.title,
          proSlug: pro.slug,
          proPhone: pro.phone,
          proCategoryName: l.category.name,
          proCityName: l.city.name,
          userName: l.user?.fullName ?? null,
          userEmail: l.user?.email ?? null,
        })),
        reviews: reviews.map((r) => ({
          id: r.id,
          rating: r.rating,
          comment: r.comment,
          isApproved: r.isApproved,
          createdAt: r.createdAt,
          userName: r.user.fullName || "کاربر همیارساختمان",
          verifiedPurchase: !!r.leadId,
        })),
        portfolio: projects.map((p) => ({
          id: p.id,
          title: p.title,
          description: p.description,
          beforeImage: p.beforeImage,
          afterImage: p.afterImage,
          gallery: JSON.parse(p.galleryJson || "[]"),
          isPublished: p.isPublished,
          createdAt: p.createdAt,
        })),
        stats: {
          newLeads: leads.filter((l) => l.status === "new").length,
          totalLeads: leads.length,
          wonLeads: leads.filter((l) => l.status === "won").length,
          estCommission: wonLeads._sum.commissionAmount || 0,
          viewCount: pro.viewCount,
          ratingAvg: pro.ratingAvg,
          ratingCount: pro.ratingCount,
        },
      });
    }

    // user (and admin) panel data
    const [leads, reviews, profile] = await Promise.all([
      db.lead.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        include: { pro: { include: { category: true, city: true } }, city: true },
      }),
      db.review.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        include: { pro: true },
      }),
      db.profile.findUnique({ where: { id: user.id }, include: { city: true } }),
    ]);

    return NextResponse.json({
      role: "user",
      profile: {
        id: profile?.id,
        email: profile?.email,
        fullName: profile?.fullName,
        phone: profile?.phone,
        citySlug: profile?.city?.slug ?? null,
      },
      leads: leads.map((l) => ({
        id: l.id,
        trackingCode: l.trackingCode,
        name: l.name,
        phone: l.phone,
        description: l.description,
        budgetRange: l.budgetRange,
        status: l.status,
        commissionAmount: l.commissionAmount,
        commissionPaid: l.commissionPaid,
        proResponseNote: l.proResponseNote,
        createdAt: l.createdAt,
        proTitle: l.pro.title,
        proSlug: l.pro.slug,
        proPhone: l.pro.phone, // full phone revealed to the lead owner
        proCategoryName: l.pro.category.name,
        proCityName: l.pro.city.name,
        userName: l.name,
        userEmail: null,
      })),
      reviews: reviews.map((r) => ({
        id: r.id,
        rating: r.rating,
        comment: r.comment,
        isApproved: r.isApproved,
        createdAt: r.createdAt,
        proTitle: r.pro.title,
        proSlug: r.pro.slug,
        verifiedPurchase: !!r.leadId,
      })),
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "ERR";
    if (msg === "UNAUTHORIZED") return err("برای مشاهده پنل باید وارد شوید", 401);
    console.error("panel get error", e);
    return err("خطا در دریافت اطلاعات پنل", 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    // Authorization first — validation never decides access.
    const user = await requireAuth(req);

    const raw = (await req.json().catch(() => null)) as { action?: unknown } | null;
    const parsed = panelPostSchema.safeParse(raw);
    if (!parsed.success) {
      return err(parsed.error.issues[0]?.message || "ورودی نامعتبر است");
    }
    const body: PanelPostBody = parsed.data;
    const action = body.action;

    if (action === "update-profile") {
      const fullName = String(body.fullName || "").trim();
      const phone = String(body.phone || "").trim();
      if (fullName.length < 3) return err("نام را کامل وارد کنید");
      if (phone && !isValidMobile(faToEnDigits(phone))) return err("شماره موبایل معتبر نیست");
      await db.profile.update({
        where: { id: user.id },
        data: {
          fullName,
          phone: faToEnDigits(phone).replace(/\s/g, "") || null,
          ...(body.citySlug ? { cityId: (await db.city.findUnique({ where: { slug: body.citySlug } }))?.id ?? null } : {}),
        },
      });
      return NextResponse.json({ ok: true });
    }

    if (action === "update-pro") {
      const pro = await db.pro.findUnique({ where: { userId: user.id } });
      if (!pro) return err("پروفایل متخصص یافت نشد", 404);
      const title = String(body.title || "").trim();
      if (title.length < 3) return err("نام کسب‌وکار را وارد کنید");
      if (body.phone && !isValidMobile(faToEnDigits(body.phone))) return err("شماره موبایل معتبر نیست");
      await db.pro.update({
        where: { id: pro.id },
        data: {
          title,
          bio: String(body.bio || "").trim() || null,
          address: String(body.address || "").trim() || null,
          phone: body.phone ? faToEnDigits(body.phone).replace(/\s/g, "") : pro.phone,
          whatsapp: body.whatsapp ? faToEnDigits(body.whatsapp).replace(/\s/g, "") : pro.whatsapp,
        },
      });
      return NextResponse.json({ ok: true });
    }

    if (action === "update-lead-status") {
      const lead = await db.lead.findUnique({ where: { id: body.leadId } });
      if (!lead) return err("لید یافت نشد", 404);
      if (user.role === "pro") {
        const pro = await db.pro.findUnique({ where: { userId: user.id } });
        if (!pro || lead.proId !== pro.id) return err("دسترسی ندارید", 403);
      } else if (user.role !== "admin") {
        return err("دسترسی ندارید", 403);
      }
      const status = String(body.status || "");
      if (!["new", "contacted", "won", "lost"].includes(status)) return err("وضعیت نامعتبر");
      await db.lead.update({
        where: { id: lead.id },
        data: {
          status,
          proResponseNote:
            body.proResponseNote !== undefined
              ? String(body.proResponseNote || "").trim() || null
              : lead.proResponseNote,
        },
      });
      return NextResponse.json({ ok: true });
    }

    if (action === "submit-review") {
      if (user.role === "pro") return err("متخصص نمی‌تواند نظر ثبت کند", 403);
      const rating = Number(body.rating);
      const comment = String(body.comment || "").trim();
      if (!(rating >= 1 && rating <= 5)) return err("امتیاز باید بین ۱ تا ۵ باشد");
      if (comment.length < 10) return err("متن نظر حداقل ۱۰ کاراکتر باشد");

      const pro = await db.pro.findUnique({ where: { id: String(body.proId || "") } });
      if (!pro || !pro.verified || !pro.isActive) return err("متخصص یافت نشد", 404);

      let leadId: string | null = null;
      if (body.leadId) {
        const lead = await db.lead.findUnique({ where: { id: String(body.leadId) } });
        if (lead && lead.userId === user.id && lead.proId === pro.id) leadId = lead.id;
      }

      await db.review.create({
        data: { proId: pro.id, userId: user.id, leadId, rating, comment, isApproved: false },
      });
      return NextResponse.json({ ok: true, message: "نظر شما ثبت شد و پس از تأیید ادمین منتشر می‌شود." });
    }

    if (action === "add-project") {
      const pro = await db.pro.findUnique({ where: { userId: user.id } });
      if (!pro) return err("پروفایل متخصص یافت نشد", 404);
      const title = String(body.title || "").trim();
      const description = String(body.description || "").trim();
      if (title.length < 3) return err("عنوان نمونه‌کار را وارد کنید");
      if (description.length < 10) return err("توضیح نمونه‌کار را بنویسید");
      await db.project.create({
        data: {
          proId: pro.id,
          title,
          description,
          categoryId: pro.categoryId,
          cityId: pro.cityId,
          beforeImage: String(body.beforeImage || "").trim() || null,
          afterImage: String(body.afterImage || "").trim() || null,
          galleryJson: JSON.stringify(
            Array.isArray(body.gallery) ? body.gallery.filter(Boolean).slice(0, 6) : []
          ),
          isPublished: true,
        },
      });
      return NextResponse.json({ ok: true });
    }

    if (action === "toggle-project") {
      const pro = await db.pro.findUnique({ where: { userId: user.id } });
      if (!pro) return err("پروفایل متخصص یافت نشد", 404);
      const project = await db.project.findUnique({ where: { id: String(body.id || "") } });
      if (!project || project.proId !== pro.id) return err("نمونه‌کار یافت نشد", 404);
      await db.project.update({
        where: { id: project.id },
        data: { isPublished: !project.isPublished },
      });
      return NextResponse.json({ ok: true });
    }

    return err("عملیات نامشخص");
  } catch (e) {
    const msg = e instanceof Error ? e.message : "ERR";
    if (msg === "UNAUTHORIZED") return err("برای این عملیات باید وارد شوید", 401);
    console.error("panel post error", e);
    return err("خطا در انجام عملیات", 500);
  }
}
