"use client";

import { useState } from "react";
import {
  LayoutDashboard, ClipboardList, FolderOpen, Star, UserRound, Phone, Plus,
} from "lucide-react";
import Link from "@/lib/router";
import { api } from "@/lib/api";
import { useFetch } from "@/components/site/use-fetch";
import ProDashboardOverview, {
  ProDashboardSkeleton, type ProPanel, type ProLead,
} from "@/components/site/dashboard/construction-dashboard";
import { EmptyState, VerifiedBadge } from "@/components/site/shared";
import { toFa, money } from "@/lib/format";
import { formatJalali } from "@/lib/jalali";
import { STATUS_LABELS, STATUS_COLORS } from "@/lib/constants";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

const TABS = [
  { key: "", label: "نمای کلی", href: "/dashboard/pro", icon: LayoutDashboard },
  { key: "leads", label: "درخواست‌ها", href: "/dashboard/pro/leads", icon: ClipboardList },
  { key: "portfolio", label: "نمونه‌کارها", href: "/dashboard/pro/portfolio", icon: FolderOpen },
  { key: "reviews", label: "نظرات", href: "/dashboard/pro/reviews", icon: Star },
  { key: "profile", label: "پروفایل کسب‌وکار", href: "/dashboard/pro/profile", icon: UserRound },
];

export default function ProDashboard({ sub }: { sub: string }) {
  const { data, loading, reload } = useFetch<ProPanel>("/api/panel");

  // Viewport-tall loading shell (Wave 3 CLS pattern).
  if (loading) {
    return (
      <div className="min-h-screen" aria-busy="true">
        <div className="mx-auto max-w-6xl px-4 py-8">
          <ProDashboardSkeleton />
        </div>
      </div>
    );
  }
  if (!data || data.role !== "pro") {
    return <EmptyState title="پروفایل متخصص یافت نشد" description="با حساب متخصص وارد شوید." />;
  }

  const tab = sub || "";
  const pro = data.pro;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold">{pro.title}</h1>
            {pro.verified ? <VerifiedBadge /> : (
              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700">در انتظار تأیید</span>
            )}
            {!pro.isActive && <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-bold text-red-700">غیرفعال</span>}
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {pro.categoryName} · {pro.cityName}
            <Link href={`/pros/${pro.slug}`} className="ms-2 text-primary hover:underline">(مشاهده پروفایل عمومی)</Link>
          </p>
        </div>
      </div>

      {!pro.verified && pro.verificationNotes && (
        <div className="mb-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm leading-7 text-amber-800">
          <strong>وضعیت تأیید:</strong> {pro.verificationNotes}
        </div>
      )}

      <nav className="mb-6 flex gap-2 overflow-x-auto border-b pb-px" aria-label="بخش‌های پنل متخصص">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={t.href}
            className={`flex shrink-0 items-center gap-1.5 rounded-t-lg px-4 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] ${
              tab === t.key ? "border-b-2 border-primary bg-secondary/60 text-primary" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <t.icon className="h-4 w-4" aria-hidden />
            {t.label}
          </Link>
        ))}
      </nav>

      {tab === "" && <ProDashboardOverview data={data} />}

      {tab === "leads" && <ProLeads leads={data.leads} onChanged={reload} />}

      {tab === "portfolio" && <Portfolio data={data} onChanged={reload} />}

      {tab === "reviews" && (
        <div className="space-y-3">
          {data.reviews.length === 0 ? (
            <EmptyState icon={<Star className="h-10 w-10" aria-hidden />} title="هنوز نظری دریافت نکرده‌اید" />
          ) : (
            data.reviews.map((r) => (
              <div key={r.id} className="rounded-xl border bg-card p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold">{r.userName}</span>
                  <div className="flex items-center gap-2">
                    <span className="flex gap-0.5" dir="ltr" aria-label={`امتیاز ${toFa(r.rating)}`}>
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} className={`h-4 w-4 ${s <= r.rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/40"}`} />
                      ))}
                    </span>
                    {r.verifiedPurchase && <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">خرید تأییدشده</span>}
                    {r.isApproved ? (
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">منتشرشده</span>
                    ) : (
                      <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">در انتظار تأیید ادمین</span>
                    )}
                  </div>
                </div>
                <p className="mt-2 text-sm leading-7">{r.comment}</p>
                <p className="mt-1 text-xs text-muted-foreground">{formatJalali(r.createdAt, "d MMMM yyyy 'ساعت' HH:mm")}</p>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "profile" && <ProProfileForm data={data} onChanged={reload} />}
    </div>
  );
}

// ---------------------------------------------------------------- leads management
function ProLeads({ leads, onChanged }: { leads: ProLead[]; onChanged: () => void }) {
  const [editing, setEditing] = useState<string | null>(null);
  const [note, setNote] = useState("");

  const setStatus = async (leadId: string, status: string, proResponseNote?: string) => {
    try {
      await api.post("/api/panel", { action: "update-lead-status", leadId, status, proResponseNote });
      toast.success("وضعیت به‌روزرسانی شد");
      onChanged();
      setEditing(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "خطا");
    }
  };

  if (leads.length === 0) {
    return (
      <EmptyState
        icon={<ClipboardList className="h-10 w-10" aria-hidden />}
        title="هنوز درخواستی دریافت نکرده‌اید"
        description="پس از تأیید پروفایل و تکمیل نمونه‌کارها، درخواست‌های واقعی با کد پیگیری اینجا نمایش داده می‌شوند."
      />
    );
  }

  return (
    <div className="space-y-3">
      {leads.map((l) => (
        <div key={l.id} className="rounded-xl border bg-card p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-primary/10 px-2.5 py-1 font-mono text-sm font-bold text-primary" dir="ltr">
                {toFa(l.trackingCode)}
              </span>
              <span className="font-bold">{l.name}</span>
              <a href={`tel:${l.phone}`} dir="ltr" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">
                <Phone className="h-3.5 w-3.5" aria-hidden />
                {toFa(l.phone)}
              </a>
              <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_COLORS[l.status]}`}>
                {STATUS_LABELS[l.status]}
              </span>
              {l.commissionPaid && <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">کمیسیون تسویه شد</span>}
            </div>
            <span className="text-xs text-muted-foreground">{formatJalali(l.createdAt, "d MMMM yyyy 'ساعت' HH:mm")}</span>
          </div>
          <p className="mt-2 text-sm leading-7">{l.description}</p>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            {l.budgetRange && <span>بودجه: {l.budgetRange}</span>}
            <span>کمیسیون این سفارش: {money(l.commissionAmount)}</span>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2 border-t pt-3">
            <span className="text-xs font-medium text-muted-foreground">تغییر وضعیت:</span>
            {["new", "contacted", "won", "lost"].map((s) => (
              <Button
                key={s}
                onClick={() => setStatus(l.id, s)}
                variant={l.status === s ? "default" : "outline"}
                className={
                  l.status === s
                    ? "h-auto rounded-lg px-3 py-1.5 text-xs font-bold shadow-none hover:bg-primary"
                    : "h-auto rounded-lg border border-border bg-transparent px-3 py-1.5 text-xs font-bold text-muted-foreground shadow-none hover:bg-muted hover:text-muted-foreground dark:border-border dark:bg-transparent dark:hover:bg-muted"
                }
              >
                {STATUS_LABELS[s]}
              </Button>
            ))}
            {editing !== l.id ? (
              <Button
                onClick={() => { setEditing(l.id); setNote(l.proResponseNote || ""); }}
                variant="outline"
                className="h-auto rounded-lg border-border bg-transparent px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-none hover:bg-muted hover:text-muted-foreground dark:border-border dark:bg-transparent dark:hover:bg-muted"
              >
                یادداشت پاسخ
              </Button>
            ) : (
              <div className="flex w-full flex-col gap-2 sm:flex-row">
                <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="مثال: قرار بازدید شنبه ۱۰ صبح" className="flex-1" />
                <Button size="sm" onClick={() => setStatus(l.id, l.status, note)} className="bg-primary hover:bg-primary/90">ذخیره یادداشت</Button>
                <Button size="sm" variant="ghost" onClick={() => setEditing(null)}>انصراف</Button>
              </div>
            )}
          </div>
          {l.proResponseNote && editing !== l.id && (
            <p className="mt-2 rounded-lg bg-secondary px-3 py-2 text-xs text-secondary-foreground">یادداشت فعلی: {l.proResponseNote}</p>
          )}
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- portfolio
const SAMPLE_IMAGES = [
  "/images/project-kitchen-before.jpg", "/images/project-kitchen-after.jpg",
  "/images/project-facade-before.jpg", "/images/project-facade-after.jpg",
  "/images/project-bathroom-before.jpg", "/images/project-bathroom-after.jpg",
];

function Portfolio({ data, onChanged }: { data: ProPanel; onChanged: () => void }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", beforeImage: "", afterImage: "" });
  const [saving, setSaving] = useState(false);

  const add = async () => {
    setSaving(true);
    try {
      await api.post("/api/panel", { action: "add-project", ...form });
      toast.success("نمونه‌کار اضافه شد");
      setForm({ title: "", description: "", beforeImage: "", afterImage: "" });
      setOpen(false);
      onChanged();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "خطا");
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (id: string) => {
    try {
      await api.post("/api/panel", { action: "toggle-project", id });
      onChanged();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "خطا");
    }
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-bold">نمونه‌کارهای شما ({toFa(data.portfolio.length)})</h2>
        <Button onClick={() => setOpen(!open)} className="bg-primary hover:bg-primary/90">
          <Plus className="h-4 w-4" aria-hidden />
          افزودن نمونه‌کار
        </Button>
      </div>

      {open && (
        <div className="mb-5 space-y-3 rounded-xl border bg-card p-5 shadow-sm">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium" htmlFor="pr-title">عنوان <span className="text-destructive">*</span></label>
              <Input id="pr-title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="مثال: بازسازی آشپزخانه ۱۲ متری" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium" htmlFor="pr-before">تصویر «قبل» (آدرس)</label>
              <div className="flex gap-2">
                <Select onValueChange={(v) => setForm({ ...form, beforeImage: v })}>
                  <SelectTrigger className="w-24 shrink-0"><SelectValue placeholder="نمونه" /></SelectTrigger>
                  <SelectContent>
                    {SAMPLE_IMAGES.map((img) => <SelectItem key={img} value={img}>{img.split("/").pop()}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Input dir="ltr" className="flex-1 text-left text-xs" value={form.beforeImage} onChange={(e) => setForm({ ...form, beforeImage: e.target.value })} placeholder="/images/... یا آدرس کامل" />
              </div>
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium" htmlFor="pr-after">تصویر «بعد» (آدرس)</label>
            <div className="flex gap-2">
              <Select onValueChange={(v) => setForm({ ...form, afterImage: v })}>
                <SelectTrigger className="w-24 shrink-0"><SelectValue placeholder="نمونه" /></SelectTrigger>
                <SelectContent>
                  {SAMPLE_IMAGES.map((img) => <SelectItem key={img} value={img}>{img.split("/").pop()}</SelectItem>)}
                </SelectContent>
              </Select>
              <Input dir="ltr" className="flex-1 text-left text-xs" value={form.afterImage} onChange={(e) => setForm({ ...form, afterImage: e.target.value })} placeholder="/images/... یا آدرس کامل" />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium" htmlFor="pr-desc">توضیح <span className="text-destructive">*</span></label>
            <Textarea id="pr-desc" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="شرح کار، متریال و مدت اجرا..." />
          </div>
          <Button onClick={add} disabled={saving || form.title.length < 3 || form.description.length < 10} className="bg-primary hover:bg-primary/90">
            {saving ? "در حال ذخیره..." : "ثبت نمونه‌کار"}
          </Button>
        </div>
      )}

      {data.portfolio.length === 0 ? (
        <EmptyState icon={<FolderOpen className="h-10 w-10" aria-hidden />} title="هنوز نمونه‌کاری ندارید" description="افزودن نمونه‌کار با تصاویر قبل و بعد، شانس تماس شما را چند برابر می‌کند." />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {data.portfolio.map((p) => (
            <div key={p.id} className="rounded-xl border bg-card p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="font-bold">{p.title}</h3>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">{p.isPublished ? "منتشرشده" : "مخفی"}</span>
                  <Switch checked={p.isPublished} onCheckedChange={() => toggle(p.id)} aria-label="تغییر وضعیت انتشار" />
                </div>
              </div>
              <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{p.description}</p>
              <p className="mt-2 text-xs text-muted-foreground">{formatJalali(p.createdAt, "d MMMM yyyy")}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- business profile
function ProProfileForm({ data, onChanged }: { data: ProPanel; onChanged: () => void }) {
  const p = data.pro;
  const [form, setForm] = useState({
    title: p.title, bio: p.bio || "", address: p.address || "",
    phone: p.phone || "", whatsapp: p.whatsapp || "",
  });
  const [saving, setSaving] = useState(false);
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const save = async () => {
    setSaving(true);
    try {
      await api.post("/api/panel", { action: "update-pro", ...form });
      toast.success("پروفایل کسب‌وکار ذخیره شد");
      onChanged();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "خطا");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-lg space-y-4 rounded-xl border bg-card p-6 shadow-sm">
      <div className="rounded-lg bg-muted px-4 py-3 text-sm">
        <span className="text-muted-foreground">ایمیل: </span>
        <span dir="ltr" className="font-medium">{data.profile.email}</span>
        <span className="ms-3 text-muted-foreground">دسته: </span>
        <span className="font-medium">{p.categoryName}</span>
        <span className="ms-3 text-muted-foreground">شهر: </span>
        <span className="font-medium">{p.cityName}</span>
      </div>
      <div>
        <label htmlFor="bp-title" className="mb-1.5 block text-sm font-medium">نام کسب‌وکار</label>
        <Input id="bp-title" value={form.title} onChange={(e) => set("title", e.target.value)} />
      </div>
      <div>
        <label htmlFor="bp-bio" className="mb-1.5 block text-sm font-medium">معرفی</label>
        <Textarea id="bp-bio" rows={5} value={form.bio} onChange={(e) => set("bio", e.target.value)} placeholder="سابقه، تخصص‌ها، مناطق تحت خدمت..." />
      </div>
      <div>
        <label htmlFor="bp-address" className="mb-1.5 block text-sm font-medium">آدرس</label>
        <Input id="bp-address" value={form.address} onChange={(e) => set("address", e.target.value)} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="bp-phone" className="mb-1.5 block text-sm font-medium">شماره تماس</label>
          <Input id="bp-phone" type="tel" inputMode="numeric" dir="ltr" className="text-left ltr-digits" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
        </div>
        <div>
          <label htmlFor="bp-wa" className="mb-1.5 block text-sm font-medium">واتساپ</label>
          <Input id="bp-wa" type="tel" inputMode="numeric" dir="ltr" className="text-left ltr-digits" value={form.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} />
        </div>
      </div>
      <Button onClick={save} disabled={saving} className="bg-primary hover:bg-primary/90">
        {saving ? "در حال ذخیره..." : "ذخیره تغییرات"}
      </Button>
    </div>
  );
}
