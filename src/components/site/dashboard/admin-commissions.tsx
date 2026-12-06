"use client";

// ---------------------------------------------------------------------------
// «مرکز تسویه کمیسیون» — admin commission tracking view (queue item 1 of the
// open-source harvest protocol: Admin panel UX).
//
// Behavioral patterns adapted — no source code copied:
//   - mkdirs (Apache-2.0): admin review workflow (list → filter → act → audit)
//   - Civora-Dashboard (unlicensed): ERP settlement dashboard layout used as a
//     visual/behavioral reference only (KPI row + monthly chart + ledger)
// Original implementation on Hamyar design tokens with shadcn/ui + recharts.
//
// Data: GET /api/admin?resource=commissions (aggregates + latest won leads).
// Settlement writes reuse the audited POST /api/admin action «set-lead».
// ---------------------------------------------------------------------------

import { useMemo, useState } from "react";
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
  CheckCircle2,
  CircleDashed,
  Coins,
  Search,
  TrendingUp,
  Wallet,
} from "lucide-react";
import Link from "@/lib/router";
import { api } from "@/lib/api";
import { toFa, money, faDate } from "@/lib/format";
import { CHARTS } from "@/design/tokens";
import { useFetch } from "@/components/site/use-fetch";
import { EmptyState } from "@/components/site/shared";
import {
  buildMonthly,
  compactMoney,
  KpiCard,
  ChartCard,
  EmptyBlock,
  DashboardSkeleton,
  C_CONTACTED,
} from "./dashboard-kit";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";

// ---------------------------------------------------------------- types
type CommissionItem = {
  id: string;
  trackingCode: string;
  proTitle: string;
  proSlug: string;
  categoryName: string;
  cityName: string;
  amount: number;
  paid: boolean;
  createdAt: string;
};

type CommissionsData = {
  paidSum: number;
  paidCount: number;
  pendingSum: number;
  pendingCount: number;
  wonCount: number;
  items: CommissionItem[];
};

// ---------------------------------------------------------------- tooltip (RTL)
function CommissionTooltip({
  active, payload, label,
}: { active?: boolean; payload?: Array<{ payload?: { commission: number } }>; label?: string }) {
  if (!active || !payload?.length || !payload[0]?.payload) return null;
  const v = payload[0].payload.commission;
  return (
    <div dir="rtl" className="rounded-xl border bg-popover px-3 py-2 text-xs shadow-lg">
      <p className="font-bold text-foreground">{label}</p>
      <p className="mt-1 text-muted-foreground">
        کمیسیون ماه: <span className="font-bold text-foreground">{money(v)}</span>
      </p>
    </div>
  );
}

// ---------------------------------------------------------------- main
const SETTLE_FILTERS = [
  { key: "all", label: "همه سفارش‌های موفق" },
  { key: "unpaid", label: "در انتظار تسویه" },
  { key: "paid", label: "تسویه‌شده" },
] as const;

type SettleFilter = (typeof SETTLE_FILTERS)[number]["key"];

export default function CommissionsAdmin() {
  const { data, loading, error, reload } = useFetch<CommissionsData>(
    "/api/admin?resource=commissions"
  );
  const [filter, setFilter] = useState<SettleFilter>("all");
  const [q, setQ] = useState("");
  const [applied, setApplied] = useState("");
  const [confirmItem, setConfirmItem] = useState<CommissionItem | null>(null);

  // Monthly commission buckets (Jalali) via the shared dashboard-kit helper.
  // Note: rows are capped at the latest 200 won leads by the API — plenty for
  // the seed-scale dataset and current per-lead volume.
  const monthly = useMemo(() => {
    if (!data) return [];
    const aggLeads = data.items.map((i) => ({
      createdAt: i.createdAt,
      status: "won",
      commissionAmount: i.amount,
    }));
    return buildMonthly(aggLeads).map((p) => ({ label: p.label, commission: p.commission }));
  }, [data]);

  const rows = useMemo(() => {
    const list = data?.items ?? [];
    const term = applied.trim();
    return list.filter((i) => {
      if (filter === "paid" && !i.paid) return false;
      if (filter === "unpaid" && i.paid) return false;
      if (!term) return true;
      return (
        i.trackingCode.includes(term) ||
        i.proTitle.includes(term) ||
        i.categoryName.includes(term) ||
        i.cityName.includes(term)
      );
    });
  }, [data, filter, applied]);

  const settleRate = useMemo(() => {
    if (!data || data.wonCount === 0) return 0;
    return Math.round((data.paidCount / data.wonCount) * 100);
  }, [data]);

  const settle = async (item: CommissionItem, paid: boolean) => {
    try {
      await api.post("/api/admin", { action: "set-lead", id: item.id, commissionPaid: paid });
      toast.success(paid ? "کمیسیون تسویه‌شده علامت خورد" : "تسویه لغو شد");
      window.dispatchEvent(new Event("hs-admin-mutate"));
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "خطا");
    }
  };

  if (loading) return <DashboardSkeleton tabs={3} kpis={4} />;
  if (error || !data) {
    return <EmptyState title="خطا در دریافت اطلاعات کمیسیون" description="لطفاً صفحه را دوباره بارگذاری کنید." />;
  }

  const chipCounts: Record<SettleFilter, number> = {
    all: data.wonCount,
    unpaid: data.pendingCount,
    paid: data.paidCount,
  };

  return (
    <div className="space-y-5" aria-label="مرکز تسویه کمیسیون">
      {/* header */}
      <div>
        <h2 className="text-xl font-extrabold text-foreground">مرکز تسویه کمیسیون</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          دفتر تسویه درآمد پلتفرم بر پایه سفارش‌های موفق — هر تسویه در گزارش اقدامات ثبت می‌شود.
        </p>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <KpiCard
          title="کمیسیون تسویه‌شده"
          value={compactMoney(data.paidSum)}
          icon={<CheckCircle2 className="h-4 w-4" aria-hidden />}
          trend={null}
          hint={`${toFa(data.paidCount)} سفارش موفق`}
        />
        <KpiCard
          title="کمیسیون معوق"
          value={compactMoney(data.pendingSum)}
          icon={<CircleDashed className="h-4 w-4" aria-hidden />}
          trend={null}
          hint={`${toFa(data.pendingCount)} سفارش در انتظار تسویه`}
        />
        <KpiCard
          title="سفارش موفق کل"
          value={toFa(data.wonCount)}
          icon={<TrendingUp className="h-4 w-4" aria-hidden />}
          trend={null}
          hint="لیدهای با وضعیت «موفق»"
        />
        <KpiCard
          title="نرخ تسویه"
          value={`${toFa(settleRate)}٪`}
          icon={<Wallet className="h-4 w-4" aria-hidden />}
          trend={null}
          hint="سهم تسویه‌شده از کل سفارش‌ها"
        />
      </div>

      {/* monthly chart */}
      <ChartCard
        title="روند کمیسیون در ۶ ماه اخیر (تقویم جلالی)"
        icon={<Coins className="h-4 w-4" aria-hidden />}
        footer={
          monthly.some((m) => m.commission > 0) ? (
            <div className="mt-2 flex items-center justify-center gap-5 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: C_CONTACTED }} aria-hidden />
                کمیسیون ماهانه
              </span>
            </div>
          ) : undefined
        }
      >
        {monthly.some((m) => m.commission > 0) ? (
          <div className="h-56 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthly} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={CHARTS.neutral.grid} vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: CHARTS.neutral.axisLabel }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11, fill: CHARTS.neutral.axisLabel }} tickLine={false} axisLine={false} width={34} />
                <Tooltip content={<CommissionTooltip />} cursor={{ fill: "rgba(245, 158, 11, 0.08)" }} />
                <Bar dataKey="commission" fill={C_CONTACTED} radius={[6, 6, 0, 0]} barSize={26} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <EmptyBlock text="پس از ثبت نخستین سفارش موفق، روند کمیسیون ماهانه اینجا نمایش داده می‌شود." />
        )}
      </ChartCard>

      {/* settlement ledger */}
      <section className="rounded-2xl border bg-card shadow-soft" aria-label="دفتر تسویه کمیسیون">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="فیلتر وضعیت تسویه">
            {SETTLE_FILTERS.map((f) => (
              <Button
                key={f.key}
                type="button"
                onClick={() => setFilter(f.key)}
                variant={filter === f.key ? "default" : "outline"}
                className={
                  filter === f.key
                    ? "h-auto rounded-full border border-primary px-3 py-1.5 gap-1.5 text-xs font-medium shadow-none hover:bg-primary"
                    : "h-auto rounded-full border border-border bg-card px-3 py-1.5 gap-1.5 text-xs font-medium text-muted-foreground shadow-none hover:border-primary hover:bg-card hover:text-primary dark:border-border dark:bg-card dark:hover:bg-card"
                }
              >
                {f.label}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    filter === f.key ? "bg-primary-foreground/20" : "bg-muted"
                  }`}
                >
                  {toFa(chipCounts[f.key])}
                </span>
              </Button>
            ))}
          </div>
          <div className="flex flex-1 gap-2 sm:max-w-xs">
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && setApplied(q)}
              placeholder="جستجو: کد پیگیری، متخصص، دسته..."
              aria-label="جستجو در دفتر تسویه"
            />
            <Button variant="outline" size="icon" onClick={() => setApplied(q)} aria-label="جستجو">
              <Search className="h-4 w-4" aria-hidden />
            </Button>
          </div>
        </div>

        {data.wonCount === 0 ? (
          <div className="p-6">
            <EmptyBlock text="هنوز سفارش موفقی ثبت نشده است؛ پس از موفق شدن لیدها، کمیسیون‌ها اینجا لیست می‌شوند." />
          </div>
        ) : rows.length === 0 ? (
          <div className="p-6">
            <EmptyBlock text="موردی با این فیلترها یافت نشد." />
          </div>
        ) : (
          <div className="max-h-[28rem] overflow-y-auto" aria-label="فهرست کمیسیون‌های سفارش‌های موفق">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50 hover:bg-muted/50">
                  <TableHead>کد پیگیری</TableHead>
                  <TableHead>متخصص</TableHead>
                  <TableHead>دسته × شهر</TableHead>
                  <TableHead>مبلغ کمیسیون</TableHead>
                  <TableHead>تاریخ موفقیت</TableHead>
                  <TableHead className="text-center">تسویه</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((i) => (
                  <TableRow key={i.id}>
                    <TableCell className="font-mono text-xs font-bold text-primary" dir="ltr">
                      {toFa(i.trackingCode)}
                    </TableCell>
                    <TableCell>
                      <Link href={`/pros/${i.proSlug}`} className="text-sm font-bold hover:text-primary">
                        {i.proTitle}
                      </Link>
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                      {i.categoryName} × {i.cityName}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-sm font-bold">{money(i.amount)}</TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-muted-foreground">{faDate(i.createdAt)}</TableCell>
                    <TableCell className="text-center">
                      <Switch
                        checked={i.paid}
                        onCheckedChange={(v) => {
                          if (v) setConfirmItem(i);
                          else settle(i, false);
                        }}
                        aria-label={`تیک تسویه کمیسیون سفارش ${toFa(i.trackingCode)}`}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </section>

      {/* settlement confirmation */}
      <AlertDialog open={!!confirmItem} onOpenChange={(o) => !o && setConfirmItem(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>تأیید تسویه کمیسیون</AlertDialogTitle>
            <AlertDialogDescription>
              کمیسیون {confirmItem ? money(confirmItem.amount) : ""} برای سفارش موفق {" "}
              {confirmItem ? toFa(confirmItem.trackingCode) : ""} ({confirmItem?.proTitle}) به‌صورت
              دستی تسویه‌شده علامت می‌خورد. این اقدام در گزارش اقدامات ادمین ثبت می‌شود.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>انصراف</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (confirmItem) settle(confirmItem, true);
                setConfirmItem(null);
              }}
            >
              تأیید تسویه
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
