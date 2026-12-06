import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin, logAudit, recomputeProRating, generateTrackingCode } from "@/lib/server-utils";
import { loadTaxonomy, subtreeIds } from "@/lib/server-taxonomy";

export const dynamic = "force-dynamic";

function err(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

/* ------------------------------------------------------------------
 * Zod validation for admin POST bodies (audit hardening).
 * requireAdmin runs BEFORE any of this — validation only decides whether
 * the payload is well-formed, never whether the caller is authorized.
 * Field shapes mirror the Prisma models (Lead.status, Pro.verified/
 * isActive, Category.type/level, Post.published, ...) and the payloads
 * the admin UI actually sends (e.g. `parentId: string | null`).
 * ------------------------------------------------------------------ */
const idField = z.string({ error: "شناسه نامعتبر است" }).min(1, "شناسه نامعتبر است");

const setLeadSchema = z.object({
  action: z.literal("set-lead"),
  id: idField,
  status: z.enum(["new", "contacted", "won", "lost"], "وضعیت لید نامعتبر است").optional(),
  commissionPaid: z.boolean("مقدار نامعتبر است").optional(),
});

const setProSchema = z.object({
  action: z.literal("set-pro"),
  id: idField,
  verified: z.boolean("مقدار نامعتبر است").optional(),
  isActive: z.boolean("مقدار نامعتبر است").optional(),
  verificationNotes: z.string({ error: "یادداشت تأیید باید متن باشد" }).max(2000).optional(),
});

const setReviewSchema = z.object({
  action: z.literal("set-review"),
  id: idField,
  isApproved: z.boolean("مقدار نامعتبر است"),
});

const setMaterialInquirySchema = z
  .object({
    action: z.literal("set-material-inquiry"),
    id: idField,
    status: z.enum(["new", "contacted", "done", "canceled"], "وضعیت استعلام نامعتبر است").optional(),
    commissionPaid: z.boolean("مقدار نامعتبر است").optional(),
  })
  .refine((d) => d.status !== undefined || d.commissionPaid !== undefined, {
    message: "مقدار نامعتبر",
  });

const saveCategorySchema = z.object({
  action: z.literal("save-category"),
  id: z.string().optional(),
  name: z.string({ error: "نام دسته را وارد کنید" }),
  parentId: z.string().nullable().optional(),
  type: z.enum(["service", "material"], "نوع دسته نامعتبر است").optional(),
  slug: z.string().optional(),
  order: z.number().optional(),
  commissionRate: z.number("نرخ کمیسیون باید عدد باشد").optional(),
  isActive: z.boolean("مقدار نامعتبر است").optional(),
  description: z.string().optional(),
  icon: z.string().optional(),
});

const deleteCategorySchema = z.object({
  action: z.literal("delete-category"),
  id: idField,
});

const saveCitySchema = z.object({
  action: z.literal("save-city"),
  id: z.string().optional(),
  name: z.string({ error: "نام شهر را وارد کنید" }),
  slug: z.string().optional(),
  province: z.string().optional(),
  isActive: z.boolean("مقدار نامعتبر است").optional(),
});

const savePostSchema = z.object({
  action: z.literal("save-post"),
  id: z.string().optional(),
  title: z.string({ error: "عنوان مقاله را وارد کنید" }),
  excerpt: z.string({ error: "خلاصه مقاله حداقل ۲۰ کاراکتر باشد" }),
  content: z.string({ error: "متن مقاله حداقل ۱۰۰ کاراکتر باشد" }),
  category: z.string().optional(),
  keywords: z.array(z.string(), "کلیدواژه‌ها باید آرایه متن باشند").optional(),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
  coverImage: z.string().optional(),
  published: z.boolean("مقدار نامعتبر است").optional(),
  slug: z.string().optional(),
});

const deletePostSchema = z.object({
  action: z.literal("delete-post"),
  id: idField,
});

const saveSettingsSchema = z.object({
  action: z.literal("save-settings"),
  values: z
    .record(
      z.string(),
      z.union([z.string(), z.number(), z.boolean()], "مقدار تنظیم نامعتبر است")
    )
    .optional(),
});

const createTestLeadSchema = z.object({
  action: z.literal("create-test-lead"),
});

const adminPostSchema = z.discriminatedUnion("action", [
  setLeadSchema,
  setProSchema,
  setReviewSchema,
  setMaterialInquirySchema,
  saveCategorySchema,
  deleteCategorySchema,
  saveCitySchema,
  savePostSchema,
  deletePostSchema,
  saveSettingsSchema,
  createTestLeadSchema,
]);

type AdminPostBody = z.infer<typeof adminPostSchema>;

export async function GET(req: NextRequest) {
  try {
    await requireAdmin(req);
    const sp = new URL(req.url).searchParams;
    const resource = sp.get("resource") || "stats";
    const page = Math.max(1, Number(sp.get("page") || 1));
    const pageSize = 15;

    if (resource === "stats") {
      const now = new Date();
      const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const weekAgo = new Date(now.getTime() - 7 * 24 * 3600 * 1000);
      const [todayLeads, weekLeads, pendingCommission, pendingPros, pendingReviews, totalLeads, verifiedPros, totalPros, activeCities, statusGroups, newMaterialInquiries] =
        await Promise.all([
          db.lead.count({ where: { createdAt: { gte: startOfDay } } }),
          db.lead.count({ where: { createdAt: { gte: weekAgo } } }),
          db.lead.aggregate({
            where: { status: "won", commissionPaid: false },
            _sum: { commissionAmount: true },
            _count: true,
          }),
          db.pro.count({ where: { verified: false, isActive: true } }),
          db.review.count({ where: { isApproved: false } }),
          db.lead.count(),
          db.pro.count({ where: { verified: true } }),
          db.pro.count(),
          db.city.count({ where: { isActive: true } }),
          db.lead.groupBy({ by: ["status"], _count: { _all: true } }),
          db.materialInquiry.count({ where: { status: "new" } }),
        ]);
      const statusCounts: Record<string, number> = { new: 0, contacted: 0, won: 0, lost: 0 };
      for (const g of statusGroups) statusCounts[g.status] = g._count._all;
      return NextResponse.json({
        statusCounts,
        todayLeads,
        weekLeads,
        pendingCommission: pendingCommission._sum.commissionAmount || 0,
        pendingCommissionCount: pendingCommission._count,
        pendingPros,
        pendingReviews,
        totalLeads,
        verifiedPros,
        totalPros,
        activeCities,
        newMaterialInquiries,
      });
    }

    if (resource === "analytics") {
      // Raw lead rows for client-side chart aggregation (seed-scale dataset is small;
      // trends/distributions are computed on the client exactly like the pro dashboard).
      const leads = await db.lead.findMany({
        select: {
          name: true,
          trackingCode: true,
          createdAt: true,
          status: true,
          commissionAmount: true,
          commissionPaid: true,
          city: { select: { name: true } },
          category: { select: { name: true } },
          pro: { select: { title: true, slug: true } },
        },
      });

      // Construction-ERP style leaderboard: won orders + commission per pro
      const wonByPro = await db.lead.groupBy({
        by: ["proId"],
        where: { status: "won" },
        _count: { _all: true },
        _sum: { commissionAmount: true },
      });
      const proIds = wonByPro.map((w) => w.proId);
      const pros = proIds.length
        ? await db.pro.findMany({
            where: { id: { in: proIds } },
            select: { id: true, title: true, slug: true, ratingAvg: true, ratingCount: true },
          })
        : [];
      const topPros = wonByPro
        .map((w) => {
          const p = pros.find((x) => x.id === w.proId);
          return {
            title: p?.title ?? "",
            slug: p?.slug ?? "",
            wonCount: w._count._all,
            commissionSum: w._sum.commissionAmount ?? 0,
            ratingAvg: p?.ratingAvg ?? 0,
            ratingCount: p?.ratingCount ?? 0,
          };
        })
        .filter((x) => x.title)
        .sort((a, b) => b.wonCount - a.wonCount || b.commissionSum - a.commissionSum)
        .slice(0, 8);

      // Activity feed inputs
      const recentReviews = await db.review.findMany({
        orderBy: { createdAt: "desc" },
        take: 10,
        select: {
          id: true,
          rating: true,
          comment: true,
          isApproved: true,
          createdAt: true,
          pro: { select: { title: true } },
          user: { select: { fullName: true } },
        },
      });
      const recentPros = await db.pro.findMany({
        orderBy: { createdAt: "desc" },
        take: 8,
        select: {
          id: true,
          title: true,
          verified: true,
          createdAt: true,
          city: { select: { name: true } },
          category: { select: { name: true } },
        },
      });

      return NextResponse.json({
        rows: leads.map((l) => ({
          name: l.name,
          trackingCode: l.trackingCode,
          createdAt: l.createdAt,
          status: l.status,
          commissionAmount: l.commissionAmount,
          commissionPaid: l.commissionPaid,
          cityName: l.city.name,
          categoryName: l.category.name,
          proTitle: l.pro.title,
          proSlug: l.pro.slug,
        })),
        topPros,
        recentReviews: recentReviews.map((r) => ({
          id: r.id,
          rating: r.rating,
          comment: r.comment,
          isApproved: r.isApproved,
          createdAt: r.createdAt,
          proTitle: r.pro.title,
          userName: r.user.fullName,
        })),
        recentPros: recentPros.map((p) => ({
          id: p.id,
          title: p.title,
          verified: p.verified,
          createdAt: p.createdAt,
          cityName: p.city.name,
          categoryName: p.category.name,
        })),
      });
    }

    if (resource === "leads") {
      const where: Record<string, unknown> = {};
      const status = sp.get("status");
      const paid = sp.get("paid");
      const q = sp.get("q");
      if (status && ["new", "contacted", "won", "lost"].includes(status)) where.status = status;
      if (paid === "true") where.commissionPaid = true;
      if (paid === "false") where.commissionPaid = false;
      if (q && q.trim()) {
        const term = q.trim();
        where.OR = [
          { name: { contains: term } },
          { phone: { contains: term } },
          { trackingCode: { contains: term } },
          { pro: { is: { title: { contains: term } } } },
        ];
      }
      const [items, total] = await Promise.all([
        db.lead.findMany({
          where,
          orderBy: { createdAt: "desc" },
          skip: (page - 1) * pageSize,
          take: pageSize,
          include: { pro: true, user: true, category: true, city: true },
        }),
        db.lead.count({ where }),
      ]);
      return NextResponse.json({
        items: items.map((l) => ({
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
          proPhone: l.pro.phone,
          proCategoryName: l.category.name,
          proCityName: l.city.name,
          userName: l.user?.fullName ?? null,
          userEmail: l.user?.email ?? "(مهمان)",
        })),
        total,
        page,
        pageSize,
      });
    }

    if (resource === "commissions") {
      // Commission settlement ledger (ERP-style, Civora/mkdirs behavioral
      // pattern — original implementation): aggregate totals + latest won
      // leads with settlement state. Monthly buckets are computed client-side
      // with the shared dashboard-kit helpers.
      const [byPaid, wonRows] = await Promise.all([
        db.lead.groupBy({
          by: ["commissionPaid"],
          where: { status: "won" },
          _count: { _all: true },
          _sum: { commissionAmount: true },
        }),
        db.lead.findMany({
          where: { status: "won" },
          orderBy: { createdAt: "desc" },
          take: 200,
          include: {
            pro: { select: { title: true, slug: true } },
            category: { select: { name: true } },
            city: { select: { name: true } },
          },
        }),
      ]);
      const paid = byPaid.find((a) => a.commissionPaid === true);
      const unpaid = byPaid.find((a) => a.commissionPaid === false);
      const paidCount = paid?._count._all ?? 0;
      const pendingCount = unpaid?._count._all ?? 0;
      return NextResponse.json({
        paidSum: paid?._sum.commissionAmount ?? 0,
        paidCount,
        pendingSum: unpaid?._sum.commissionAmount ?? 0,
        pendingCount,
        wonCount: paidCount + pendingCount,
        items: wonRows.map((l) => ({
          id: l.id,
          trackingCode: l.trackingCode,
          proTitle: l.pro.title,
          proSlug: l.pro.slug,
          categoryName: l.category.name,
          cityName: l.city.name,
          amount: l.commissionAmount,
          paid: l.commissionPaid,
          createdAt: l.createdAt,
        })),
      });
    }

    if (resource === "pros") {
      const filter = sp.get("filter");
      const q = sp.get("q");
      const where: Record<string, unknown> = {};
      if (filter === "pending") where.verified = false;
      if (filter === "verified") where.verified = true;
      if (q && q.trim()) {
        where.OR = [
          { title: { contains: q.trim() } },
          { phone: { contains: q.trim() } },
          { user: { is: { email: { contains: q.trim() } } } },
        ];
      }
      const [items, total] = await Promise.all([
        db.pro.findMany({
          where,
          orderBy: { createdAt: "desc" },
          skip: (page - 1) * pageSize,
          take: pageSize,
          include: { user: true, category: true, city: true },
        }),
        db.pro.count({ where }),
      ]);
      return NextResponse.json({
        items: items.map((p) => ({
          id: p.id,
          title: p.title,
          slug: p.slug,
          type: p.type,
          verified: p.verified,
          verificationNotes: p.verificationNotes,
          isActive: p.isActive,
          ratingAvg: p.ratingAvg,
          ratingCount: p.ratingCount,
          viewCount: p.viewCount,
          phone: p.phone,
          whatsapp: p.whatsapp,
          address: p.address,
          bio: p.bio,
          ownerEmail: p.user.email,
          ownerName: p.user.fullName,
          categoryName: p.category.name,
          cityName: p.city.name,
          createdAt: p.createdAt,
        })),
        total,
        page,
        pageSize,
      });
    }

    if (resource === "reviews") {
      const filter = sp.get("filter");
      const where: Record<string, unknown> = {};
      if (filter === "pending") where.isApproved = false;
      if (filter === "approved") where.isApproved = true;
      const [items, total] = await Promise.all([
        db.review.findMany({
          where,
          orderBy: { createdAt: "desc" },
          skip: (page - 1) * pageSize,
          take: pageSize,
          include: { pro: true, user: true, lead: true },
        }),
        db.review.count({ where }),
      ]);
      return NextResponse.json({
        items: items.map((r) => ({
          id: r.id,
          rating: r.rating,
          comment: r.comment,
          isApproved: r.isApproved,
          createdAt: r.createdAt,
          proTitle: r.pro.title,
          proSlug: r.pro.slug,
          userName: r.user.fullName || r.user.email,
          verifiedPurchase: !!r.leadId,
        })),
        total,
        page,
        pageSize,
      });
    }

    if (resource === "categories") {
      const items = await db.category.findMany({
        orderBy: [{ type: "asc" }, { level: "asc" }, { sortOrder: "asc" }, { name: "asc" }],
        include: { _count: { select: { pros: true, children: true } }, parent: true },
      });
      return NextResponse.json({
        items: items.map((c) => ({
          id: c.id,
          slug: c.slug,
          name: c.name,
          type: c.type,
          parentId: c.parentId,
          parentName: c.parent?.name ?? null,
          level: c.level,
          order: c.sortOrder,
          icon: c.icon,
          description: c.description,
          commissionRate: c.commissionRate,
          isActive: c.isActive,
          prosCount: c._count.pros,
          childrenCount: c._count.children,
        })),
        total: items.length,
      });
    }

    if (resource === "cities") {
      const items = await db.city.findMany({
        orderBy: { name: "asc" },
        include: { _count: { select: { pros: true } } },
      });
      return NextResponse.json({
        items: items.map((c) => ({
          id: c.id,
          slug: c.slug,
          name: c.name,
          province: c.province,
          isActive: c.isActive,
          prosCount: c._count.pros,
        })),
        total: items.length,
      });
    }

    if (resource === "posts") {
      const items = await db.post.findMany({ orderBy: { createdAt: "desc" } });
      return NextResponse.json({
        items: items.map((p) => ({
          id: p.id,
          slug: p.slug,
          title: p.title,
          excerpt: p.excerpt,
          category: p.category,
          keywords: JSON.parse(p.keywordsJson || "[]"),
          seoTitle: p.seoTitle,
          seoDescription: p.seoDescription,
          coverImage: p.coverImage,
          content: p.content,
          published: p.published,
          publishedAt: p.publishedAt,
          createdAt: p.createdAt,
        })),
        total: items.length,
      });
    }

    if (resource === "settings") {
      const rows = await db.setting.findMany();
      const values: Record<string, string> = {};
      for (const r of rows) {
        try {
          values[r.key] = JSON.parse(r.value);
        } catch {
          values[r.key] = r.value;
        }
      }
      return NextResponse.json({ values });
    }

    if (resource === "material-inquiries") {
      const filter = sp.get("filter");
      const where: Record<string, unknown> = {};
      if (filter === "new") where.status = "new";
      if (filter === "contacted") where.status = "contacted";
      if (filter === "done") where.status = "done";
      if (filter === "canceled") where.status = "canceled";
      const [items, total] = await Promise.all([
        db.materialInquiry.findMany({
          where,
          orderBy: { createdAt: "desc" },
          skip: (page - 1) * pageSize,
          take: pageSize,
          include: {
            seller: { select: { title: true, slug: true } },
            city: { select: { name: true } },
          },
        }),
        db.materialInquiry.count({ where }),
      ]);
      return NextResponse.json({
        items: items.map((mi) => ({
          id: mi.id,
          trackingCode: mi.trackingCode,
          buyerName: mi.buyerName,
          phone: mi.phone,
          cityName: mi.city.name,
          sellerTitle: mi.seller.title,
          sellerSlug: mi.seller.slug,
          items: JSON.parse(mi.itemsJson) as { title: string; qty: number; unit: string; price: number }[],
          note: mi.note,
          totalAmount: mi.totalAmount,
          status: mi.status,
          commissionAmount: mi.commissionAmount,
          commissionPaid: mi.commissionPaid,
          createdAt: mi.createdAt,
        })),
        total,
        page,
        pageSize,
      });
    }

    if (resource === "audit") {
      const items = await db.auditLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 60,
      });
      return NextResponse.json({
        items: items.map((a) => ({
          id: a.id,
          action: a.action,
          entity: a.entity,
          entityId: a.entityId,
          detail: a.detail,
          adminEmail: a.adminId,
          createdAt: a.createdAt,
        })),
      });
    }

    return err("منبع نامشخص", 400);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "ERR";
    if (msg === "UNAUTHORIZED") return err("دسترسی ادمین لازم است", 401);
    if (msg === "FORBIDDEN") return err("دسترسی ادمین لازم است", 403);
    console.error("admin get error", e);
    return err("خطا در دریافت داده ادمین", 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    // Authorization first — validation never decides access.
    const admin = await requireAdmin(req);

    const raw = (await req.json().catch(() => null)) as { action?: unknown } | null;
    const KNOWN_ACTIONS = new Set([
      "set-lead", "set-pro", "set-review", "set-material-inquiry",
      "save-category", "delete-category", "save-city", "save-post",
      "delete-post", "save-settings", "create-test-lead",
    ]);
    const rawAction = typeof raw?.action === "string" ? raw.action : "";
    if (!KNOWN_ACTIONS.has(rawAction)) return err("عملیات نامشخص");

    // Zod validation (per-action schema, fields mirror the Prisma models).
    const parsed = adminPostSchema.safeParse(raw);
    if (!parsed.success) {
      return err(parsed.error.issues[0]?.message || "ورودی نامعتبر است");
    }
    const body: AdminPostBody = parsed.data;
    const action = body.action;

    if (action === "set-lead") {
      const lead = await db.lead.findUnique({ where: { id: body.id } });
      if (!lead) return err("لید یافت نشد", 404);
      const data: Record<string, unknown> = {};
      if (body.status) {
        data.status = body.status;
      }
      if (typeof body.commissionPaid === "boolean") data.commissionPaid = body.commissionPaid;
      await db.lead.update({ where: { id: lead.id }, data });
      await logAudit(
        admin.id,
        "set-lead",
        "lead",
        lead.id,
        `status=${body.status ?? lead.status}, paid=${body.commissionPaid ?? lead.commissionPaid}`
      );
      return NextResponse.json({ ok: true });
    }

    if (action === "set-pro") {
      const pro = await db.pro.findUnique({ where: { id: body.id } });
      if (!pro) return err("متخصص یافت نشد", 404);
      const data: Record<string, unknown> = {};
      if (typeof body.verified === "boolean") data.verified = body.verified;
      if (typeof body.isActive === "boolean") data.isActive = body.isActive;
      if (body.verificationNotes !== undefined) {
        data.verificationNotes = String(body.verificationNotes || "").trim() || null;
      }
      await db.pro.update({ where: { id: pro.id }, data });
      await logAudit(admin.id, "set-pro", "pro", pro.id, JSON.stringify(data));
      return NextResponse.json({ ok: true });
    }

    if (action === "set-review") {
      const review = await db.review.findUnique({ where: { id: body.id } });
      if (!review) return err("نظر یافت نشد", 404);
      if (typeof body.isApproved !== "boolean") return err("مقدار نامعتبر");
      await db.review.update({
        where: { id: review.id },
        data: { isApproved: body.isApproved },
      });
      await recomputeProRating(review.proId);
      await logAudit(
        admin.id,
        body.isApproved ? "approve-review" : "reject-review",
        "review",
        review.id
      );
      return NextResponse.json({ ok: true });
    }

    if (action === "set-material-inquiry") {
      const inquiry = await db.materialInquiry.findUnique({ where: { id: body.id } });
      if (!inquiry) return err("استعلام یافت نشد", 404);
      const data: Record<string, unknown> = {};
      if (body.status) {
        data.status = body.status;
      }
      if (typeof body.commissionPaid === "boolean") data.commissionPaid = body.commissionPaid;
      if (Object.keys(data).length === 0) return err("مقدار نامعتبر");
      await db.materialInquiry.update({ where: { id: inquiry.id }, data });
      await logAudit(
        admin.id,
        typeof data.status === "string" ? `material-inquiry-${data.status}` : "material-inquiry-commission",
        "material-inquiry",
        inquiry.id
      );
      return NextResponse.json({ ok: true });
    }

    if (action === "save-category") {
      const name = String(body.name || "").trim();
      const commissionRate = Math.max(0, Math.min(1000000, Number(body.commissionRate || 0)));
      if (name.length < 2) return err("نام دسته را وارد کنید");

      // Resolve parent (5-level taxonomy): level and type are derived, never set by client
      let parentId: string | null = null;
      let level = 1;
      // zod already narrows body.type to "service" | "material" | undefined;
      // root ancestor type (from DB) is a plain string, hence the annotation.
      let type: string = body.type ?? "service";
      if (body.parentId) {
        const parent = await db.category.findUnique({ where: { id: String(body.parentId) } });
        if (!parent) return err("دسته والد یافت نشد", 404);
        if (parent.level >= 5) return err("حداکثر عمق ساختار ۵ سطح است؛ زیر «تخصص» نمی‌توان دسته جدید ساخت");
        parentId = parent.id;
        level = parent.level + 1;
        // type inherited from the root ancestor
        let root = parent;
        while (root.parentId) {
          const p = await db.category.findUnique({ where: { id: root.parentId } });
          if (!p) break;
          root = p;
        }
        type = root.type;
      } else {
        type = body.type ?? "service";
      }

      if (body.id) {
        const cat = await db.category.findUnique({ where: { id: String(body.id) } });
        if (!cat) return err("دسته یافت نشد", 404);
        // forbid moving a node under its own subtree (cycle) or changing level via parent swap beyond depth 5
        if (body.parentId !== undefined) {
          if (body.parentId === cat.id) return err("دسته نمی‌تواند والد خودش باشد");
          if (parentId) {
            const tx = await loadTaxonomy(true);
            if (subtreeIds(tx, cat.id).includes(parentId)) {
              return err("انتقال دسته به زیرشاخه خودش مجاز نیست");
            }
            const parent = await db.category.findUnique({ where: { id: parentId } });
            const newLevel = (parent?.level ?? 0) + 1;
            const subDepth = (tx.descendantsOf.get(cat.id) ?? []).reduce(
              (m, d) => Math.max(m, d.level),
              cat.level
            );
            if (newLevel + (subDepth - cat.level) > 5) {
              return err("با این جابه‌جایی، عمق ساختار از ۵ سطح بیشتر می‌شود");
            }
          }
        }
        await db.category.update({
          where: { id: cat.id },
          data: {
            name,
            ...(body.parentId !== undefined ? { parentId, level } : {}),
            type,
            commissionRate,
            isActive: !!body.isActive,
            description: String(body.description || "").trim() || null,
            icon: String(body.icon || "").trim() || null,
          },
        });
        await logAudit(admin.id, "update-category", "category", cat.id, name);
        return NextResponse.json({ ok: true });
      }

      const slug =
        String(body.slug || "")
          .trim()
          .replace(/[^a-z0-9-]/g, "") || `cat-${Math.random().toString(36).slice(2, 8)}`;
      const exists = await db.category.findUnique({ where: { slug } });
      const finalSlug = exists ? `${slug}-${Math.random().toString(36).slice(2, 6)}` : slug;
      const cat = await db.category.create({
        data: {
          slug: finalSlug,
          name,
          type,
          parentId,
          level,
          sortOrder: Math.max(0, Number(body.order || 0)),
          commissionRate: commissionRate || 0,
          isActive: body.isActive !== false,
          description: String(body.description || "").trim() || null,
          icon: String(body.icon || "").trim() || null,
        },
      });
      await logAudit(admin.id, "create-category", "category", cat.id, name);
      return NextResponse.json({ ok: true });
    }

    if (action === "delete-category") {
      const cat = await db.category.findUnique({
        where: { id: String(body.id || "") },
        include: { _count: { select: { pros: true, children: true, leads: true, projects: true } } },
      });
      if (!cat) return err("دسته یافت نشد", 404);
      if (cat._count.children > 0) return err("این دسته زیرشاخه دارد؛ اول زیرشاخه‌ها را حذف یا منتقل کنید");
      if (cat._count.pros > 0 || cat._count.leads > 0 || cat._count.projects > 0) {
        return err("به این دسته متخصص، درخواست یا نمونه‌کار متصل است؛ حذف ممکن نیست");
      }
      const contentCount = await db.cityCategoryContent.count({ where: { categorySlug: cat.slug } });
      if (contentCount > 0) {
        await db.cityCategoryContent.deleteMany({ where: { categorySlug: cat.slug } });
      }
      await db.category.delete({ where: { id: cat.id } });
      await logAudit(admin.id, "delete-category", "category", cat.id, cat.name);
      return NextResponse.json({ ok: true });
    }

    if (action === "save-city") {
      const name = String(body.name || "").trim();
      const province = String(body.province || "").trim() || "آذربایجان غربی";
      if (name.length < 2) return err("نام شهر را وارد کنید");
      if (body.id) {
        const city = await db.city.findUnique({ where: { id: String(body.id) } });
        if (!city) return err("شهر یافت نشد", 404);
        await db.city.update({
          where: { id: city.id },
          data: { name, province, isActive: !!body.isActive },
        });
        await logAudit(admin.id, "update-city", "city", city.id, name);
        return NextResponse.json({ ok: true });
      }
      const slug =
        String(body.slug || "").trim().replace(/[^a-z0-9-]/g, "") ||
        `city-${Math.random().toString(36).slice(2, 8)}`;
      const exists = await db.city.findUnique({ where: { slug } });
      const finalSlug = exists ? `${slug}-${Math.random().toString(36).slice(2, 6)}` : slug;
      const city = await db.city.create({
        data: { slug: finalSlug, name, province, isActive: body.isActive !== false },
      });
      await logAudit(admin.id, "create-city", "city", city.id, name);
      return NextResponse.json({ ok: true });
    }

    if (action === "save-post") {
      const title = String(body.title || "").trim();
      const excerpt = String(body.excerpt || "").trim();
      const content = String(body.content || "").trim();
      if (title.length < 3) return err("عنوان مقاله را وارد کنید");
      if (excerpt.length < 20) return err("خلاصه مقاله حداقل ۲۰ کاراکتر باشد");
      if (content.length < 100) return err("متن مقاله حداقل ۱۰۰ کاراکتر باشد");
      const keywords = Array.isArray(body.keywords)
        ? body.keywords.map((k: string) => String(k).trim()).filter(Boolean).slice(0, 10)
        : [];
      const published = !!body.published;

      if (body.id) {
        const post = await db.post.findUnique({ where: { id: String(body.id) } });
        if (!post) return err("مقاله یافت نشد", 404);
        await db.post.update({
          where: { id: post.id },
          data: {
            title,
            excerpt,
            content,
            category: String(body.category || "راهنما").trim() || "راهنما",
            keywordsJson: JSON.stringify(keywords),
            seoTitle: String(body.seoTitle || "").trim() || null,
            seoDescription: String(body.seoDescription || "").trim() || null,
            coverImage: String(body.coverImage || "").trim() || null,
            published,
            publishedAt: published ? post.publishedAt ?? new Date() : post.publishedAt,
          },
        });
        await logAudit(admin.id, "update-post", "post", post.id, title);
        return NextResponse.json({ ok: true });
      }
      const slug =
        String(body.slug || "").trim().replace(/[^a-z0-9-]/g, "") ||
        `post-${Math.random().toString(36).slice(2, 8)}`;
      const exists = await db.post.findUnique({ where: { slug } });
      const finalSlug = exists ? `${slug}-${Math.random().toString(36).slice(2, 6)}` : slug;
      const post = await db.post.create({
        data: {
          slug: finalSlug,
          title,
          excerpt,
          content,
          category: String(body.category || "راهنما").trim() || "راهنما",
          keywordsJson: JSON.stringify(keywords),
          seoTitle: String(body.seoTitle || "").trim() || null,
          seoDescription: String(body.seoDescription || "").trim() || null,
          coverImage: String(body.coverImage || "").trim() || null,
          published,
          publishedAt: published ? new Date() : null,
        },
      });
      await logAudit(admin.id, "create-post", "post", post.id, title);
      return NextResponse.json({ ok: true });
    }

    if (action === "delete-post") {
      const post = await db.post.findUnique({ where: { id: String(body.id || "") } });
      if (!post) return err("مقاله یافت نشد", 404);
      await db.post.delete({ where: { id: post.id } });
      await logAudit(admin.id, "delete-post", "post", post.id, post.title);
      return NextResponse.json({ ok: true });
    }

    if (action === "save-settings") {
      const values: Record<string, string | number | boolean> = body.values || {};
      for (const [key, value] of Object.entries(values)) {
        await db.setting.upsert({
          where: { key },
          create: { key, value: JSON.stringify(value) },
          update: { value: JSON.stringify(value) },
        });
      }
      await logAudit(admin.id, "save-settings", "settings", "bulk", Object.keys(values).join(","));
      return NextResponse.json({ ok: true });
    }

    if (action === "create-test-lead") {
      // used by the seed/demo flow only
      const trackingCode = await generateTrackingCode();
      return NextResponse.json({ ok: true, trackingCode });
    }

    return err("عملیات نامشخص");
  } catch (e) {
    const msg = e instanceof Error ? e.message : "ERR";
    if (msg === "UNAUTHORIZED" || msg === "FORBIDDEN") return err("دسترسی ادمین لازم است", 403);
    console.error("admin post error", e);
    return err("خطا در انجام عملیات ادمین", 500);
  }
}
