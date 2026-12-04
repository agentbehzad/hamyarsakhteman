"use client";

// ---------------------------------------------------------------------------
// «نمای کلی پنل کارفرما» — Customer dashboard overview for همیارساختمان.
//
// Integrated from the top-starred open-source dashboard research on GitHub
// (Civora-Dashboard construction management + ERPNext-style lifecycle KPIs),
// adapted to the Hamyar RTL design tokens and the shared dashboard-kit:
//   - KPI cards with 30d trend chips
//   - Jalali 6-month request trend area chart
//   - Request-status donut with conversion bar
//   - Recent-requests table with per-request lifecycle stepper
//   - Activity feed of requests + submitted reviews
// ---------------------------------------------------------------------------

import { useMemo } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  FilePlus2,
  HardHat,
  Newspaper,
  PhoneCall,
  Star,
} from "lucide-react";
import Link from "@/lib/router";
import { toFa, faDate } from "@/lib/format";
import { STATUS_LABELS, STATUS_COLORS } from "@/lib/constants";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  buildMonthly, trendOf, statusDist,
  KpiCard, LeadsTrendChart, StatusDonut,
  ActivityFeedCard, mergeActivity, DashboardSkeleton, EmptyBlock,
  type ActivityEvent, type StatusDistItem,
} from "./dashboard-kit";
import type { LeadData } from "@/lib/types";

// ---------------------------------------------------------------- types
type UserReview = {
  id: string; rating: number; comment: string; isApproved: boolean;
  createdAt: string; proTitle: string; proSlug: string; verifiedPurchase: boolean;
};

export type UserPanelLike = {
  leads: (LeadData & { verifiedPurchaseHint?: boolean })[];
  reviews: UserReview[];
};

// ---------------------------------------------------------------- lifecycle stepper (new → contacted → outcome)
const STEPS = [STATUS_LABELS.new, STATUS_LABELS.contacted, "نتیجه"];
const STEP_INDEX: Record<string, number> = { new: 0, contacted: 1, won: 2, lost: 2 };

function LifecycleDots({ status }: { status: string }) {
  const idx = STEP_INDEX[status] ?? 0;
  const stepColor = status === "lost" ? "bg-red-500" : status === "won" ? "bg-emerald-600" : "bg-primary";
  return (
    <span className="inline-flex items-center gap-1" aria-label={`مرحله: ${STATUS_LABELS[status] ?? status}`}>
      {STEPS.map((label, i) => (
        <span
          key={label}
          className={`h-1.5 w-5 rounded-full ${i <= idx ? (i === 2 && status === "lost" ? "bg-red-500" : i === 2 && status === "won" ? "bg-emerald-600" : stepColor) : "bg-muted"}`}
          aria-hidden
        />
      ))}
    </span>
  );
}

// ---------------------------------------------------------------- recent requests table
function RecentRequestsTable({ leads }: { leads: LeadData[] }) {
  return (
    <section className="flex h-full flex-col rounded-2xl border bg-card shadow-soft">
      <div className="flex items-center justify-between border-b p-5 pb-3">
        <h3 className="text-sm font-bold text-foreground">آخرین درخواست‌های شما</h3>
        <Link
          href="/dashboard/leads"
          className="inline-flex items-center gap-1 text-xs font-bold text-primary transition-colors hover:text-primary/80"
        >
          مدیریت همه
          <ArrowLeft className="h-3 w-3" aria-hidden />
        </Link>
      </div>
      {leads.length === 0 ? (
        <div className="p-5">
          <EmptyBlock text="هنوز درخواستی ثبت نکرده‌اید؛ از صفحه متخصص‌ها «درخواست تماس» بزنید تا کد پیگیری بگیرید." />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50 hover:bg-muted/50">
                <TableHead>کد پیگیری</TableHead>
                <TableHead>متخصص</TableHead>
                <TableHead>وضعیت</TableHead>
                <TableHead>مرحله</TableHead>
                <TableHead>تاریخ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {leads.map((l) => (
                <TableRow key={l.id}>
                  <TableCell>
                    <span className="font-mono text-xs font-bold text-primary" dir="ltr">{toFa(l.trackingCode)}</span>
                  </TableCell>
                  <TableCell>
                    <Link href={`/pros/${l.proSlug}`} className="text-sm font-medium hover:text-primary">{l.proTitle}</Link>
                    <p className="text-[11px] text-muted-foreground">{l.proCategoryName} · {l.proCityName}</p>
                  </TableCell>
                  <TableCell>
                    <span className={`whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium ${STATUS_COLORS[l.status]}`}>
                      {STATUS_LABELS[l.status]}
                    </span>
                  </TableCell>
                  <TableCell><LifecycleDots status={l.status} /></TableCell>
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

// ---------------------------------------------------------------- skeleton
export function UserDashboardSkeleton() {
  return <DashboardSkeleton tabs={4} kpis={4} />;
}

// ---------------------------------------------------------------- main overview
const QUICK_ACTIONS = [
  { href: "/request", label: "ثبت درخواست جدید", icon: FilePlus2 },
  { href: "/pros", label: "جست‌وجوی متخصص", icon: HardHat },
  { href: "/blog", label: "مقاله‌های راهنما", icon: Newspaper },
];

export default function UserDashboardOverview({ leads, reviews }: UserPanelLike) {
  const monthly = useMemo(() => buildMonthly(leads), [leads]);

  const tracking = useMemo(() => leads.filter((l) => l.status === "new" || l.status === "contacted").length, [leads]);
  const won = useMemo(() => leads.filter((l) => l.status === "won").length, [leads]);
  const conv = useMemo(() => (leads.length ? Math.round((won / leads.length) * 100) : 0), [leads, won]);

  const leadTrend = useMemo(() => trendOf(leads.map((l) => ({ at: new Date(l.createdAt) }))), [leads]);

  const dist = useMemo<StatusDistItem[]>(() => statusDist(leads), [leads]);

  const events = useMemo<ActivityEvent[]>(() => {
    const ev: ActivityEvent[] = [];
    for (const l of leads) {
      ev.push({
        id: `l-${l.id}`,
        kind: "lead",
        title: `درخواست «${l.proTitle}» ثبت شد`,
        sub: `${STATUS_LABELS[l.status]} · کد پیگیری ${toFa(l.trackingCode)}`,
        at: l.createdAt,
      });
    }
    for (const r of reviews) {
      ev.push({
        id: `r-${r.id}`,
        kind: "review",
        title: `نظر شما برای «${r.proTitle}»`,
        sub: `امتیاز ${toFa(r.rating)} از ۵ · ${r.isApproved ? "منتشرشده" : "در انتظار تأیید ادمین"}`,
        at: r.createdAt,
      });
    }
    return mergeActivity(ev, 8);
  }, [leads, reviews]);

  return (
    <div className="space-y-6" aria-label="نمای کلی پنل">
      {/* header */}
      <div>
        <p className="text-xs font-medium text-muted-foreground">پنل کارفرما · {faDate(new Date())}</p>
        <h2 className="mt-1 text-xl font-extrabold text-foreground">نمای کلی درخواست‌های شما</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          وضعیت درخواست‌ها، متخصصانی که در حال کار با آن‌ها هستید و نظرات ثبت‌شده در یک نگاه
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
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <KpiCard
          title="کل درخواست‌ها"
          value={toFa(leads.length)}
          icon={<ClipboardList className="h-4 w-4" aria-hidden />}
          trend={leadTrend}
          hint="مجموع ثبت‌شده در پلتفرم"
        />
        <KpiCard
          title="در حال پیگیری"
          value={toFa(tracking)}
          icon={<PhoneCall className="h-4 w-4" aria-hidden />}
          trend={null}
          hint="در انتظار تماس یا در حال مذاکره"
        />
        <KpiCard
          title="سفارش موفق"
          value={toFa(won)}
          icon={<CheckCircle2 className="h-4 w-4" aria-hidden />}
          trend={null}
          hint={`نرخ موفقیت شما: ${toFa(conv)}٪`}
        />
        <KpiCard
          title="نظرات ثبت‌شده"
          value={toFa(reviews.length)}
          icon={<Star className="h-4 w-4" aria-hidden />}
          trend={null}
          hint="تجربه‌های ثبت‌شده شما"
        />
      </div>

      {/* charts row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <LeadsTrendChart points={monthly} title="روند درخواست‌های شما در ۶ ماه اخیر" />
        </div>
        <div className="lg:col-span-2">
          <StatusDonut dist={dist} total={leads.length} conv={conv} title="وضعیت درخواست‌های شما" />
        </div>
      </div>

      {/* table + activity feed */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="order-2 lg:order-1">
          <RecentRequestsTable leads={leads.slice(0, 6)} />
        </div>
        <div className="order-1 lg:order-2">
          <ActivityFeedCard events={events} emptyText="فعالیتی ثبت نشده است." />
        </div>
      </div>
    </div>
  );
}
