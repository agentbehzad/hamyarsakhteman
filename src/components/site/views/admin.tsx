"use client";

// ---------------------------------------------------------------------------
// Admin panel — queue item ① cherry-pick notes (audit table approved):
//   - Civora-Dashboard (MIT): sticky command-center sidebar + quick-action
//     entry points → adapted as sticky lg sidebar with moderation badges
//   - Mkdirs (Apache-2.0): submit→moderate review queue → adapted as the
//     single-glance «نیازمند اقدام شما» action inbox on the dashboard
//   - BusinessDirectory (MIT): quick-review row actions (public-page preview,
//     approve button, verification notes) → adapted into ProsAdmin table
// No new dependencies; existing shadcn/ui + TanStack-era table primitives only.
// ---------------------------------------------------------------------------

import { useEffect, useState } from "react";
import {
  LayoutDashboard, ClipboardList, HardHat, Star, Shapes, MapPin, FileText,
  Settings, ScrollText, Search, Phone, Coins, CheckCircle2, XCircle, Pencil, Plus, Trash2, LogOut, Eye,
  Bell, ChevronLeft, PackageSearch, Ban,
} from "lucide-react";
import Link from "@/lib/router";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { useFetch } from "@/components/site/use-fetch";
import { Spinner, EmptyState } from "@/components/site/shared";
import { toFa, money, faNum } from "@/lib/format";
import { formatJalali } from "@/lib/jalali";
import { STATUS_LABELS, STATUS_COLORS, TYPE_LABELS, LEAD_STATUSES } from "@/lib/constants";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import AdminAnalyticsOverview, { type AdminStats } from "@/components/site/dashboard/admin-analytics";
import CommissionsAdmin from "@/components/site/dashboard/admin-commissions";

const NAV = [
  { key: "", label: "داشبورد", icon: LayoutDashboard, href: "/admin" },
  { key: "leads", label: "لیدها", icon: ClipboardList, href: "/admin/leads" },
  { key: "commissions", label: "کمیسیون‌ها", icon: Coins, href: "/admin/commissions" },
  { key: "material-inquiries", label: "استعلام‌های مصالح", icon: PackageSearch, href: "/admin/material-inquiries" },
  { key: "pros", label: "متخصصان", icon: HardHat, href: "/admin/pros" },
  { key: "reviews", label: "نظرات", icon: Star, href: "/admin/reviews" },
  { key: "categories", label: "دسته‌ها", icon: Shapes, href: "/admin/categories" },
  { key: "cities", label: "شهرها", icon: MapPin, href: "/admin/cities" },
  { key: "posts", label: "مقالات", icon: FileText, href: "/admin/posts" },
  { key: "settings", label: "تنظیمات", icon: Settings, href: "/admin/settings" },
  { key: "audit", label: "گزارش اقدامات", icon: ScrollText, href: "/admin/audit" },
];

type PanelStats = AdminStats & { statusCounts?: Record<string, number> };

// ---------------------------------------------------------------- action queue
// Moderation inbox, adapted from the Mkdirs (Apache-2.0) submit→review queue
// for a single-admin operation: one glance shows everything that needs action
// today, each row deep-links to the matching admin section.
function ActionQueue({ stats }: { stats: PanelStats }) {
  const tasks = [
    {
      href: "/admin/leads", icon: ClipboardList,
      label: "لید جدید بدون پیگیری",
      count: stats.statusCounts?.new ?? 0,
      hint: "با متقاضی تماس بگیرید و گردش وضعیت را به‌روزرسانی کنید",
    },
    {
      href: "/admin/pros", icon: HardHat,
      label: "متخصص در انتظار تأیید",
      count: stats.pendingPros,
      hint: "صفحه عمومی و اطلاعات تماس را بررسی و تأیید کنید",
    },
    {
      href: "/admin/reviews", icon: Star,
      label: "نظر در انتظار تأیید",
      count: stats.pendingReviews,
      hint: "پس از بررسی، نظر را منتشر یا رد کنید",
    },
    {
      href: "/admin/commissions", icon: Coins,
      label: "سفارش موفق با کمیسیون تسویه‌نشده",
      count: stats.pendingCommissionCount,
      hint: stats.pendingCommission > 0 ? `معوق: ${money(stats.pendingCommission)}` : undefined,
    },
    {
      href: "/admin/material-inquiries", icon: PackageSearch,
      label: "استعلام خرید مصالح جدید",
      count: stats.newMaterialInquiries,
      hint: "با خریدار تماس بگیرید و قیمت نهایی و حمل را اعلام کنید",
    },
  ];
  const total = tasks.reduce((a, t) => a + t.count, 0);

  if (total === 0) {
    return (
      <section className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-5" aria-label="کارهای نیازمند اقدام">
        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" aria-hidden />
        <div>
          <p className="font-bold text-emerald-800">همه‌ی کارها بررسی شده است</p>
          <p className="mt-0.5 text-sm leading-6 text-emerald-700/80">
            لید جدید، تأیید متخصص، نظر و تسویه کمیسیونی برای اقدام وجود ندارد.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-amber-200 bg-card shadow-soft" aria-label="کارهای نیازمند اقدام">
      <div className="flex items-center justify-between border-b border-amber-200/60 p-5 pb-3">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-amber-600" aria-hidden />
          <h2 className="font-bold text-foreground">نیازمند اقدام شما</h2>
        </div>
        <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-extrabold text-amber-800">
          {toFa(total)} مورد
        </span>
      </div>
      <ul className="divide-y">
        {tasks.filter((t) => t.count > 0).map((t) => (
          <li key={t.href}>
            <Link href={t.href} className="group flex items-center gap-3 p-4 transition-colors hover:bg-muted/50">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600" aria-hidden>
                <t.icon className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold text-foreground">
                  {toFa(t.count)} {t.label}
                </span>
                {t.hint && <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">{t.hint}</span>}
              </span>
              <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-extrabold text-amber-800" aria-hidden>
                {toFa(t.count)}
              </span>
              <ChevronLeft className="h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

type AdminLead = {
  id: string; trackingCode: string; name: string; phone: string; description: string;
  budgetRange: string | null; status: string; commissionAmount: number; commissionPaid: boolean;
  proResponseNote: string | null; createdAt: string; proTitle: string; proSlug: string;
  proPhone: string | null; proCategoryName: string; proCityName: string;
  userName: string | null; userEmail: string | null;
};

export default function AdminPanel({ sub }: { sub: string }) {
  const { profile, logout } = useAuth();

  // Moderation badge counters (Civora-style command center). Any mutation in
  // a section dispatches "hs-admin-mutate", so nav badges + action queue stay
  // fresh without leaving the current view.
  const stats = useFetch<PanelStats>("/api/admin?resource=stats");
  useEffect(() => {
    const onMutate = () => stats.reload();
    window.addEventListener("hs-admin-mutate", onMutate);
    return () => window.removeEventListener("hs-admin-mutate", onMutate);
  }, [stats.reload]);

  const badgeFor = (key: string): number => {
    const s = stats.data;
    if (!s) return 0;
    switch (key) {
      case "leads": return s.statusCounts?.new ?? 0;
      case "pros": return s.pendingPros;
      case "reviews": return s.pendingReviews;
      case "commissions": return s.pendingCommissionCount;
      case "material-inquiries": return s.newMaterialInquiries;
      default: return 0;
    }
  };

  if (!profile || profile.role !== "admin") {
    return <EmptyState title="دسترسی ادمین لازم است" description="با حساب ادمین وارد شوید." />;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">پنل مدیریت همیارساختمان</h1>
          <p className="mt-1 text-sm text-muted-foreground" dir="ltr">{profile.email}</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => { logout(); toast.success("خارج شدید"); }}>
          <LogOut className="h-4 w-4" aria-hidden />
          خروج
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        {/* Sidebar — sticky on desktop (Civora command-center pattern) */}
        <nav
          className="flex gap-2 overflow-x-auto lg:sticky lg:top-24 lg:max-h-[calc(100vh-8rem)] lg:flex-col lg:self-start lg:overflow-y-auto"
          aria-label="بخش‌های ادمین"
        >
          {NAV.map((n) => {
            const badge = badgeFor(n.key);
            return (
              <Link
                key={n.key}
                href={n.href}
                className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] ${
                  sub === n.key ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground border"
                }`}
              >
                <n.icon className="h-4 w-4" aria-hidden />
                {n.label}
                {badge > 0 && (
                  <span
                    className={`ms-auto rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                      sub === n.key ? "bg-amber-400 text-amber-950" : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {toFa(badge)}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Content */}
        <div className="min-w-0">
          {sub === "" && (
            <div className="space-y-6">
              {stats.data && <ActionQueue stats={stats.data} />}
              <AdminAnalyticsOverview />
            </div>
          )}
          {sub === "leads" && <LeadsAdmin />}
          {sub === "commissions" && <CommissionsAdmin />}
          {sub === "material-inquiries" && <MaterialInquiriesAdmin />}
          {sub === "pros" && <ProsAdmin />}
          {sub === "reviews" && <ReviewsAdmin />}
          {sub === "categories" && <CategoriesAdmin />}
          {sub === "cities" && <CitiesAdmin />}
          {sub === "posts" && <PostsAdmin />}
          {sub === "settings" && <SettingsAdmin />}
          {sub === "audit" && <AuditAdmin />}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- analytics overview
// (integrated construction analytics command center — see
//  src/components/site/dashboard/admin-analytics.tsx)

// ---------------------------------------------------------------- leads
function LeadsAdmin() {
  const [status, setStatus] = useState("all");
  const [paid, setPaid] = useState("all");
  const [q, setQ] = useState("");
  const [applied, setApplied] = useState("");
  const [page, setPage] = useState(1);
  const [confirmLead, setConfirmLead] = useState<AdminLead | null>(null);
  const [detail, setDetail] = useState<AdminLead | null>(null);

  const url = `/api/admin?resource=leads&status=${status}&paid=${paid}&q=${encodeURIComponent(applied)}&page=${page}`;
  const { data, loading, reload } = useFetch<{ items: AdminLead[]; total: number; page: number; pageSize: number }>(url);

  const setLead = async (body: Record<string, unknown>) => {
    try {
      await api.post("/api/admin", { action: "set-lead", ...body });
      toast.success("به‌روزرسانی شد");
      window.dispatchEvent(new Event("hs-admin-mutate"));
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "خطا");
    }
  };

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  // Quick status chips — counts come from the admin stats endpoint
  const stats = useFetch<{ statusCounts: Record<string, number> }>(`/api/admin?resource=stats`);
  const counts = stats.data?.statusCounts;
  const statusChips: { key: string; label: string; count: number | null }[] = [
    { key: "all", label: "همه", count: counts ? Object.values(counts).reduce((a, b) => a + b, 0) : null },
    { key: "new", label: STATUS_LABELS.new, count: counts?.new ?? null },
    { key: "contacted", label: STATUS_LABELS.contacted, count: counts?.contacted ?? null },
    { key: "won", label: STATUS_LABELS.won, count: counts?.won ?? null },
    { key: "lost", label: STATUS_LABELS.lost, count: counts?.lost ?? null },
  ];
  const setLeadStatusInDialog = async (id: string, next: string) => {
    await setLead({ id, status: next });
    setDetail((d) => (d && d.id === id ? { ...d, status: next } : d));
  };

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="فیلتر سریع وضعیت لیدها">
        {statusChips.map((c) => (
          <Button
            key={c.key}
            type="button"
            onClick={() => { setStatus(c.key); setPage(1); }}
            variant={status === c.key ? "default" : "outline"}
            className={
              status === c.key
                ? "h-auto rounded-full border border-primary px-3 py-1.5 gap-1.5 text-xs font-medium shadow-none hover:bg-primary"
                : "h-auto rounded-full border border-border bg-card px-3 py-1.5 gap-1.5 text-xs font-medium text-muted-foreground shadow-none hover:border-primary hover:bg-card hover:text-primary dark:border-border dark:bg-card dark:hover:bg-card"
            }
          >
            {c.label}
            {c.count !== null && (
              <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${status === c.key ? "bg-primary-foreground/20" : "bg-muted"}`}>
                {toFa(c.count)}
              </span>
            )}
          </Button>
        ))}
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border bg-card p-4">
        <Select value={status} onValueChange={(v) => { setStatus(v); setPage(1); }}>
          <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">همه وضعیت‌ها</SelectItem>
            <SelectItem value="new">جدید</SelectItem>
            <SelectItem value="contacted">تماس گرفته شد</SelectItem>
            <SelectItem value="won">موفق</SelectItem>
            <SelectItem value="lost">ناموفق</SelectItem>
          </SelectContent>
        </Select>
        <Select value={paid} onValueChange={(v) => { setPaid(v); setPage(1); }}>
          <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">همه کمیسیون‌ها</SelectItem>
            <SelectItem value="true">تسویه‌شده</SelectItem>
            <SelectItem value="false">تسویه‌نشده</SelectItem>
          </SelectContent>
        </Select>
        <div className="flex flex-1 gap-2">
          <Input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && setApplied(q)} placeholder="جستجو: نام، موبایل، کد پیگیری..." />
          <Button variant="outline" size="icon" onClick={() => { setApplied(q); setPage(1); }} aria-label="جستجو">
            <Search className="h-4 w-4" aria-hidden />
          </Button>
        </div>
      </div>

      {loading ? (
        <Spinner />
      ) : data && data.items.length > 0 ? (
        <>
          <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>کد</TableHead>
                  <TableHead>متقاضی</TableHead>
                  <TableHead>متخصص</TableHead>
                  <TableHead>وضعیت</TableHead>
                  <TableHead>کمیسیون</TableHead>
                  <TableHead>تاریخ</TableHead>
                  <TableHead className="text-center">تسویه</TableHead>
                  <TableHead className="text-center">جزئیات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.items.map((l) => (
                  <TableRow key={l.id}>
                    <TableCell className="font-mono font-bold" dir="ltr">{toFa(l.trackingCode)}</TableCell>
                    <TableCell>
                      <p className="font-medium">{l.name}</p>
                      <a href={`tel:${l.phone}`} className="text-xs text-primary" dir="ltr">{toFa(l.phone)}</a>
                      {l.userEmail && l.userEmail !== "(مهمان)" && (
                        <p className="text-[11px] text-muted-foreground" dir="ltr">{l.userEmail}</p>
                      )}
                    </TableCell>
                    <TableCell>
                      <p className="font-medium">{l.proTitle}</p>
                      <p className="text-xs text-muted-foreground">{l.proCategoryName} · {l.proCityName}</p>
                    </TableCell>
                    <TableCell>
                      <Select value={l.status} onValueChange={(v) => setLead({ id: l.id, status: v })}>
                        <SelectTrigger className={`h-8 w-32 text-xs ${STATUS_COLORS[l.status]}`}><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="new">جدید</SelectItem>
                          <SelectItem value="contacted">تماس گرفته شد</SelectItem>
                          <SelectItem value="won">موفق</SelectItem>
                          <SelectItem value="lost">ناموفق</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <p className="text-xs font-bold">{money(l.commissionAmount)}</p>
                      <p className="text-[11px] text-muted-foreground">{l.commissionPaid ? "تسویه‌شده" : "تسویه‌نشده"}</p>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{formatJalali(l.createdAt, "d MMMM yyyy")}</TableCell>
                    <TableCell className="text-center">
                      <Switch
                        checked={l.commissionPaid}
                        onCheckedChange={(v) => {
                          if (v) setConfirmLead(l);
                          else setLead({ id: l.id, commissionPaid: false });
                        }}
                        aria-label="تیک تسویه کمیسیون"
                      />
                    </TableCell>
                    <TableCell className="text-center">
                      <Button variant="outline" size="sm" onClick={() => setDetail(l)}>
                        <Eye className="h-3.5 w-3.5" aria-hidden />
                        جزئیات
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {totalPages > 1 && (
            <nav className="mt-4 flex items-center justify-center gap-3">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>قبلی</Button>
              <span className="text-sm text-muted-foreground">صفحه {toFa(page)} از {toFa(totalPages)}</span>
              <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>بعدی</Button>
            </nav>
          )}
        </>
      ) : (
        <EmptyState title="لیدی یافت نشد" description="فیلترها را تغییر دهید." />
      )}

      {/* Commission confirmation */}
      <AlertDialog open={!!confirmLead} onOpenChange={(o) => !o && setConfirmLead(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>تأیید تسویه کمیسیون</AlertDialogTitle>
            <AlertDialogDescription>
              کمیسیون {confirmLead ? money(confirmLead.commissionAmount) : ""} برای لید {confirmLead ? toFa(confirmLead.trackingCode) : ""} ({confirmLead?.proTitle}) را به‌صورت دستی تسویه‌شده علامت می‌زنید. این اقدام در گزارش اقدامات ثبت می‌شود.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>انصراف</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (confirmLead) setLead({ id: confirmLead.id, commissionPaid: true });
                setConfirmLead(null);
              }}
            >
              تأیید تسویه
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Lead detail + status workflow dialog (mkdirs-style review, adapted) */}
      <Dialog open={!!detail} onOpenChange={(o) => !o && setDetail(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex flex-wrap items-center gap-2">
              لید {detail && toFa(detail.trackingCode)}
              {detail && (
                <span className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${STATUS_COLORS[detail.status]}`}>
                  {STATUS_LABELS[detail.status]}
                </span>
              )}
            </DialogTitle>
            <DialogDescription className="sr-only">
              جزئیات کامل درخواست، گردش وضعیت و اطلاعات کمیسیون این لید
            </DialogDescription>
          </DialogHeader>
          {detail && (
            <div className="space-y-4">
              {/* status workflow stepper (new → contacted → won/lost) */}
              <div className="rounded-xl border bg-muted/30 p-3">
                <p className="mb-2 text-xs font-bold text-muted-foreground">گردش وضعیت لید</p>
                <ol className="flex flex-wrap items-center gap-1.5">
                  {LEAD_STATUSES.map((s, i) => (
                    <li key={s} className="flex items-center gap-1.5">
                      {i > 0 && <span className="h-px w-4 bg-border" aria-hidden />}
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                          detail.status === s ? STATUS_COLORS[s] : "border-border bg-card text-muted-foreground"
                        }`}
                      >
                        {STATUS_LABELS[s]}
                      </span>
                    </li>
                  ))}
                </ol>
                <div className="mt-3 flex flex-wrap gap-2">
                  {detail.status === "new" && (
                    <Button size="sm" variant="outline" onClick={() => setLeadStatusInDialog(detail.id, "contacted")}>
                      علامت «تماس گرفته شد»
                    </Button>
                  )}
                  {detail.status !== "won" && detail.status !== "lost" && (
                    <>
                      <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setLeadStatusInDialog(detail.id, "won")}>
                        <CheckCircle2 className="h-4 w-4" aria-hidden />
                        سفارش موفق
                      </Button>
                      <Button size="sm" variant="outline" className="text-destructive" onClick={() => setLeadStatusInDialog(detail.id, "lost")}>
                        <XCircle className="h-4 w-4" aria-hidden />
                        ناموفق
                      </Button>
                    </>
                  )}
                </div>
              </div>

              <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                <div className="rounded-xl border bg-card p-3">
                  <dt className="text-xs text-muted-foreground">متقاضی</dt>
                  <dd className="mt-1 font-bold">{detail.name}</dd>
                  <dd className="mt-0.5">
                    <a href={`tel:${detail.phone}`} className="text-xs text-primary" dir="ltr">{toFa(detail.phone)}</a>
                  </dd>
                  {detail.userEmail && detail.userEmail !== "(مهمان)" && (
                    <dd className="text-[11px] text-muted-foreground" dir="ltr">{detail.userEmail}</dd>
                  )}
                </div>
                <div className="rounded-xl border bg-card p-3">
                  <dt className="text-xs text-muted-foreground">متخصص</dt>
                  <dd className="mt-1 font-bold">{detail.proTitle}</dd>
                  <dd className="mt-0.5 text-xs text-muted-foreground">{detail.proCategoryName} · {detail.proCityName}</dd>
                  {detail.proPhone && (
                    <dd className="mt-0.5">
                      <a href={`tel:${detail.proPhone}`} className="text-xs text-primary" dir="ltr">{toFa(detail.proPhone)}</a>
                    </dd>
                  )}
                </div>
              </dl>

              <div className="rounded-xl border bg-card p-3">
                <p className="text-xs text-muted-foreground">توضیحات درخواست</p>
                <p className="mt-1 text-sm leading-7">{detail.description}</p>
                {detail.budgetRange && (
                  <p className="mt-2 text-xs text-muted-foreground">
                    بودجه: <span className="font-bold text-foreground">{detail.budgetRange}</span>
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between rounded-xl border bg-card p-3">
                <div>
                  <p className="text-xs text-muted-foreground">کمیسیون این سفارش</p>
                  <p className="mt-0.5 text-sm font-extrabold text-primary">{money(detail.commissionAmount)}</p>
                </div>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                    detail.commissionPaid
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-amber-200 bg-amber-50 text-amber-700"
                  }`}
                >
                  {detail.commissionPaid ? "تسویه‌شده" : "تسویه‌نشده"}
                </span>
              </div>

              <p className="text-xs leading-6 text-muted-foreground">
                تاریخ ثبت: {formatJalali(detail.createdAt, "d MMMM yyyy 'ساعت' HH:mm")} · تسویه کمیسیون از طریق تیک جدول لیدها یا نمای «کمیسیون‌ها» انجام می‌شود و در گزارش اقدامات ثبت می‌گردد.
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ---------------------------------------------------------------- material inquiries
type InquiryLine = { productId: string; title: string; qty: number; unit: string; price: number };

type AdminMaterialInquiry = {
  id: string; trackingCode: string; buyerName: string; phone: string; cityName: string;
  sellerTitle: string; sellerSlug: string; items: InquiryLine[]; note: string | null;
  totalAmount: number; status: string; commissionAmount: number; commissionPaid: boolean; createdAt: string;
};

const MI_STATUS_LABELS: Record<string, string> = {
  new: "جدید",
  contacted: "تماس گرفته شد",
  done: "انجام شد",
  canceled: "لغو شد",
};

// Phase 4 H3: aligned with the canonical STATUS_COLORS chips in
// src/lib/constants.ts (new=blue, contacted=amber) — the previous local map
// had new/contacted swapped relative to every other surface in the app.
const MI_STATUS_COLORS: Record<string, string> = {
  new: "bg-blue-50 text-blue-700 border-blue-200",
  contacted: "bg-amber-50 text-amber-700 border-amber-200",
  done: "bg-green-50 text-green-700 border-green-200",
  canceled: "bg-red-50 text-red-700 border-red-200",
};

function MaterialInquiriesAdmin() {
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState<AdminMaterialInquiry | null>(null);
  const [confirmPaid, setConfirmPaid] = useState<AdminMaterialInquiry | null>(null);

  const { data, loading, reload } = useFetch<{ items: AdminMaterialInquiry[]; total: number; page: number; pageSize: number }>(
    `/api/admin?resource=material-inquiries&filter=${filter}&page=${page}`
  );

  const setInquiry = async (body: Record<string, unknown>, msg = "به‌روزرسانی شد") => {
    try {
      await api.post("/api/admin", { action: "set-material-inquiry", ...body });
      toast.success(msg);
      window.dispatchEvent(new Event("hs-admin-mutate"));
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "خطا");
    }
  };

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <div>
      <div className="mb-4">
        <Select value={filter} onValueChange={(v) => { setFilter(v); setPage(1); }}>
          <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">همه استعلام‌ها</SelectItem>
            <SelectItem value="new">جدید</SelectItem>
            <SelectItem value="contacted">تماس گرفته شد</SelectItem>
            <SelectItem value="done">انجام شد</SelectItem>
            <SelectItem value="canceled">لغو شد</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <Spinner />
      ) : data && data.items.length > 0 ? (
        <>
          <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>کد پیگیری</TableHead>
                  <TableHead>خریدار</TableHead>
                  <TableHead>فروشنده</TableHead>
                  <TableHead>سبد</TableHead>
                  <TableHead>جمع</TableHead>
                  <TableHead>وضعیت</TableHead>
                  <TableHead className="text-center">کمیسیون</TableHead>
                  <TableHead className="text-center">جزئیات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.items.map((mi) => (
                  <TableRow key={mi.id}>
                    <TableCell className="font-mono font-bold" dir="ltr">{toFa(mi.trackingCode)}</TableCell>
                    <TableCell>
                      <p className="font-medium">{mi.buyerName}</p>
                      <a href={`tel:${mi.phone}`} className="text-xs text-primary" dir="ltr">{toFa(mi.phone)}</a>
                    </TableCell>
                    <TableCell>
                      <Link href={`/pros/${mi.sellerSlug}`} className="text-sm font-medium hover:text-primary">
                        {mi.sellerTitle}
                      </Link>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {toFa(mi.items.length)} قلم · {mi.items.map((l) => `${toFa(l.qty)} ${l.unit}`).join("، ")}
                    </TableCell>
                    <TableCell className="text-xs font-bold">{money(mi.totalAmount)}</TableCell>
                    <TableCell>
                      <Select value={mi.status} onValueChange={(v) => setInquiry({ id: mi.id, status: v }, `وضعیت: ${MI_STATUS_LABELS[v]}`)}>
                        <SelectTrigger className={`h-8 w-32 text-xs ${MI_STATUS_COLORS[mi.status]}`}><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {["new", "contacted", "done", "canceled"].map((s) => (
                            <SelectItem key={s} value={s}>{MI_STATUS_LABELS[s]}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex flex-col items-center gap-1">
                        <Switch
                          checked={mi.commissionPaid}
                          onCheckedChange={(v) => {
                            if (v) setConfirmPaid(mi);
                            else setInquiry({ id: mi.id, commissionPaid: false }, "تسویه لغو شد");
                          }}
                          aria-label="تیک تسویه کمیسیون استعلام"
                        />
                        <span className="text-[10px] font-bold text-muted-foreground">{money(mi.commissionAmount)}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <Button variant="outline" size="sm" onClick={() => setDetail(mi)}>
                        <Eye className="h-3.5 w-3.5" aria-hidden />
                        جزئیات
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {totalPages > 1 && (
            <nav className="mt-4 flex items-center justify-center gap-3">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>قبلی</Button>
              <span className="text-sm text-muted-foreground">صفحه {toFa(page)} از {toFa(totalPages)}</span>
              <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>بعدی</Button>
            </nav>
          )}
        </>
      ) : (
        <EmptyState title="استعلامی یافت نشد" description="پس از ثبت استعلام خرید در بازار مصالح، اینجا نمایش داده می‌شود." />
      )}

      {/* commission confirmation */}
      <AlertDialog open={!!confirmPaid} onOpenChange={(o) => !o && setConfirmPaid(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>تأیید تسویه کمیسیون استعلام</AlertDialogTitle>
            <AlertDialogDescription>
              کمیسیون {confirmPaid ? money(confirmPaid.commissionAmount) : ""} برای استعلام {confirmPaid ? toFa(confirmPaid.trackingCode) : ""} ({confirmPaid?.sellerTitle}) را به‌صورت دستی تسویه‌شده علامت می‌زنید. این اقدام در گزارش اقدامات ثبت می‌شود.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>انصراف</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (confirmPaid) setInquiry({ id: confirmPaid.id, commissionPaid: true }, "کمیسیون تسویه شد");
                setConfirmPaid(null);
              }}
            >
              تأیید تسویه
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* inquiry detail */}
      <Dialog open={!!detail} onOpenChange={(o) => !o && setDetail(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex flex-wrap items-center gap-2">
              استعلام {detail && toFa(detail.trackingCode)}
              {detail && (
                <span className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${MI_STATUS_COLORS[detail.status]}`}>
                  {MI_STATUS_LABELS[detail.status]}
                </span>
              )}
            </DialogTitle>
            <DialogDescription className="sr-only">
              اقلام استعلام خرید مصالح، خریدار و فروشنده
            </DialogDescription>
          </DialogHeader>
          {detail && (
            <div className="space-y-4">
              <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                <div className="rounded-xl border bg-card p-3">
                  <dt className="text-xs text-muted-foreground">خریدار</dt>
                  <dd className="mt-1 font-bold">{detail.buyerName}</dd>
                  <dd className="mt-0.5">
                    <a href={`tel:${detail.phone}`} className="text-xs text-primary" dir="ltr">{toFa(detail.phone)}</a>
                  </dd>
                  <dd className="text-[11px] text-muted-foreground">شهر تحویل: {detail.cityName}</dd>
                </div>
                <div className="rounded-xl border bg-card p-3">
                  <dt className="text-xs text-muted-foreground">فروشنده</dt>
                  <dd className="mt-1 font-bold">{detail.sellerTitle}</dd>
                  <dd className="mt-0.5 text-[11px] text-muted-foreground">تاریخ ثبت: {formatJalali(detail.createdAt, "d MMMM yyyy 'ساعت' HH:mm")}</dd>
                </div>
              </dl>
              <div className="rounded-xl border bg-card p-3">
                <p className="mb-2 text-xs font-bold text-muted-foreground">اقلام استعلام</p>
                <ul className="space-y-2">
                  {detail.items.map((l) => (
                    <li key={l.productId} className="flex items-center justify-between gap-3 border-b border-dashed pb-2 text-sm last:border-0 last:pb-0">
                      <span className="min-w-0 flex-1 truncate font-medium">{l.title}</span>
                      <span className="shrink-0 text-xs text-muted-foreground">{toFa(l.qty)} {l.unit} × {faNum(l.price)}</span>
                      <span className="w-28 shrink-0 text-end text-xs font-extrabold">{faNum(l.qty * l.price)}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 flex items-center justify-between text-sm font-extrabold">
                  <span>جمع کل</span>
                  <span className="text-primary">{money(detail.totalAmount)}</span>
                </p>
              </div>
              {detail.note && (
                <div className="rounded-xl border bg-card p-3">
                  <p className="text-xs text-muted-foreground">توضیحات خریدار</p>
                  <p className="mt-1 text-sm leading-7">{detail.note}</p>
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                {detail.status === "new" && (
                  <Button size="sm" variant="outline" onClick={() => { setInquiry({ id: detail.id, status: "contacted" }); setDetail((d) => (d && d.id === detail.id ? { ...d, status: "contacted" } : d)); }}>
                    علامت «تماس گرفته شد»
                  </Button>
                )}
                {detail.status !== "done" && detail.status !== "canceled" && (
                  <>
                    <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => { setInquiry({ id: detail.id, status: "done" }); setDetail((d) => (d && d.id === detail.id ? { ...d, status: "done" } : d)); }}>
                      <CheckCircle2 className="h-4 w-4" aria-hidden />
                      انجام شد
                    </Button>
                    <Button size="sm" variant="outline" className="text-destructive" onClick={() => { setInquiry({ id: detail.id, status: "canceled" }); setDetail((d) => (d && d.id === detail.id ? { ...d, status: "canceled" } : d)); }}>
                      <Ban className="h-4 w-4" aria-hidden />
                      لغو استعلام
                    </Button>
                  </>
                )}
              </div>
              <p className="text-xs leading-6 text-muted-foreground">
                مدل درآمدی: کمیسیون ثابت هر استعلام {money(detail.commissionAmount)} است و با تیک ستون «کمیسیون» تسویه می‌شود.
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ---------------------------------------------------------------- pros
// Quick-review row pattern adapted from BusinessDirectory (MIT):
// public-page preview link, explicit approve button for pending pros,
// registration date for staleness, and always-visible verification notes.
type AdminPro = {
  id: string; title: string; slug: string; type: string; verified: boolean; verificationNotes: string | null;
  isActive: boolean; ratingAvg: number; ratingCount: number; viewCount: number; phone: string | null;
  ownerEmail: string; ownerName: string | null; categoryName: string; cityName: string; createdAt: string; bio: string | null;
};

function ProsAdmin() {
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const [applied, setApplied] = useState("");
  const [notesFor, setNotesFor] = useState<AdminPro | null>(null);
  const [notes, setNotes] = useState("");

  const url = `/api/admin?resource=pros&filter=${filter}&q=${encodeURIComponent(applied)}`;
  const { data, loading, reload } = useFetch<{ items: AdminPro[]; total: number }>(url);

  const setPro = async (body: Record<string, unknown>, msg = "به‌روزرسانی شد") => {
    try {
      await api.post("/api/admin", { action: "set-pro", ...body });
      toast.success(msg);
      window.dispatchEvent(new Event("hs-admin-mutate"));
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "خطا");
    }
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border bg-card p-4">
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">همه</SelectItem>
            <SelectItem value="pending">در انتظار تأیید</SelectItem>
            <SelectItem value="verified">تأییدشده</SelectItem>
          </SelectContent>
        </Select>
        <div className="flex flex-1 gap-2">
          <Input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && setApplied(q)} placeholder="جستجو: نام کسب‌وکار، موبایل، ایمیل..." />
          <Button variant="outline" size="icon" onClick={() => setApplied(q)} aria-label="جستجو"><Search className="h-4 w-4" aria-hidden /></Button>
        </div>
      </div>

      {loading ? (
        <Spinner />
      ) : data && data.items.length > 0 ? (
        <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>کسب‌وکار</TableHead>
                <TableHead>مالک</TableHead>
                <TableHead>دسته / شهر</TableHead>
                <TableHead>امتیاز</TableHead>
                <TableHead>ثبت‌نام</TableHead>
                <TableHead className="text-center">تأیید</TableHead>
                <TableHead className="text-center">فعال</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.items.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>
                    <p className="font-bold">{p.title}</p>
                    <a
                      href={`/pros/${p.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline"
                      title="مشاهده صفحه عمومی متخصص"
                    >
                      <Eye className="h-3 w-3" aria-hidden />
                      مشاهده صفحه
                      <span className="sr-only">(در تب جدید باز می‌شود)</span>
                    </a>
                    <p className="mt-1 text-[11px] text-muted-foreground" dir="ltr">{p.slug}</p>
                    <p className="mt-1 text-xs" dir="ltr">
                      <a href={`tel:${p.phone}`} className="text-primary">{toFa(p.phone || "")}</a>
                    </p>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm font-medium">{p.ownerName || "—"}</p>
                    <p className="text-[11px] text-muted-foreground" dir="ltr">{p.ownerEmail}</p>
                  </TableCell>
                  <TableCell className="text-sm">
                    {p.categoryName}
                    <br />
                    <span className="text-xs text-muted-foreground">{p.cityName} · {TYPE_LABELS[p.type]}</span>
                  </TableCell>
                  <TableCell className="text-sm">
                    {toFa(p.ratingAvg.toFixed(1))} ({toFa(p.ratingCount)})
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-xs text-muted-foreground">{formatJalali(p.createdAt, "d MMMM yyyy")}</TableCell>
                  <TableCell className="text-center">
                    <div className="flex flex-col items-center gap-1.5">
                      <Switch checked={p.verified} onCheckedChange={(v) => setPro({ id: p.id, verified: v }, v ? "متخصص تأیید شد" : "تأیید لغو شد")} />
                      {!p.verified && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 border-emerald-200 bg-emerald-50 px-2 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100"
                          onClick={() => setPro({ id: p.id, verified: true }, "متخصص تأیید شد")}
                        >
                          <CheckCircle2 className="h-3 w-3" aria-hidden />
                          تأیید سریع
                        </Button>
                      )}
                      <Button
                        variant="link"
                        onClick={() => { setNotesFor(p); setNotes(p.verificationNotes || ""); }}
                        className="h-auto gap-1 p-0 text-[11px] font-normal underline-offset-0"
                      >
                        <Pencil className="size-3" aria-hidden /> {p.verificationNotes ? "ویرایش یادداشت" : "افزودن یادداشت"}
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <Switch checked={p.isActive} onCheckedChange={(v) => setPro({ id: p.id, isActive: v }, v ? "فعال شد" : "غیرفعال شد")} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <EmptyState title="متخصصی یافت نشد" />
      )}

      <Dialog open={!!notesFor} onOpenChange={(o) => !o && setNotesFor(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>یادداشت تأیید — {notesFor?.title}</DialogTitle>
          </DialogHeader>
          <Textarea rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="وضعیت مدارک، توضیح رد یا تأیید..." />
          <Button
            className="bg-primary hover:bg-primary/90"
            onClick={async () => {
              await setPro({ id: notesFor!.id, verificationNotes: notes });
              setNotesFor(null);
            }}
          >
            ذخیره یادداشت
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ---------------------------------------------------------------- reviews
type AdminReview = {
  id: string; rating: number; comment: string; isApproved: boolean; createdAt: string;
  proTitle: string; proSlug: string; userName: string; verifiedPurchase: boolean;
};

function ReviewsAdmin() {
  const [filter, setFilter] = useState("pending");
  const { data, loading, reload } = useFetch<{ items: AdminReview[]; total: number }>(
    `/api/admin?resource=reviews&filter=${filter}`
  );

  const setReview = async (id: string, isApproved: boolean) => {
    try {
      await api.post("/api/admin", { action: "set-review", id, isApproved });
      toast.success(isApproved ? "نظر تأیید و منتشر شد" : "نظر رد شد");
      window.dispatchEvent(new Event("hs-admin-mutate"));
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "خطا");
    }
  };

  return (
    <div>
      <div className="mb-4">
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="pending">در انتظار تأیید</SelectItem>
            <SelectItem value="approved">تأییدشده</SelectItem>
            <SelectItem value="all">همه</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {loading ? (
        <Spinner />
      ) : data && data.items.length > 0 ? (
        <div className="space-y-3">
          {data.items.map((r) => (
            <div key={r.id} className="rounded-xl border bg-card p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <Link href={`/pros/${r.proSlug}`} className="font-bold hover:text-primary">{r.proTitle}</Link>
                  <span className="ms-2 text-sm text-muted-foreground">— {r.userName}</span>
                  {r.verifiedPurchase && (
                    <span className="ms-2 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">خرید تأییدشده</span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className="flex gap-0.5" dir="ltr" aria-label={`امتیاز ${toFa(r.rating)}`}>
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className={`h-4 w-4 ${s <= r.rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/40"}`} />
                    ))}
                  </span>
                  <span className="text-xs text-muted-foreground">{formatJalali(r.createdAt, "d MMMM yyyy 'ساعت' HH:mm")}</span>
                </div>
              </div>
              <p className="mt-2 text-sm leading-7">{r.comment}</p>
              <div className="mt-3 flex gap-2">
                {!r.isApproved ? (
                  <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setReview(r.id, true)}>
                    <CheckCircle2 className="h-4 w-4" aria-hidden />
                    تأیید و انتشار
                  </Button>
                ) : (
                  <Button size="sm" variant="outline" className="text-destructive" onClick={() => setReview(r.id, false)}>
                    <XCircle className="h-4 w-4" aria-hidden />
                    لغو انتشار
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState title="نظری در این دسته نیست" />
      )}
    </div>
  );
}

// ---------------------------------------------------------------- categories
type AdminCategory = {
  id: string; slug: string; name: string; type: string; parentName: string | null;
  parentId: string | null; level: number; order: number;
  icon: string | null; description: string | null; commissionRate: number;
  isActive: boolean; prosCount: number; childrenCount: number;
};

const LEVEL_LABELS = ["", "بخش", "شاخه", "دسته", "گروه خدمت", "تخصص"];

function CategoriesAdmin() {
  const { data, loading, reload } = useFetch<{ items: AdminCategory[] }>("/api/admin?resource=categories");
  const [editing, setEditing] = useState<AdminCategory | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    name: "", slug: "", type: "service" as string, parentId: "", commissionRate: 0,
    isActive: true, description: "", icon: "",
  });
  const [deleting, setDeleting] = useState<AdminCategory | null>(null);

  const items = data?.items ?? [];
  const childrenOf = new Map<string, AdminCategory[]>();
  const roots: AdminCategory[] = [];
  const byId = new Map<string, AdminCategory>();
  for (const c of items) byId.set(c.id, c);
  for (const c of items) {
    if (c.parentId && byId.has(c.parentId)) {
      const arr = childrenOf.get(c.parentId) ?? [];
      arr.push(c);
      childrenOf.set(c.parentId, arr);
    } else roots.push(c);
  }
  for (const arr of childrenOf.values()) arr.sort((a, b) => a.order - b.order || a.name.localeCompare(b.name, "fa"));
  roots.sort((a, b) => (a.type === b.type ? a.order - b.order : a.type < b.type ? -1 : 1));

  const pathOf = (c: AdminCategory): string => {
    const parts: string[] = [c.name];
    let cur = c;
    while (cur.parentId && byId.has(cur.parentId)) {
      cur = byId.get(cur.parentId)!;
      parts.unshift(cur.name);
    }
    return parts.join(" ← ");
  };

  const openEdit = (c: AdminCategory) => {
    setEditing(c);
    setCreating(false);
    setForm({
      name: c.name, slug: c.slug, type: c.type, parentId: c.parentId ?? "",
      commissionRate: c.commissionRate, isActive: c.isActive,
      description: c.description || "", icon: c.icon || "",
    });
  };

  const openCreate = (parent?: AdminCategory) => {
    setEditing(null);
    setCreating(true);
    setForm({
      name: "", slug: "", type: parent?.type ?? "service",
      parentId: parent?.id ?? "", commissionRate: 0,
      isActive: true, description: "", icon: "",
    });
  };

  const save = async () => {
    try {
      await api.post("/api/admin", {
        action: "save-category",
        id: editing?.id,
        ...form,
        parentId: form.parentId || null,
        slug: form.slug,
        commissionRate: Number(form.commissionRate),
      });
      toast.success("دسته ذخیره شد");
      setEditing(null);
      setCreating(false);
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "خطا");
    }
  };

  const toggleActive = async (c: AdminCategory, v: boolean) => {
    try {
      await api.post("/api/admin", {
        action: "save-category", id: c.id, name: c.name, commissionRate: c.commissionRate,
        isActive: v, description: c.description, icon: c.icon,
      });
      toast.success(v ? "دسته فعال شد" : "دسته غیرفعال شد");
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "خطا");
    }
  };

  const doDelete = async () => {
    if (!deleting) return;
    try {
      await api.post("/api/admin", { action: "delete-category", id: deleting.id });
      toast.success("دسته حذف شد");
      setDeleting(null);
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "خطا");
    }
  };

  // parent candidates: same type as the edited/created node, excluding its own subtree
  const parentOptions = items.filter((c) => {
    if (c.type !== form.type) return false;
    if (editing && c.id === editing.id) return false;
    return true;
  });

  const renderRow = (c: AdminCategory, depth: number): React.ReactNode => (
    <TableRow key={c.id} className={c.isActive ? "" : "opacity-60"}>
      <TableCell>
        <div style={{ paddingInlineStart: depth * 18 }}>
          <p className="font-bold">
            {depth > 0 && <span className="text-muted-foreground">↳ </span>}
            {c.name}
            <span className="ms-2 rounded-full bg-secondary px-2 py-0.5 text-[10px] font-bold text-secondary-foreground">
              سطح {toFa(c.level)} — {LEVEL_LABELS[c.level]}
            </span>
          </p>
          <p className="text-[11px] text-muted-foreground" dir="ltr">{c.slug}</p>
        </div>
      </TableCell>
      <TableCell className="text-sm">{TYPE_LABELS[c.type]}</TableCell>
      <TableCell className="text-sm font-bold text-primary">
        {c.commissionRate > 0 ? money(c.commissionRate) : <span className="text-xs text-muted-foreground">ارثی</span>}
      </TableCell>
      <TableCell className="text-sm">{toFa(c.prosCount)}</TableCell>
      <TableCell className="text-sm">{toFa(c.childrenCount)}</TableCell>
      <TableCell className="text-center">
        <Switch checked={c.isActive} onCheckedChange={(v) => toggleActive(c, v)} aria-label="فعال/غیرفعال" />
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-1">
          <Button size="sm" variant="ghost" onClick={() => openCreate(c)} title="افزودن زیرمجموعه">
            <Plus className="h-4 w-4" aria-hidden />
          </Button>
          <Button size="sm" variant="ghost" onClick={() => openEdit(c)}>
            <Pencil className="h-4 w-4" aria-hidden />
            ویرایش
          </Button>
          {c.childrenCount === 0 && c.prosCount === 0 && (
            <Button size="sm" variant="ghost" className="text-destructive" onClick={() => setDeleting(c)} title="حذف">
              <Trash2 className="h-4 w-4" aria-hidden />
            </Button>
          )}
        </div>
      </TableCell>
    </TableRow>
  );

  const renderTree = (nodes: AdminCategory[], depth = 0): React.ReactNode[] =>
    nodes.flatMap((n) => [renderRow(n, depth), ...renderTree(childrenOf.get(n.id) ?? [], depth + 1)]);

  if (loading) return <Spinner />;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-bold">درخت دسته‌بندی — ۵ سطح ({toFa(items.length)} گره)</h2>
          <p className="text-xs text-muted-foreground">
            سطح ۱ بخش، ۲ شاخه، ۳ دسته، ۴ گروه خدمت و ۵ تخصص است. کمیسیونِ عمیق‌ترها از شاخه والد ارث می‌رسد.
          </p>
        </div>
        <Button size="sm" onClick={() => openCreate()}>
          <Plus className="h-4 w-4" aria-hidden /> بخش جدید (سطح ۱)
        </Button>
      </div>

      {(creating || editing) && (
        <div className="mb-4 grid grid-cols-1 gap-3 rounded-xl border bg-card p-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              دسته والد {editing?.parentId ? "" : <span className="text-xs text-muted-foreground">(خالی = بخش جدید سطح ۱)</span>}
            </label>
            <Select value={form.parentId || "root"} onValueChange={(v) => setForm({ ...form, parentId: v === "root" ? "" : v })}>
              <SelectTrigger><SelectValue placeholder="انتخاب والد" /></SelectTrigger>
              <SelectContent className="max-h-64">
                <SelectItem value="root">— بدون والد (بخش جدید) —</SelectItem>
                {parentOptions.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {`سطح ${toFa(c.level)} · ${pathOf(c)}`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">نام دسته</label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          {!editing && (
            <div>
              <label className="mb-1.5 block text-sm font-medium">اسلاگ (انگلیسی، اختیاری)</label>
              <Input dir="ltr" className="text-left" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="auto-generated" />
            </div>
          )}
          {form.parentId === "" && (
            <div>
              <label className="mb-1.5 block text-sm font-medium">نوع (فقط برای بخش سطح ۱)</label>
              <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="service">خدمات</SelectItem>
                  <SelectItem value="material">مصالح</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              کمیسیون (تومان) — <span className="text-xs text-muted-foreground">۰ = ارث از والد</span>
            </label>
            <Input type="number" dir="ltr" className="text-left" value={form.commissionRate} onChange={(e) => setForm({ ...form, commissionRate: Number(e.target.value) })} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">آیکون (نام lucide)</label>
            <Input dir="ltr" className="text-left" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} placeholder="Hammer" />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium">توضیح</label>
            <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="flex items-center gap-2">
            <Switch checked={form.isActive} onCheckedChange={(v) => setForm({ ...form, isActive: v })} id="cat-active" />
            <label htmlFor="cat-active" className="text-sm">فعال</label>
          </div>
          <div className="flex gap-2 sm:justify-end">
            <Button onClick={save} disabled={form.name.length < 2} className="bg-primary hover:bg-primary/90">ذخیره</Button>
            <Button variant="ghost" onClick={() => { setCreating(false); setEditing(null); }}>انصراف</Button>
          </div>
        </div>
      )}

      <div className="max-h-[70vh] overflow-y-auto rounded-xl border bg-card shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>گره درخت (۵ سطح)</TableHead>
              <TableHead>نوع</TableHead>
              <TableHead>کمیسیون</TableHead>
              <TableHead>متخصص</TableHead>
              <TableHead>زیرمجموعه</TableHead>
              <TableHead className="text-center">فعال</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {[...roots.filter((r) => r.type === "service"), ...roots.filter((r) => r.type === "material")].map((r) =>
              renderTree([r])
            )}
          </TableBody>
        </Table>
      </div>

      <AlertDialog open={!!deleting} onOpenChange={(v) => !v && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>حذف دسته «{deleting?.name}»؟</AlertDialogTitle>
            <AlertDialogDescription>
              این عمل بازگشت‌پذیر نیست. فقط گره‌های بدون زیرمجموعه و بدون متخصص قابل حذف‌اند.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>انصراف</AlertDialogCancel>
            <AlertDialogAction onClick={doDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              حذف
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ---------------------------------------------------------------- cities
type AdminCity = { id: string; slug: string; name: string; province: string; isActive: boolean; prosCount: number };

function CitiesAdmin() {
  const { data, loading, reload } = useFetch<{ items: AdminCity[] }>("/api/admin?resource=cities");
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: "", slug: "", province: "آذربایجان غربی" });

  const save = async () => {
    try {
      await api.post("/api/admin", { action: "save-city", ...form });
      toast.success("شهر ذخیره شد");
      setCreating(false);
      setForm({ name: "", slug: "", province: "آذربایجان غربی" });
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "خطا");
    }
  };

  if (loading) return <Spinner />;

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-bold">شهرها ({toFa(data?.items.length ?? 0)})</h2>
        <Button size="sm" onClick={() => setCreating(!creating)}>
          <Plus className="h-4 w-4" aria-hidden /> شهر جدید
        </Button>
      </div>

      {creating && (
        <div className="mb-4 grid grid-cols-1 gap-3 rounded-xl border bg-card p-5 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-sm font-medium">نام شهر</label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">اسلاگ (انگلیسی)</label>
            <Input dir="ltr" className="text-left" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="takab" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">استان</label>
            <Input value={form.province} onChange={(e) => setForm({ ...form, province: e.target.value })} />
          </div>
          <div className="sm:col-span-3 flex gap-2 sm:justify-end">
            <Button onClick={save} disabled={form.name.length < 2} className="bg-primary hover:bg-primary/90">ذخیره</Button>
            <Button variant="ghost" onClick={() => setCreating(false)}>انصراف</Button>
          </div>
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>شهر</TableHead>
              <TableHead>استان</TableHead>
              <TableHead>متخصصان</TableHead>
              <TableHead className="text-center">فعال</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data?.items.map((c) => (
              <TableRow key={c.id}>
                <TableCell>
                  <p className="font-bold">{c.name}</p>
                  <p className="text-[11px] text-muted-foreground" dir="ltr">{c.slug}</p>
                </TableCell>
                <TableCell className="text-sm">{c.province}</TableCell>
                <TableCell className="text-sm">{toFa(c.prosCount)}</TableCell>
                <TableCell className="text-center">
                  <Switch checked={c.isActive} onCheckedChange={async (v) => {
                    await api.post("/api/admin", { action: "save-city", id: c.id, name: c.name, province: c.province, isActive: v });
                    toast.success(v ? "شهر فعال شد" : "شهر غیرفعال شد");
                    reload();
                  }} aria-label="فعال/غیرفعال" />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- posts
type AdminPost = {
  id: string; slug: string; title: string; excerpt: string; category: string; keywords: string[];
  seoTitle: string | null; seoDescription: string | null; coverImage: string | null; content: string;
  published: boolean; publishedAt: string | null; createdAt: string;
};

function PostsAdmin() {
  const { data, loading, reload } = useFetch<{ items: AdminPost[] }>("/api/admin?resource=posts");
  const [editing, setEditing] = useState<AdminPost | null>(null);
  const [creating, setCreating] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<AdminPost | null>(null);
  const [form, setForm] = useState({
    title: "", slug: "", excerpt: "", content: "", category: "راهنما", keywords: "",
    seoTitle: "", seoDescription: "", coverImage: "", published: false,
  });

  const openEdit = (p: AdminPost) => {
    setEditing(p);
    setForm({
      title: p.title, slug: p.slug, excerpt: p.excerpt, content: p.content, category: p.category,
      keywords: p.keywords.join("، "), seoTitle: p.seoTitle || "", seoDescription: p.seoDescription || "",
      coverImage: p.coverImage || "", published: p.published,
    });
  };

  const save = async () => {
    try {
      await api.post("/api/admin", {
        action: "save-post",
        id: editing?.id,
        ...form,
        keywords: form.keywords.split(/[،,]/).map((k) => k.trim()).filter(Boolean),
      });
      toast.success("مقاله ذخیره شد");
      setEditing(null);
      setCreating(false);
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "خطا");
    }
  };

  const del = async () => {
    if (!confirmDelete) return;
    try {
      await api.post("/api/admin", { action: "delete-post", id: confirmDelete.id });
      toast.success("مقاله حذف شد");
      setConfirmDelete(null);
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "خطا");
    }
  };

  if (loading) return <Spinner />;

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-bold">مقالات ({toFa(data?.items.length ?? 0)})</h2>
        <Button size="sm" onClick={() => {
          setCreating(true); setEditing(null);
          setForm({ title: "", slug: "", excerpt: "", content: "", category: "راهنما", keywords: "", seoTitle: "", seoDescription: "", coverImage: "", published: false });
        }}>
          <Plus className="h-4 w-4" aria-hidden /> مقاله جدید
        </Button>
      </div>

      {(creating || editing) && (
        <div className="mb-4 max-h-[70vh] space-y-3 overflow-y-auto rounded-xl border bg-card p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium">عنوان <span className="text-destructive">*</span></label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">اسلاگ (انگلیسی)</label>
              <Input dir="ltr" className="text-left" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} disabled={!!editing} />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">خلاصه <span className="text-destructive">*</span></label>
            <Textarea rows={2} value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">متن (Markdown) <span className="text-destructive">*</span></label>
            <Textarea rows={12} dir="auto" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className="font-mono text-xs" />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium">دسته مقاله</label>
              <Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="راهنما" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">کلمات کلیدی (با «،» جدا کنید)</label>
              <Input value={form.keywords} onChange={(e) => setForm({ ...form, keywords: e.target.value })} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">عنوان SEO</label>
              <Input value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">توضیح SEO</label>
              <Input value={form.seoDescription} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium">تصویر کاور (آدرس)</label>
              <Input dir="ltr" className="text-left" value={form.coverImage} onChange={(e) => setForm({ ...form, coverImage: e.target.value })} placeholder="/images/hero.jpg" />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Switch checked={form.published} onCheckedChange={(v) => setForm({ ...form, published: v })} id="post-pub" />
              <label htmlFor="post-pub" className="text-sm font-medium">منتشر شود</label>
            </div>
            <div className="flex gap-2">
              <Button onClick={save} disabled={form.title.length < 3 || form.excerpt.length < 20 || form.content.length < 100} className="bg-primary hover:bg-primary/90">
                ذخیره مقاله
              </Button>
              <Button variant="ghost" onClick={() => { setCreating(false); setEditing(null); }}>انصراف</Button>
            </div>
          </div>
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>عنوان</TableHead>
              <TableHead>دسته</TableHead>
              <TableHead>انتشار</TableHead>
              <TableHead>تاریخ</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {data?.items.map((p) => (
              <TableRow key={p.id}>
                <TableCell>
                  <p className="max-w-xs truncate font-bold">{p.title}</p>
                  <p className="text-[11px] text-muted-foreground" dir="ltr">{p.slug}</p>
                </TableCell>
                <TableCell className="text-sm">{p.category}</TableCell>
                <TableCell>
                  {p.published ? (
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">منتشرشده</span>
                  ) : (
                    <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">پیش‌نویس</span>
                  )}
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">{p.publishedAt ? formatJalali(p.publishedAt, "d MMMM yyyy") : "—"}</TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button size="sm" variant="ghost" onClick={() => openEdit(p)} aria-label="ویرایش مقاله">
                      <Pencil className="h-4 w-4" aria-hidden />
                    </Button>
                    <Button size="sm" variant="ghost" className="text-destructive" onClick={() => setConfirmDelete(p)} aria-label="حذف مقاله">
                      <Trash2 className="h-4 w-4" aria-hidden />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <AlertDialog open={!!confirmDelete} onOpenChange={(o) => !o && setConfirmDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>حذف مقاله</AlertDialogTitle>
            <AlertDialogDescription>
              مقاله «{confirmDelete?.title}» برای همیشه حذف می‌شود. این اقدام قابل بازگشت نیست.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>انصراف</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-white hover:bg-destructive/90" onClick={del}>حذف کن</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ---------------------------------------------------------------- settings
function SettingsAdmin() {
  const { data, loading, reload } = useFetch<{ values: Record<string, string> }>("/api/admin?resource=settings");
  const [lastData, setLastData] = useState<Record<string, string> | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  // render-phase sync of server data into local form state
  if (data?.values && data.values !== lastData) {
    setLastData(data.values);
    setValues(data.values);
  }

  const FIELDS: { key: string; label: string; ltr?: boolean }[] = [
    { key: "site_phone", label: "شماره تماس سایت", ltr: true },
    { key: "site_email", label: "ایمیل سایت", ltr: true },
    { key: "site_address", label: "آدرس" },
    { key: "site_whatsapp", label: "واتساپ پشتیبانی", ltr: true },
    { key: "home_hero_title", label: "عنوان هیرو صفحه اصلی" },
    { key: "home_hero_subtitle", label: "زیرعنوان هیرو" },
  ];

  const save = async () => {
    setSaving(true);
    try {
      await api.post("/api/admin", { action: "save-settings", values });
      toast.success("تنظیمات ذخیره شد");
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "خطا");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="max-w-xl space-y-4 rounded-xl border bg-card p-6 shadow-sm">
      <h2 className="font-bold">تنظیمات سایت</h2>
      {FIELDS.map((f) => (
        <div key={f.key}>
          <label htmlFor={`st-${f.key}`} className="mb-1.5 block text-sm font-medium">{f.label}</label>
          <Input
            id={`st-${f.key}`}
            dir={f.ltr ? "ltr" : undefined}
            className={f.ltr ? "text-left" : ""}
            value={values[f.key] || ""}
            onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}
          />
        </div>
      ))}
      <Button onClick={save} disabled={saving} className="bg-primary hover:bg-primary/90">
        {saving ? "در حال ذخیره..." : "ذخیره تنظیمات"}
      </Button>
    </div>
  );
}

// ---------------------------------------------------------------- audit log
function AuditAdmin() {
  const { data, loading } = useFetch<{
    items: { id: string; action: string; entity: string; entityId: string; detail: string | null; adminEmail: string; createdAt: string }[];
  }>("/api/admin?resource=audit");

  if (loading) return <Spinner />;

  return (
    <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>اقدام</TableHead>
            <TableHead>موجودیت</TableHead>
            <TableHead>جزئیات</TableHead>
            <TableHead>ادمین</TableHead>
            <TableHead>زمان</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data?.items.map((a) => (
            <TableRow key={a.id}>
              <TableCell className="font-medium">{a.action}</TableCell>
              <TableCell className="text-sm">{a.entity}</TableCell>
              <TableCell className="max-w-xs truncate text-xs text-muted-foreground">{a.detail || "—"}</TableCell>
              <TableCell className="text-xs" dir="ltr">{a.adminEmail}</TableCell>
              <TableCell className="text-xs text-muted-foreground">{formatJalali(a.createdAt, "d MMMM yyyy 'ساعت' HH:mm")}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
