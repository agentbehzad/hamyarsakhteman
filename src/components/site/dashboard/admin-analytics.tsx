"use client";

// ---------------------------------------------------------------------------
// «داشبورد تحلیلی مدیریت» — Admin analytics command center for همیارساختمان.
//
// Integrated from the top-starred open-source dashboard research on GitHub:
//   - Civora-Dashboard (construction management, Next.js + shadcn): KPI cards
//     with trend chips, area + donut charts, skeleton loading states
//   - ERPNext / OpenConstructionERP-style operational KPIs: conversion funnel,
//     city/category demand distribution, top-performers leaderboard,
//     pending-commission tracking
//   - next-shadcn-dashboard-starter: command-center layout with quick actions
//
// Data is aggregated client-side from two real endpoints:
//   GET /api/admin?resource=stats      → operational counters
//   GET /api/admin?resource=analytics  → lead rows, leaderboard, activity
// ---------------------------------------------------------------------------

import { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Coins,
  HardHat,
  Layers,
  MapPin,
  Star,
  Trophy,
  Zap,
} from "lucide-react";
import Link from "@/lib/router";
import { toFa, faDate } from "@/lib/format";
import { STATUS_LABELS, STATUS_COLORS } from "@/lib/constants";
import { CHARTS } from "@/design/tokens";
import { useFetch } from "@/components/site/use-fetch";
import { EmptyState } from "@/components/site/shared";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import {
  buildMonthly, trendOf, statusDist, compactMoney,
  KpiCard, ChartCard, LeadsTrendChart, StatusDonut,
  ActivityFeedCard, mergeActivity, DashboardSkeleton, EmptyBlock,
  C_LEADS, C_CONTACTED, C_WON, C_LOST,
  type ActivityEvent, type StatusDistItem, type Trend,
} from "./dashboard-kit";

// ---------------------------------------------------------------- types
export type AdminStats = {
  todayLeads: number; weekLeads: number; pendingCommission: number; pendingCommissionCount: number;
  pendingPros: number; pendingReviews: number; totalLeads: number; verifiedPros: number;
  totalPros: number; activeCities: number; newMaterialInquiries: number;
};

export type AnalyticsRow = {
  name: string; trackingCode: string; createdAt: string; status: string;
  commissionAmount: number; commissionPaid: boolean;
  cityName: string; categoryName: string; proTitle: string; proSlug: string;
};

export type TopPro = {
  title: string; slug: string; wonCount: number; commissionSum: number;
  ratingAvg: number; ratingCount: number;
};

export type RecentReview = {
  id: string; rating: number; comment: string; isApproved: boolean;
  createdAt: string; proTitle: string; userName: string | null;
};

export type RecentPro = {
  id: string; title: string; verified: boolean; createdAt: string;
  cityName: string; categoryName: string;
};

export type AdminAnalytics = {
  rows: AnalyticsRow[];
  topPros: TopPro[];
  recentReviews: RecentReview[];
  recentPros: RecentPro[];
};

// ---------------------------------------------------------------- tooltips (RTL)
function BarTooltip({
  active, payload, label,
}: { active?: boolean; payload?: Array<{ payload?: { name: string; value: number } }>; label?: string }) {
  if (!active || !payload?.length) return null;
  const v = payload[0]?.payload?.value ?? 0;
  return (
    <div dir="rtl" className="rounded-xl border bg-popover px-3 py-2 text-xs shadow-lg">
      <p className="font-bold text-foreground">{label}</p>
      <p className="mt-1 text-muted-foreground">
        <span className="font-bold text-foreground">{toFa(v)}</span> درخواست
      </p>
    </div>
  );
}

// ---------------------------------------------------------------- grouped aggregation helper
function groupCount(rows: AnalyticsRow[], key: "cityName" | "categoryName", top = 8) {
  const map = new Map<string, number>();
  for (const r of rows) map.set(r[key], (map.get(r[key]) ?? 0) + 1);
  return [...map.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, top);
}

// ---------------------------------------------------------------- demand bars
function DemandBars({
  title, icon, data, color, height = 240,
}: {
  title: string; icon: React.ReactNode; data: { name: string; value: number }[]; color: string; height?: number;
}) {
  return (
    <ChartCard title={title} icon={icon}>
      {data.length === 0 ? (
        <EmptyBlock text="پس از ثبت اولین درخواست، توزیع جغرافیایی و دسته‌بندی اینجا نمایش داده می‌شود." />
      ) : (
        <div className="w-full" style={{ height }} dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical" margin={{ top: 4, right: 20, left: 8, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={CHARTS.neutral.grid} horizontal={false} />
              <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: CHARTS.neutral.axisLabel }} tickLine={false} axisLine={false} />
              <YAxis
                type="category"
                dataKey="name"
                width={110}
                tick={{ fontSize: 11, fill: CHARTS.neutral.axisLabel }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip content={<BarTooltip />} cursor={{ fill: "rgba(30, 95, 116, 0.06)" }} />
              <Bar dataKey="value" fill={color} radius={[0, 6, 6, 0]} barSize={16} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </ChartCard>
  );
}

// ---------------------------------------------------------------- conversion funnel (ERP-style)
function ConversionFunnel({ rows }: { rows: AnalyticsRow[] }) {
  const total = rows.length;
  const stages = [
    { key: "new", label: STATUS_LABELS.new, color: C_LEADS },
    { key: "contacted", label: STATUS_LABELS.contacted, color: C_CONTACTED },
    { key: "won", label: STATUS_LABELS.won, color: C_WON },
    { key: "lost", label: STATUS_LABELS.lost, color: C_LOST },
  ];
  const answered = rows.filter((r) => r.status !== "new").length;
  const wonCount = rows.filter((r) => r.status === "won").length;
  const answerRate = total ? Math.round((answered / total) * 100) : 0;
  const convRate = total ? Math.round((wonCount / total) * 100) : 0;

  return (
    <ChartCard title="قیف تبدیل لید" icon={<Layers className="h-4 w-4" aria-hidden />}>
      {total === 0 ? (
        <EmptyBlock text="پس از ثبت اولین درخواست، قیف تبدیل اینجا نمایش داده می‌شود." />
      ) : (
        <>
          <div className="space-y-4">
            {stages.map((s) => {
              const count = rows.filter((r) => r.status === s.key).length;
              const pct = Math.round((count / total) * 100);
              return (
                <div key={s.key}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} aria-hidden />
                      {s.label}
                    </span>
                    <span className="font-bold text-foreground">{toFa(count)} ({toFa(pct)}٪)</span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${Math.max(pct, 1)}%`, backgroundColor: s.color }}
                      role="progressbar"
                      aria-valuenow={pct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${s.label}: ${toFa(count)} درخواست (${toFa(pct)} درصد)`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 border-t pt-3">
            <div className="rounded-xl bg-muted/50 p-3 text-center">
              <p className="text-lg font-extrabold text-primary">{toFa(answerRate)}٪</p>
              <p className="text-[11px] text-muted-foreground">نرخ پاسخ‌گویی متخصصان</p>
            </div>
            <div className="rounded-xl bg-emerald-50 p-3 text-center">
              <p className="text-lg font-extrabold text-emerald-700">{toFa(convRate)}٪</p>
              <p className="text-[11px] text-emerald-700/80">نرخ تبدیل به سفارش</p>
            </div>
          </div>
        </>
      )}
    </ChartCard>
  );
}

// ---------------------------------------------------------------- top-pros leaderboard
function TopProsBoard({ pros }: { pros: TopPro[] }) {
  return (
    <section className="flex h-full flex-col rounded-2xl border bg-card shadow-soft">
      <div className="flex items-center justify-between border-b p-5 pb-3">
        <h3 className="text-sm font-bold text-foreground">برترین متخصصان (سفارش موفق)</h3>
        <Trophy className="h-4 w-4 text-amber-500" aria-hidden />
      </div>
      {pros.length === 0 ? (
        <div className="p-5">
          <EmptyBlock text="هنوز سفارش موفقی ثبت نشده است." />
        </div>
      ) : (
        <ol className="max-h-80 divide-y overflow-y-auto" aria-label="برترین متخصصان">
          {pros.map((p, i) => (
            <li key={p.slug} className="flex items-center gap-3 px-5 py-3">
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
                  i === 0 ? "bg-amber-100 text-amber-700" : i < 3 ? "bg-secondary text-primary" : "bg-muted text-muted-foreground"
                }`}
                aria-hidden
              >
                {toFa(i + 1)}
              </span>
              <div className="min-w-0 flex-1">
                <Link href={`/pros/${p.slug}`} className="block truncate text-sm font-bold text-foreground hover:text-primary">
                  {p.title}
                </Link>
                <p className="text-[11px] text-muted-foreground">
                  {toFa(p.wonCount)} سفارش موفق · {compactMoney(p.commissionSum)} کمیسیون
                </p>
              </div>
              <span className="flex shrink-0 items-center gap-1 text-xs font-bold text-amber-600">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden />
                {p.ratingAvg.toLocaleString("fa-IR", { maximumFractionDigits: 1 })}
                <span className="font-normal text-muted-foreground">({toFa(p.ratingCount)})</span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

// ---------------------------------------------------------------- recent leads table (admin)
function RecentLeadsTable({ rows }: { rows: AnalyticsRow[] }) {
  return (
    <section className="flex h-full flex-col rounded-2xl border bg-card shadow-soft">
      <div className="flex items-center justify-between border-b p-5 pb-3">
        <h3 className="text-sm font-bold text-foreground">آخرین درخواست‌های ثبت‌شده</h3>
        <Link
          href="/admin/leads"
          className="inline-flex items-center gap-1 text-xs font-bold text-primary transition-colors hover:text-primary/80"
        >
          مدیریت همه
          <ArrowLeft className="h-3 w-3" aria-hidden />
        </Link>
      </div>
      {rows.length === 0 ? (
        <div className="p-5">
          <EmptyBlock text="هنوز درخواستی در سامانه ثبت نشده است." />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50 hover:bg-muted/50">
                <TableHead>کد پیگیری</TableHead>
                <TableHead>متقاضی</TableHead>
                <TableHead>متخصص</TableHead>
                <TableHead>دسته × شهر</TableHead>
                <TableHead>وضعیت</TableHead>
                <TableHead>تاریخ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((l) => (
                <TableRow key={l.trackingCode}>
                  <TableCell>
                    <span className="font-mono text-xs font-bold text-primary" dir="ltr">{toFa(l.trackingCode)}</span>
                  </TableCell>
                  <TableCell className="font-medium">{l.name}</TableCell>
                  <TableCell>
                    <Link href={`/pros/${l.proSlug}`} className="text-xs font-medium hover:text-primary">{l.proTitle}</Link>
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                    {l.categoryName} × {l.cityName}
                  </TableCell>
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

// ---------------------------------------------------------------- main overview
const QUICK_ACTIONS = [
  { href: "/admin/leads", label: "مدیریت لیدها", icon: ClipboardList },
  { href: "/admin/pros", label: "تأیید متخصصان", icon: HardHat },
  { href: "/admin/reviews", label: "تأیید نظرات", icon: Star },
  { href: "/admin/cities", label: "شهرهای فعال", icon: MapPin },
];

export function AdminAnalyticsSkeleton() {
  return <DashboardSkeleton tabs={4} kpis={5} />;
}

export default function AdminAnalyticsOverview() {
  const stats = useFetch<AdminStats>("/api/admin?resource=stats");
  const analytics = useFetch<AdminAnalytics>("/api/admin?resource=analytics");

  const loading = stats.loading || analytics.loading;
  const rows = analytics.data?.rows ?? [];

  const monthly = useMemo(() => buildMonthly(rows), [rows]);
  const dist = useMemo<StatusDistItem[]>(() => statusDist(rows), [rows]);
  const weekTrend = useMemo(
    () => trendOf(rows.map((r) => ({ at: new Date(r.createdAt) }))),
    [rows]
  );
  // Daily trend: today vs yesterday
  const todayTrend = useMemo(() => {
    const DAY = 86_400_000;
    const midnight = new Date();
    midnight.setHours(0, 0, 0, 0);
    const today0 = midnight.getTime();
    const yesterday0 = today0 - DAY;
    let today = 0;
    let yesterday = 0;
    for (const r of rows) {
      const t = new Date(r.createdAt).getTime();
      if (t >= today0) today += 1;
      else if (t >= yesterday0) yesterday += 1;
    }
    if (yesterday === 0) return { pct: null, dir: today > 0 ? "up" : "flat" } as Trend;
    const pct = Math.round(((today - yesterday) / yesterday) * 100);
    return { pct, dir: pct > 0 ? "up" : pct < 0 ? "down" : "flat" } as Trend;
  }, [rows]);
  const cityData = useMemo(() => groupCount(rows, "cityName", 6), [rows]);
  const catData = useMemo(() => groupCount(rows, "categoryName", 8), [rows]);
  const conv = useMemo(
    () => (rows.length ? Math.round((rows.filter((r) => r.status === "won").length / rows.length) * 100) : 0),
    [rows]
  );

  const events = useMemo<ActivityEvent[]>(() => {
    const ev: ActivityEvent[] = [];
    for (const l of rows.slice(0, 12)) {
      ev.push({
        id: `l-${l.trackingCode}`,
        kind: "lead",
        title: `درخواست جدید برای «${l.proTitle}»`,
        sub: `${l.categoryName} · ${l.cityName} · ${STATUS_LABELS[l.status]}`,
        at: l.createdAt,
      });
    }
    for (const r of analytics.data?.recentReviews ?? []) {
      ev.push({
        id: `r-${r.id}`,
        kind: "review",
        title: `نظر ${r.userName ?? "کاربر"} برای «${r.proTitle}»`,
        sub: `امتیاز ${toFa(r.rating)} از ۵ · ${r.isApproved ? "منتشرشده" : "در انتظار تأیید"}`,
        at: r.createdAt,
      });
    }
    for (const p of analytics.data?.recentPros ?? []) {
      ev.push({
        id: `p-${p.id}`,
        kind: "user",
        title: `ثبت‌نام متخصص «${p.title}»`,
        sub: `${p.categoryName} · ${p.cityName} · ${p.verified ? "تأییدشده" : "در انتظار تأیید"}`,
        at: p.createdAt,
      });
    }
    return mergeActivity(ev, 10);
  }, [rows, analytics.data]);

  if (loading) return <AdminAnalyticsSkeleton />;
  if (stats.error || analytics.error) {
    return <EmptyState title="خطا در دریافت داده‌های داشبورد" description="لطفاً صفحه را دوباره بارگذاری کنید." />;
  }
  const s = stats.data;
  if (!s) return <EmptyState title="داده‌ای یافت نشد" />;

  return (
    <div className="space-y-6" aria-label="داشبورد تحلیلی مدیریت">
      {/* header */}
      <div>
        <p className="text-xs font-medium text-muted-foreground">مرکز فرماندهی همیارساختمان · {faDate(new Date())}</p>
        <h2 className="mt-1 text-xl font-extrabold text-foreground">داشبورد تحلیلی پلتفرم</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          وضعیت لحظه‌ای لیدها، متخصصان، کمیسیون‌ها و تقاضای بازار در یک نگاه
        </p>
      </div>

      {/* quick actions */}
      <div className="flex flex-wrap gap-2" aria-label="دسترسی سریع">
        {QUICK_ACTIONS.map((a) => (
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
        <KpiCard
          title="لید امروز"
          value={toFa(s.todayLeads)}
          icon={<ClipboardList className="h-4 w-4" aria-hidden />}
          trend={todayTrend}
          hint="مقایسه با دیروز"
        />
        <KpiCard
          title="لیدهای ۳۰ روز اخیر"
          value={toFa(s.weekLeads)}
          icon={<Zap className="h-4 w-4" aria-hidden />}
          trend={weekTrend}
          hint="مقایسه با ۳۰ روز قبل"
        />
        <KpiCard
          title="متخصصان تأییدشده"
          value={`${toFa(s.verifiedPros)} / ${toFa(s.totalPros)}`}
          icon={<HardHat className="h-4 w-4" aria-hidden />}
          trend={null}
          hint={`${toFa(s.pendingPros)} متخصص در انتظار تأیید`}
        />
        <KpiCard
          title="کمیسیون معوق"
          value={compactMoney(s.pendingCommission)}
          icon={<Coins className="h-4 w-4" aria-hidden />}
          trend={null}
          hint={`${toFa(s.pendingCommissionCount)} سفارش موفق تسویه‌نشده`}
        />
        <KpiCard
          title="نظرات در انتظار تأیید"
          value={toFa(s.pendingReviews)}
          icon={<Star className="h-4 w-4" aria-hidden />}
          trend={null}
          hint={`${toFa(s.activeCities)} شهر فعال`}
        />
      </div>

      {/* charts row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <LeadsTrendChart points={monthly} title="روند لیدها در ۶ ماه اخیر" />
        </div>
        <div className="lg:col-span-2">
          <StatusDonut dist={dist} total={rows.length} conv={conv} title="توزیع وضعیت لیدها" />
        </div>
      </div>

      {/* ERP demand row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <DemandBars title="تقاضا در شهرها" icon={<MapPin className="h-4 w-4" aria-hidden />} data={cityData} color={C_LEADS} />
        </div>
        <div className="lg:col-span-3">
          <DemandBars title="پرتقاضاترین دسته‌های ساختمان" icon={<Layers className="h-4 w-4" aria-hidden />} data={catData} color={C_CONTACTED} />
        </div>
      </div>

      {/* funnel + leaderboard */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <ConversionFunnel rows={rows} />
        </div>
        <div className="lg:col-span-3">
          <TopProsBoard pros={analytics.data?.topPros ?? []} />
        </div>
      </div>

      {/* table + activity feed */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="order-2 lg:order-1">
          <RecentLeadsTable rows={rows.slice(0, 6)} />
        </div>
        <div className="order-1 lg:order-2">
          <ActivityFeedCard events={events} emptyText="فعالیتی در پلتفرم ثبت نشده است." />
        </div>
      </div>

      {/* ops reminder */}
      <div className="flex items-start gap-2 rounded-xl border bg-card p-4 text-sm leading-7 text-muted-foreground">
        <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-600" aria-hidden />
        <p>
          <strong className="text-foreground">گردش کار لید:</strong> جدید ← تماس گرفته شد ← موفق/ناموفق ← تسویه کمیسیون
          (تیک «کمیسیون پرداخت شد» در جدول لیدها). نرخ تبدیل فعلی پلتفرم: {toFa(conv)}٪
        </p>
      </div>
    </div>
  );
}
