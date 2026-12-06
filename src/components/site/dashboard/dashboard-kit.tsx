"use client";

// ---------------------------------------------------------------------------
// «dashboard-kit» — shared building blocks for the three همیارساختمان panels
// (متخصص / مدیریت / کارفرما).
//
// Patterns integrated from the top-starred open-source dashboard research on
// GitHub (Civora-Dashboard construction management · ERPNext ·
// next-shadcn-dashboard-starter), adapted to the Hamyar RTL design tokens:
//   - KPI cards with 30d-vs-previous-30d trend chips computed from real data
//   - Jalali 6-month area chart with custom RTL tooltip
//   - Status donut with center total + conversion progress bar
//   - Generic activity feed + dashboard skeleton loaders
// ---------------------------------------------------------------------------

import {
  Activity,
  ClipboardList,
  Inbox,
  MessageSquare,
  FolderOpen,
  TrendingDown,
  TrendingUp,
  UserRound,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import type { LucideIcon } from "lucide-react";
import { toFa, faNum, money, faDateTime } from "@/lib/format";
import { STATUS_LABELS, LEAD_STATUSES } from "@/lib/constants";
import { CHARTS } from "@/design/tokens";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Link from "@/lib/router";

// ---------------------------------------------------------------- palette (Hamyar design tokens)
// Single source of truth: src/design/tokens.ts CHARTS — never raw hex here.
export const C_LEADS = CHARTS.series.leads; // chart-1 — primary teal
export const C_WON = CHARTS.series.won; // chart-3 — success green
export const C_CONTACTED = CHARTS.series.contacted; // chart-2 / accent amber
export const C_LOST = CHARTS.series.lost; // destructive red

export const DONUT_COLORS: Record<string, string> = {
  new: C_LEADS,
  contacted: C_CONTACTED,
  won: C_WON,
  lost: C_LOST,
};

// ---------------------------------------------------------------- types
export type Trend = { pct: number | null; dir: "up" | "down" | "flat" };
export type MonthPoint = { key: string; label: string; leads: number; won: number; commission: number };
export type StatusDistItem = { key: string; name: string; value: number; color: string };

/** Minimal lead shape accepted by the aggregation helpers. */
export type AggLead = { createdAt: string; status: string; commissionAmount: number };

// ---------------------------------------------------------------- Jalali month bucketing
const TZ = "Asia/Tehran";
// Numeric persian-calendar parts of a date (y/m) — used to bucket leads into
// true Jalali months so the chart matches the rest of the Jalali UI.
const persianPartsFmt = new Intl.DateTimeFormat("en-US-u-ca-persian", {
  year: "numeric",
  month: "numeric",
  timeZone: TZ,
});
const persianMonthFmt = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  month: "long",
  timeZone: "UTC",
});

function persianYM(d: Date): { y: number; m: number } {
  const parts = persianPartsFmt.formatToParts(d);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return { y: get("year"), m: get("month") };
}

/** Jalali month name for (persianYear, month 1..12) via a stable mid-month
 * approximation: Farvardin 1 falls around Mar 21 of (year + 621). */
function persianMonthLabel(y: number, m: number): string {
  const approx = new Date(Date.UTC(y + 621, 2, 21) + ((m - 1) * 30.5 + 15) * 86_400_000);
  return persianMonthFmt.format(approx);
}

export function buildMonthly(leads: AggLead[], months = 6): MonthPoint[] {
  const nowYm = persianYM(new Date());
  const list: MonthPoint[] = [];
  for (let i = months - 1; i >= 0; i--) {
    let m = nowYm.m - i;
    let y = nowYm.y;
    while (m < 1) {
      m += 12;
      y -= 1;
    }
    list.push({ key: `${y}-${m}`, label: persianMonthLabel(y, m), leads: 0, won: 0, commission: 0 });
  }
  const byKey = new Map(list.map((p) => [p.key, p]));
  for (const l of leads) {
    const { y, m } = persianYM(new Date(l.createdAt));
    const p = byKey.get(`${y}-${m}`);
    if (!p) continue;
    p.leads += 1;
    if (l.status === "won") {
      p.won += 1;
      p.commission += l.commissionAmount;
    }
  }
  return list;
}

/** Percentage change of the last 30 days vs the previous 30 days. */
export function trendOf(values: { at: Date; amount?: number }[]): Trend {
  const DAY = 86_400_000;
  const now = Date.now();
  const cut = now - 30 * DAY;
  const prevCut = now - 60 * DAY;
  let cur = 0;
  let prev = 0;
  for (const v of values) {
    const t = v.at.getTime();
    if (t >= cut) cur += v.amount ?? 1;
    else if (t >= prevCut) prev += v.amount ?? 1;
  }
  if (prev === 0) return { pct: null, dir: cur > 0 ? "up" : "flat" };
  const pct = Math.round(((cur - prev) / prev) * 100);
  return { pct, dir: pct > 0 ? "up" : pct < 0 ? "down" : "flat" };
}

/** Status distribution over leads, filtered to non-zero values. */
export function statusDist(leads: { status: string }[]): StatusDistItem[] {
  return LEAD_STATUSES.map((s) => ({
    key: s,
    name: STATUS_LABELS[s],
    value: leads.filter((l) => l.status === s).length,
    color: DONUT_COLORS[s],
  })).filter((d) => d.value > 0);
}

/** Compact toman amounts: «۴٫۲ میلیون تومان» / «۱ میلیارد تومان» / «۸۵۰٬۰۰۰ تومان». */
export function compactMoney(n: number): string {
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toLocaleString("fa-IR", { maximumFractionDigits: 1 })} میلیارد تومان`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toLocaleString("fa-IR", { maximumFractionDigits: 1 })} میلیون تومان`;
  return `${faNum(n)} تومان`;
}

export { money };

// ---------------------------------------------------------------- shared building blocks
export function TrendChip({ trend }: { trend: Trend | null }) {
  if (!trend || trend.pct === null) return null;
  const Icon = trend.dir === "up" ? TrendingUp : trend.dir === "down" ? TrendingDown : null;
  if (!Icon) return null;
  const cls = trend.dir === "up" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700";
  const label = `${trend.dir === "up" ? "+" : "-"}${toFa(Math.abs(trend.pct))}٪`;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${cls}`}>
      <Icon className="h-3 w-3" aria-hidden />
      {label}
    </span>
  );
}

// Phase 7: KpiCard composed on ui/card (visual-preserving: gap-0 py-4 px-4
// overrides neutralize the Card defaults; rounded-2xl + shadow-soft passthrough).
export function KpiCard({
  title, value, icon, trend, hint,
}: { title: string; value: string; icon: React.ReactNode; trend: Trend | null; hint?: string }) {
  return (
    <Card className="gap-0 rounded-2xl py-4 shadow-soft">
      <CardContent className="px-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-muted-foreground">{title}</span>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">{icon}</span>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <p className="text-xl font-extrabold text-foreground">{value}</p>
          <TrendChip trend={trend} />
        </div>
        {hint && <p className="mt-1 text-[11px] text-muted-foreground">{hint}</p>}
      </CardContent>
    </Card>
  );
}

export function ChartCard({
  title, icon, children, footer,
}: { title: string; icon: React.ReactNode; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <section className="flex h-full flex-col rounded-2xl border bg-card p-5 shadow-soft">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-foreground">{title}</h3>
        <span className="text-primary">{icon}</span>
      </div>
      {children}
      {footer}
    </section>
  );
}

export function EmptyBlock({ text, icon }: { text: string; icon?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-xl bg-muted/40 px-4 py-10 text-center">
      {icon ?? <Inbox className="h-8 w-8 text-muted-foreground/60" aria-hidden />}
      <p className="text-sm text-muted-foreground">{text}</p>
    </div>
  );
}

// ---------------------------------------------------------------- charts (Civora patterns, Hamyar palette)
function TrendTooltip({
  active, payload, label,
}: { active?: boolean; payload?: Array<{ payload?: MonthPoint }>; label?: string }) {
  if (!active || !payload?.length || !payload[0]?.payload) return null;
  const p = payload[0].payload;
  return (
    <div dir="rtl" className="rounded-xl border bg-popover px-3 py-2 text-xs shadow-lg">
      <p className="font-bold text-foreground">{label}</p>
      <p className="mt-1.5 flex items-center gap-1.5 text-muted-foreground">
        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: C_LEADS }} aria-hidden />
        درخواست‌ها: <span className="font-bold text-foreground">{toFa(p.leads)}</span>
      </p>
      <p className="mt-1 flex items-center gap-1.5 text-muted-foreground">
        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: C_WON }} aria-hidden />
        سفارش موفق: <span className="font-bold text-foreground">{toFa(p.won)}</span>
      </p>
      <p className="mt-1.5 border-t pt-1.5 text-muted-foreground">کمیسیون این ماه: <span className="font-bold text-foreground">{money(p.commission)}</span></p>
    </div>
  );
}

function DonutTooltip({
  active, payload,
}: { active?: boolean; payload?: Array<{ payload?: { name: string; value: number; color: string } }> }) {
  if (!active || !payload?.length || !payload[0]?.payload) return null;
  const d = payload[0].payload;
  return (
    <div dir="rtl" className="rounded-xl border bg-popover px-3 py-2 text-xs shadow-lg">
      <p className="flex items-center gap-1.5 font-bold text-foreground">
        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: d.color }} aria-hidden />
        {d.name}
      </p>
      <p className="mt-1 text-muted-foreground">{toFa(d.value)} درخواست</p>
    </div>
  );
}

export function LeadsTrendChart({
  points, title = "روند درخواست‌ها در ۶ ماه اخیر", icon,
}: { points: MonthPoint[]; title?: string; icon?: React.ReactNode }) {
  const hasAny = points.some((p) => p.leads > 0);
  return (
    <ChartCard
      title={title}
      icon={icon ?? <Activity className="h-4 w-4" aria-hidden />}
      footer={
        hasAny ? (
          <div className="mt-2 flex items-center justify-center gap-5 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: C_LEADS }} aria-hidden />
              درخواست‌ها
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: C_WON }} aria-hidden />
              سفارش موفق
            </span>
          </div>
        ) : undefined
      }
    >
      {hasAny ? (
        <div className="h-64 w-full sm:h-72" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={points} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="hsLeadsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={C_LEADS} stopOpacity={0.28} />
                  <stop offset="95%" stopColor={C_LEADS} stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="hsWonGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={C_WON} stopOpacity={0.22} />
                  <stop offset="95%" stopColor={C_WON} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={CHARTS.neutral.grid} vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: CHARTS.neutral.axisLabel }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11, fill: CHARTS.neutral.axisLabel }} tickLine={false} axisLine={false} allowDecimals={false} width={30} />
              <Tooltip content={<TrendTooltip />} cursor={{ stroke: CHARTS.neutral.cursor, strokeDasharray: "4 4" }} />
              <Area type="monotone" dataKey="leads" stroke={C_LEADS} strokeWidth={2.5} fill="url(#hsLeadsGrad)" dot={false} activeDot={{ r: 4, stroke: C_LEADS, strokeWidth: 2, fill: "#fff" }} />
              <Area type="monotone" dataKey="won" stroke={C_WON} strokeWidth={2} fill="url(#hsWonGrad)" dot={false} activeDot={{ r: 4, stroke: C_WON, strokeWidth: 2, fill: "#fff" }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <EmptyBlock text="هنوز درخواستی ثبت نشده است؛ با تکمیل پروفایل و نمونه‌کار، اولین درخواست‌ها را دریافت کنید." />
      )}
    </ChartCard>
  );
}

export function StatusDonut({
  dist, total, conv, title = "وضعیت درخواست‌ها", icon,
}: { dist: StatusDistItem[]; total: number; conv: number; title?: string; icon?: React.ReactNode }) {
  return (
    <ChartCard title={title} icon={icon ?? <ClipboardList className="h-4 w-4" aria-hidden />}>
      {total === 0 ? (
        <EmptyBlock text="پس از دریافت اولین درخواست، توزیع وضعیت‌ها اینجا نمایش داده می‌شود." />
      ) : (
        <>
          <div className="relative h-56 w-full" role="img" aria-label={`توزیع وضعیت ${toFa(total)} درخواست دریافتی`}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={dist}
                  cx="50%"
                  cy="45%"
                  innerRadius="58%"
                  outerRadius="82%"
                  paddingAngle={3}
                  dataKey="value"
                  nameKey="name"
                  stroke="none"
                >
                  {dist.map((d) => (
                    <Cell key={d.key} fill={d.color} />
                  ))}
                </Pie>
                <Tooltip content={<DonutTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center" style={{ paddingBottom: "12%" }}>
              <div className="text-center">
                <div className="text-2xl font-extrabold text-foreground">{toFa(total)}</div>
                <div className="text-xs text-muted-foreground">درخواست</div>
              </div>
            </div>
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
            {dist.map((d) => (
              <span key={d.key} className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: d.color }} aria-hidden />
                {d.name} ({toFa(d.value)})
              </span>
            ))}
          </div>
          <div className="mt-3 border-t pt-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">نرخ تبدیل به سفارش موفق</span>
              <span className="font-bold text-emerald-700">{toFa(conv)}٪</span>
            </div>
            <Progress value={conv} className="mt-2 h-1.5" aria-label={`نرخ تبدیل ${toFa(conv)} درصد`} />
          </div>
        </>
      )}
    </ChartCard>
  );
}

// ---------------------------------------------------------------- activity feed
export type ActivityEvent = { id: string; kind: "lead" | "review" | "portfolio" | "user"; title: string; sub: string; at: string };

export const KIND_STYLES: Record<ActivityEvent["kind"], { icon: React.ReactNode; cls: string }> = {
  lead: { icon: <Inbox className="h-4 w-4" aria-hidden />, cls: "bg-secondary text-primary" },
  review: { icon: <MessageSquare className="h-4 w-4" aria-hidden />, cls: "bg-amber-50 text-amber-700" },
  portfolio: { icon: <FolderOpen className="h-4 w-4" aria-hidden />, cls: "bg-emerald-50 text-emerald-700" },
  user: { icon: <UserRound className="h-4 w-4" aria-hidden />, cls: "bg-violet-50 text-violet-700" },
};

export function mergeActivity(events: ActivityEvent[], limit = 8): ActivityEvent[] {
  return [...events]
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
    .slice(0, limit);
}

export function ActivityFeedCard({ events, emptyText = "فعالیتی ثبت نشده است." }: { events: ActivityEvent[]; emptyText?: string }) {
  return (
    <section className="flex h-full flex-col rounded-2xl border bg-card shadow-soft">
      <div className="flex items-center justify-between border-b p-5 pb-3">
        <h3 className="text-sm font-bold text-foreground">فعالیت‌های اخیر</h3>
        <Activity className="h-4 w-4 text-primary" aria-hidden />
      </div>
      {events.length === 0 ? (
        <div className="p-5">
          <EmptyBlock text={emptyText} />
        </div>
      ) : (
        <ul className="max-h-80 divide-y overflow-y-auto" aria-label="فعالیت‌های اخیر">
          {events.map((e) => (
            <li key={e.id} className="flex items-start gap-3 px-5 py-3">
              <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${KIND_STYLES[e.kind].cls}`}>
                {KIND_STYLES[e.kind].icon}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium leading-6 text-foreground">{e.title}</p>
                <p className="text-xs text-muted-foreground">{e.sub}</p>
              </div>
              <time className="shrink-0 text-[11px] text-muted-foreground">{faDateTime(e.at)}</time>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

// ---------------------------------------------------------------- quick actions
// Phase 7: single Button-asChild implementation replaces the three identical
// hand-rolled anchor tiles (user/pro/admin overview) — per the primitives
// contract (no parallel implementations; CTA anchors ride ui/button per the
// Phase 6 Button-asChild rules). Visual-preserving overrides keep the original
// tile paddings/rounding; the contract focus ring comes for free.
export function QuickActions({
  items, label,
}: { items: { href: string; label: string; icon: LucideIcon }[]; label: string }) {
  return (
    <div className="flex flex-wrap gap-2" aria-label={label}>
      {items.map((a) => (
        <Button
          key={a.href}
          asChild
          variant="outline"
          className="h-auto rounded-xl border-border bg-card px-3.5 py-2 has-[>svg]:px-3.5 gap-1.5 text-sm font-medium text-foreground shadow-none hover:border-primary hover:bg-card hover:text-primary dark:border-border dark:bg-card dark:hover:bg-card"
        >
          <Link href={a.href}>
            <a.icon className="size-4" aria-hidden />
            {a.label}
          </Link>
        </Button>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- skeleton
export function DashboardSkeleton({
  tabs = 4, kpis = 5,
}: { tabs?: number; kpis?: number }) {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="در حال بارگذاری داشبورد">
      <div className="space-y-2">
        <Skeleton className="h-4 w-56" />
        <Skeleton className="h-7 w-72" />
      </div>
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: tabs }).map((_, i) => (
          <Skeleton key={i} className="h-9 w-36 rounded-xl" />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        {Array.from({ length: kpis }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-2xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <Skeleton className="h-80 rounded-2xl lg:col-span-3" />
        <Skeleton className="h-80 rounded-2xl lg:col-span-2" />
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Skeleton className="h-72 rounded-2xl" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    </div>
  );
}

export { Link as KitLink };
