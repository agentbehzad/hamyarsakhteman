"use client";

// ---------------------------------------------------------------------------
// «داشبورد مدیریت ساختمان» — Construction management dashboard for the pro panel.
//
// Integrated from the top-starred open-source construction dashboard research
// (Civora-Dashboard, MIT — Next.js + shadcn + Recharts + RTL Persian):
//   - KPI cards with trend chips (30d vs previous 30d, computed from real data)
//   - Area chart for the 6-month lead/commission trend with custom RTL tooltip
//   - Donut chart for lead status distribution with center total + conversion bar
//   - Activity feed + recent-requests transaction table
//   - Quick actions row + matching skeleton loading state
//
// All numbers are aggregated client-side from the real /api/panel payload
// (no mock data, no backend change required).
//
// Shared primitives (charts, KPI cards, activity feed, skeleton) now live in
// ./dashboard-kit — consumed by the pro, admin and customer dashboards alike.
// ---------------------------------------------------------------------------

import { useMemo } from "react";
import {
  ClipboardList,
  Coins,
  Eye,
  FolderOpen,
  Hammer,
  Inbox,
  Star,
  UserRound,
  ArrowLeft,
} from "lucide-react";
import Link from "@/lib/router";
import { toFa, faDate } from "@/lib/format";
import { STATUS_LABELS, STATUS_COLORS } from "@/lib/constants";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  buildMonthly, trendOf, statusDist, compactMoney,
  LeadsTrendChart, StatusDonut, ActivityFeedCard, DashboardSkeleton,
  mergeActivity, KpiCard, type ActivityEvent,
} from "./dashboard-kit";

// ---------------------------------------------------------------- types (shared with the panel)
export type ProLead = {
  id: string; trackingCode: string; name: string; phone: string; description: string;
  budgetRange: string | null; status: string; commissionAmount: number; commissionPaid: boolean;
  proResponseNote: string | null; createdAt: string; proCategoryName: string; proCityName: string;
};

export type ProPanel = {
  role: "pro";
  profile: { id: string; email: string; fullName: string | null; phone: string | null; citySlug: string | null };
  pro: {
    id: string; slug: string; title: string; type: string; bio: string | null; address: string | null;
    phone: string | null; whatsapp: string | null; verified: boolean; verificationNotes: string | null;
    ratingAvg: number; ratingCount: number; viewCount: number; plan: string; isActive: boolean;
    categorySlug: string; categoryName: string; citySlug: string; cityName: string;
  };
  leads: ProLead[];
  reviews: { id: string; rating: number; comment: string; isApproved: boolean; createdAt: string; userName: string; verifiedPurchase: boolean }[];
  portfolio: { id: string; title: string; description: string; beforeImage: string | null; afterImage: string | null; isPublished: boolean; createdAt: string }[];
  stats: { newLeads: number; totalLeads: number; wonLeads: number; estCommission: number; viewCount: number; ratingAvg: number; ratingCount: number };
};

// ---------------------------------------------------------------- tables (pro-specific)
function RecentLeadsTable({ leads }: { leads: ProLead[] }) {
  return (
    <section className="flex h-full flex-col rounded-2xl border bg-card shadow-soft">
      <div className="flex items-center justify-between border-b p-5 pb-3">
        <h3 className="text-sm font-bold text-foreground">آخرین درخواست‌ها</h3>
        <Link
          href="/dashboard/pro/leads"
          className="inline-flex items-center gap-1 text-xs font-bold text-primary transition-colors hover:text-primary/80"
        >
          مدیریت همه
          <ArrowLeft className="h-3 w-3" aria-hidden />
        </Link>
      </div>
      {leads.length === 0 ? (
        <div className="p-5">
          <EmptyProBlock text="هنوز درخواستی دریافت نکرده‌اید." />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50 hover:bg-muted/50">
                <TableHead>کد پیگیری</TableHead>
                <TableHead>متقاضی</TableHead>
                <TableHead>بودجه</TableHead>
                <TableHead>کمیسیون</TableHead>
                <TableHead>وضعیت</TableHead>
                <TableHead>تاریخ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {leads.map((l) => (
                <TableRow key={l.id}>
                  <TableCell>
                    <span className="font-mono text-xs font-bold text-primary" dir="ltr">{toFa(l.trackingCode)}</span>
                  </TableCell>
                  <TableCell className="font-medium">{l.name}</TableCell>
                  <TableCell className="whitespace-nowrap text-xs text-muted-foreground">{l.budgetRange || "—"}</TableCell>
                  <TableCell className="whitespace-nowrap text-xs">{compactMoney(l.commissionAmount)}</TableCell>
                  <TableCell>
                    <span className={`whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium ${STATUS_COLORS[l.status]}`}>
                      {STATUS_LABELS[l.status]}
                    </span>
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-xs text-muted-foreground">{faDate(l.createdAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </section>
  );
}

function EmptyProBlock({ text }: { text: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-xl bg-muted/40 px-4 py-10 text-center">
      <Inbox className="h-8 w-8 text-muted-foreground/60" aria-hidden />
      <p className="text-sm text-muted-foreground">{text}</p>
    </div>
  );
}

// ---------------------------------------------------------------- skeleton (re-exported kit skeleton)
export function ProDashboardSkeleton() {
  return <DashboardSkeleton tabs={5} kpis={5} />;
}

// ---------------------------------------------------------------- main overview
const QUICK_ACTIONS = (proSlug: string) => [
  { href: "/dashboard/pro/leads", label: "مدیریت درخواست‌ها", icon: ClipboardList },
  { href: "/dashboard/pro/portfolio", label: "افزودن نمونه‌کار", icon: FolderOpen },
  { href: "/dashboard/pro/profile", label: "پروفایل کسب‌وکار", icon: UserRound },
  { href: `/pros/${proSlug}`, label: "مشاهده پروفایل عمومی", icon: Eye },
];

export default function ProDashboardOverview({ data }: { data: ProPanel }) {
  const { leads, reviews, portfolio, pro, stats } = data;

  const monthly = useMemo(() => buildMonthly(leads), [leads]);

  const { activeLeads, wonLeads, conv } = useMemo(() => {
    const won = leads.filter((l) => l.status === "won");
    const active = leads.filter((l) => l.status === "new" || l.status === "contacted").length;
    return { activeLeads: active, wonLeads: won, conv: leads.length ? Math.round((won.length / leads.length) * 100) : 0 };
  }, [leads]);

  const leadTrend = useMemo(() => trendOf(leads.map((l) => ({ at: new Date(l.createdAt) }))), [leads]);
  const wonTrend = useMemo(() => trendOf(wonLeads.map((l) => ({ at: new Date(l.createdAt) }))), [wonLeads]);
  const commissionTrend = useMemo(
    () => trendOf(wonLeads.map((l) => ({ at: new Date(l.createdAt), amount: l.commissionAmount }))),
    [wonLeads]
  );

  const dist = useMemo(() => statusDist(leads), [leads]);

  const events = useMemo<ActivityEvent[]>(() => {
    const ev: ActivityEvent[] = [];
    for (const l of leads) {
      ev.push({
        id: `l-${l.id}`,
        kind: "lead",
        title: `درخواست جدید از ${l.name}`,
        sub: `${STATUS_LABELS[l.status]}${l.budgetRange ? ` · بودجه ${l.budgetRange}` : ""}`,
        at: l.createdAt,
      });
    }
    for (const r of reviews) {
      ev.push({
        id: `r-${r.id}`,
        kind: "review",
        title: `نظر ${r.userName} ثبت شد`,
        sub: `امتیاز ${toFa(r.rating)} از ۵ · ${r.isApproved ? "منتشرشده" : "در انتظار تأیید ادمین"}`,
        at: r.createdAt,
      });
    }
    for (const p of portfolio) {
      ev.push({
        id: `p-${p.id}`,
        kind: "portfolio",
        title: `نمونه‌کار «${p.title}»`,
        sub: p.isPublished ? "منتشرشده در پروفایل عمومی" : "مخفی",
        at: p.createdAt,
      });
    }
    return mergeActivity(ev);
  }, [leads, reviews, portfolio]);

  const recent = leads.slice(0, 6);

  return (
    <div className="space-y-6" aria-label="داشبورد مدیریت ساختمان">
      {/* header */}
      <div>
        <p className="text-xs font-medium text-muted-foreground">داشبورد مدیریت ساختمان · {faDate(new Date())}</p>
        <h2 className="mt-1 text-xl font-extrabold text-foreground">کارنامه کسب‌وکار شما</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          مرور عملکرد «{pro.title}» — {pro.categoryName} · {pro.cityName}
        </p>
      </div>

      {/* quick actions */}
      <div className="flex flex-wrap gap-2" aria-label="دسترسی سریع">
        {QUICK_ACTIONS(pro.slug).map((a) => (
          <Link
            key={a.href}
            href={a.href}
            className="inline-flex items-center gap-1.5 rounded-xl border bg-card px-3.5 py-2 text-sm font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
          >
            <a.icon className="h-4 w-4" aria-hidden />
            {a.label}
          </Link>
        ))}
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        <KpiCard title="درخواست‌های فعال" value={toFa(activeLeads)} icon={<ClipboardList className="h-4 w-4" aria-hidden />} trend={leadTrend} hint={`مجموع دریافت‌شده: ${toFa(leads.length)}`} />
        <KpiCard title="سفارش‌های موفق" value={toFa(wonLeads.length)} icon={<Hammer className="h-4 w-4" aria-hidden />} trend={wonTrend} hint={`نرخ تبدیل: ${toFa(conv)}٪`} />
        <KpiCard title="کمیسیون برآوردی" value={compactMoney(stats.estCommission)} icon={<Coins className="h-4 w-4" aria-hidden />} trend={commissionTrend} hint="برای سفارش‌های موفق" />
        <KpiCard title="امتیاز کسب‌وکار" value={pro.ratingAvg.toLocaleString("fa-IR", { maximumFractionDigits: 1 })} icon={<Star className="h-4 w-4" aria-hidden />} trend={null} hint={`${toFa(pro.ratingCount)} نظر تأییدشده`} />
        <KpiCard title="بازدید پروفایل" value={toFa(pro.viewCount)} icon={<Eye className="h-4 w-4" aria-hidden />} trend={null} hint="مجموع بازدیدهای پروفایل عمومی" />
      </div>

      {/* charts row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <LeadsTrendChart points={monthly} />
        </div>
        <div className="lg:col-span-2">
          <StatusDonut dist={dist} total={leads.length} conv={conv} />
        </div>
      </div>

      {/* table + activity feed */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="order-2 lg:order-1">
          <RecentLeadsTable leads={recent} />
        </div>
        <div className="order-1 lg:order-2">
          <ActivityFeedCard events={events} />
        </div>
      </div>
    </div>
  );
}
