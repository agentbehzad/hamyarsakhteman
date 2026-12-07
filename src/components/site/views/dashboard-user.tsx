"use client";

import { useState } from "react";
import {
  LayoutDashboard, ClipboardList, Star, UserRound, Phone, Plus,
} from "lucide-react";
import Link from "@/lib/router";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { useBootstrap } from "@/components/site/bootstrap-context";
import { useFetch } from "@/components/site/use-fetch";
import UserDashboardOverview, {
  UserDashboardSkeleton,
} from "@/components/site/dashboard/user-analytics";
import { Spinner, EmptyState, VerifiedBadge } from "@/components/site/shared";
import { toFa, maskPhone } from "@/lib/format";
import { formatJalali } from "@/lib/jalali";
import { STATUS_LABELS, STATUS_COLORS } from "@/lib/constants";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import type { LeadData } from "@/lib/types";

type PanelData = {
  role: "user";
  profile: { id: string; email: string; fullName: string | null; phone: string | null; citySlug: string | null };
  leads: (LeadData & { verifiedPurchaseHint?: boolean })[];
  reviews: { id: string; rating: number; comment: string; isApproved: boolean; createdAt: string; proTitle: string; proSlug: string; verifiedPurchase: boolean }[];
};

const TABS = [
  { key: "", label: "نمای کلی", href: "/dashboard", icon: LayoutDashboard },
  { key: "leads", label: "درخواست‌های من", href: "/dashboard/leads", icon: ClipboardList },
  { key: "reviews", label: "نظرات من", href: "/dashboard/reviews", icon: Star },
  { key: "profile", label: "پروفایل", href: "/dashboard/profile", icon: UserRound },
];

function ReviewDialog({ proId, proTitle, leadId }: { proId?: string; proTitle: string; leadId?: string }) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);
  const { reload } = useFetch<PanelData>("/api/panel");

  const submit = async () => {
    if (!proId) return;
    setSaving(true);
    try {
      const res = await api.post<{ message?: string }>("/api/panel", {
        action: "submit-review",
        proId,
        leadId: leadId || undefined,
        rating,
        comment,
      });
      toast.success(res.message || "نظر ثبت شد و پس از تأیید ادمین منتشر می‌شود");
      setOpen(false);
      setComment("");
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "خطا");
    } finally {
      setSaving(false);
    }
  };

  // proId must be resolved from lead's pro; leads API gives proSlug not proId,
  // so we look it up by fetching pro page data on open. Simplify: pass proId from parent.
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="gap-1 text-amber-700" onClick={() => setOpen(true)}>
          <Star className="h-3.5 w-3.5" aria-hidden />
          ثبت نظر
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>ثبت نظر برای {proTitle}</DialogTitle>
          <DialogDescription className="sr-only">
            امتیاز و نظر خود را برای این سفارش ثبت کنید؛ نظر پس از تأیید ادمین منتشر می‌شود.
          </DialogDescription>
        </DialogHeader>
        <label className="mb-1.5 block text-sm font-medium">امتیاز شما</label>
        <div className="flex items-center justify-center gap-1 py-3" dir="ltr">
          {[1, 2, 3, 4, 5].map((s) => (
            <Button
              key={s}
              type="button"
              onClick={() => setRating(s)}
              aria-label={`${s} ستاره`}
              className="h-auto w-auto min-w-0 p-1 has-[>svg]:p-1 hover:bg-transparent dark:hover:bg-transparent"
            >
              <Star className={`size-8 transition-colors ${s <= rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/40"}`} />
            </Button>
          ))}
        </div>
        <label htmlFor="rv-comment" className="mb-1.5 block text-sm font-medium">
          متن نظر <span className="text-destructive">*</span>
        </label>
        <Textarea
          id="rv-comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={4}
          placeholder="تجربه‌تان از همکاری را بنویسید (حداقل ۱۰ کاراکتر)..."
        />
        <Button onClick={submit} disabled={saving || comment.trim().length < 10} className="w-full bg-primary hover:bg-primary/90">
          {saving ? "در حال ارسال..." : "ارسال نظر"}
        </Button>
        <p className="text-center text-xs text-muted-foreground">
          نظرها پیش از انتشار توسط ادمین بررسی می‌شوند و با برچسب «خرید تأییدشده» منتشر می‌شوند.
        </p>
      </DialogContent>
    </Dialog>
  );
}

function ReviewDialogForLead({ lead }: { lead: LeadData }) {
  // resolve proId from slug by fetching
  const { data } = useFetch<{ pro: { id: string } }>(lead.proSlug ? `/api/pros/${lead.proSlug}` : null);
  if (!data?.pro?.id) return <span className="text-xs text-muted-foreground">...</span>;
  return <ReviewDialog proId={data.pro.id} proTitle={lead.proTitle} leadId={lead.id} />;
}

export default function UserDashboard({ sub }: { sub: string }) {
  const { data, loading, reload } = useFetch<PanelData>("/api/panel");
  const { data: bootstrap } = useBootstrap();

  // Viewport-tall loading shell (Wave 3 CLS pattern).
  if (loading) {
    return (
      <div className="min-h-screen" aria-busy="true">
        <UserDashboardSkeleton />
      </div>
    );
  }

  const tab = sub;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">پنل من</h1>
          <p className="mt-1 text-sm text-muted-foreground">درخواست‌ها و نظرات خود را مدیریت کنید.</p>
        </div>
        {data?.profile.fullName && (
          <span className="rounded-full bg-secondary px-4 py-1.5 text-sm font-bold text-secondary-foreground">
            {data.profile.fullName}
          </span>
        )}
      </div>

      {/* Tabs */}
      <nav className="mb-6 flex gap-2 overflow-x-auto border-b pb-px" aria-label="بخش‌های پنل">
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

      {tab === "" && data && <UserDashboardOverview leads={data.leads} reviews={data.reviews} />}

      {tab === "leads" && data && (
        <div className="space-y-3">
          {data.leads.length === 0 ? (
            <EmptyState icon={<ClipboardList className="h-10 w-10" aria-hidden />} title="هنوز درخواستی ثبت نکرده‌اید" />
          ) : (
            data.leads.map((l) => <LeadCard key={l.id} lead={l} onChanged={reload} />)
          )}
        </div>
      )}

      {tab === "reviews" && data && (
        <div className="space-y-3">
          {data.reviews.length === 0 ? (
            <EmptyState icon={<Star className="h-10 w-10" aria-hidden />} title="هنوز نظری ثبت نکرده‌اید" description="پس از انجام کار با متخصص، از بخش درخواست‌ها نظر بدهید." />
          ) : (
            data.reviews.map((r) => (
              <div key={r.id} className="rounded-xl border bg-card p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link href={`/pros/${r.proSlug}`} className="font-bold hover:text-primary">{r.proTitle}</Link>
                  <div className="flex items-center gap-2">
                    <span className="flex gap-0.5" dir="ltr" aria-label={`امتیاز ${toFa(r.rating)}`}>
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} className={`h-4 w-4 ${s <= r.rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/40"}`} />
                      ))}
                    </span>
                    {r.isApproved ? (
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">منتشرشده</span>
                    ) : (
                      <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">در انتظار تأیید</span>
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

      {tab === "profile" && data && (
        <ProfileForm
          data={data}
          cities={bootstrap.cities.map((c) => ({ slug: c.slug, name: c.name }))}
          onSaved={reload}
        />
      )}
    </div>
  );
}

function LeadCard({ lead, onChanged }: { lead: LeadData; onChanged: () => void }) {
  return (
    <div className="rounded-xl border bg-card p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-secondary px-2.5 py-1 font-mono text-sm font-bold text-secondary-foreground" dir="ltr">
              {toFa(lead.trackingCode)}
            </span>
            <Link href={`/pros/${lead.proSlug}`} className="font-bold hover:text-primary">{lead.proTitle}</Link>
            <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_COLORS[lead.status]}`}>
              {STATUS_LABELS[lead.status]}
            </span>
          </div>
          <p className="mt-2 text-sm leading-7 text-foreground/90">{lead.description}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span>{lead.proCategoryName} · {lead.proCityName}</span>
            {lead.budgetRange && <span>بودجه: {lead.budgetRange}</span>}
            <span>{formatJalali(lead.createdAt, "d MMMM yyyy 'ساعت' HH:mm")}</span>
            {lead.proPhone && (
              <span className="inline-flex items-center gap-1 font-medium text-primary" dir="ltr">
                <Phone className="h-3.5 w-3.5" aria-hidden />
                {toFa(lead.proPhone)}
              </span>
            )}
          </div>
          {lead.proResponseNote && (
            <p className="mt-2 rounded-lg bg-secondary px-3 py-2 text-xs leading-6 text-secondary-foreground">
              یادداشت متخصص: {lead.proResponseNote}
            </p>
          )}
        </div>
        {(lead.status === "won" || lead.status === "contacted") && (
          <div className="shrink-0">
            <ReviewDialogForLead lead={lead} />
          </div>
        )}
      </div>
    </div>
  );
}

function ProfileForm({
  data, cities, onSaved,
}: {
  data: PanelData;
  cities: { slug: string; name: string }[];
  onSaved: () => void;
}) {
  const [fullName, setFullName] = useState(data.profile.fullName || "");
  const [phone, setPhone] = useState(data.profile.phone || "");
  const [citySlug, setCitySlug] = useState(data.profile.citySlug || "");
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      await api.post("/api/panel", { action: "update-profile", fullName, phone, citySlug });
      toast.success("پروفایل ذخیره شد");
      onSaved();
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
      </div>
      <div>
        <label htmlFor="pf-name" className="mb-1.5 block text-sm font-medium">نام و نام خانوادگی</label>
        <Input id="pf-name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
      </div>
      <div>
        <label htmlFor="pf-phone" className="mb-1.5 block text-sm font-medium">شماره موبایل</label>
        <Input id="pf-phone" type="tel" inputMode="numeric" dir="ltr" className="text-left ltr-digits" value={phone} onChange={(e) => setPhone(e.target.value)} />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium" htmlFor="pf-city">شهر</label>
        <Select value={citySlug} onValueChange={setCitySlug}>
          <SelectTrigger id="pf-city" className="w-full"><SelectValue placeholder="انتخاب شهر" /></SelectTrigger>
          <SelectContent>
            {cities.map((c) => (
              <SelectItem key={c.slug} value={c.slug}>{c.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Button onClick={save} disabled={saving} className="bg-primary hover:bg-primary/90">
        {saving ? "در حال ذخیره..." : "ذخیره تغییرات"}
      </Button>
    </div>
  );
}
