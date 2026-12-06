"use client";

// ---------------------------------------------------------------------------
// TARAZ design-system showcase (#/design-system) — OMEGA ∞ v2 Wave 1.
// Internal tooling view (D-006): hash-route only, not in sitemap/robots.
// Reads every value from the token single source (src/design/tokens.ts);
// the sync + AA gate lives in `bun run check:contrast`.
// ---------------------------------------------------------------------------

import { useState } from "react";
import { CheckCircle2, AlertTriangle, Info, XCircle, FileCode2 } from "lucide-react";
import { COLORS, BRAND, TYPOGRAPHY, RADIUS, MOTION, ELEVATION } from "@/design/tokens";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { TarazMark, TarazPlate } from "../shared";

// Persian labels for the curated swatch rows (keys are tokens.ts keys)
const FA_LABELS: Record<string, string> = {
  background: "زمینه صفحه",
  foreground: "متن اصلی (Ink)",
  card: "سطح کارت",
  "card-foreground": "متن کارت",
  popover: "سطح منو",
  primary: "تراز Teal (اصلی)",
  "primary-foreground": "متن روی اصلی",
  secondary: "سطح دوم",
  "secondary-foreground": "متن روی دوم",
  muted: "بلوک کم\u200cرنگ",
  "muted-foreground": "متن ثانویه",
  accent: "نقطه دیتوم (کهربایی)",
  "accent-foreground": "متن روی کهربایی",
  destructive: "خطر",
  "destructive-foreground": "متن روی خطر",
  success: "موفقیت",
  "success-foreground": "متن روی موفقیت",
  warning: "هشدار",
  "warning-foreground": "متن روی هشدار",
  info: "اطلاع",
  "info-foreground": "متن روی اطلاع",
  hairline: "خط مویی (تزئینی)",
  border: "مرز تعاملی",
  input: "مرز ورودی",
  ring: "حلقه فوکوس",
};

const SWATCH_KEYS = [
  "background", "foreground", "card", "primary", "primary-foreground",
  "secondary", "secondary-foreground", "muted", "muted-foreground",
  "accent", "accent-foreground", "destructive", "success", "warning",
  "info", "hairline", "border", "input", "ring",
] as const;

function Section({
  id, title, hint, children,
}: {
  id: string;
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24" aria-labelledby={`${id}-heading`}>
      <h2 id={`${id}-heading`} className="text-lg font-extrabold text-foreground md:text-xl">
        {title}
      </h2>
      {hint && <p className="mt-1 text-sm leading-6 text-muted-foreground">{hint}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Swatch({ k, v }: { k: string; v: string }) {
  return (
    <div className="overflow-hidden rounded-xl border bg-card shadow-soft">
      <div className="flex h-14 items-end justify-start border-b" style={{ backgroundColor: v }}>
        {(k === "foreground" || k === "muted-foreground" || k === "primary" || k === "secondary-foreground") && (
          <span className="ms-2 mb-1 text-lg font-bold" style={{ color: v }}>Aa</span>
        )}
      </div>
      <div className="p-3">
        <p className="text-xs font-bold text-foreground">{FA_LABELS[k] ?? k}</p>
        <p className="mt-0.5 font-mono text-[11px] text-muted-foreground" dir="ltr">
          --{k} · {v}
        </p>
      </div>
    </div>
  );
}

export default function DesignSystemView() {
  const [dir, setDir] = useState<"rtl" | "ltr">("rtl");

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <TarazMark size={56} />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-black text-foreground md:text-3xl">طراحی\u200cنما تراز</h1>
              <Badge variant="outline" className="border-primary/40 text-primary">داخلی — تیم طراحی</Badge>
            </div>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-muted-foreground">
              مرجع نمایش هویت «تراز» و توکن\u200cهای طراحی همیارساختمان. تک\u200cمنبع:
              <code className="mx-1 rounded bg-muted px-1.5 py-0.5 font-mono text-xs" dir="ltr">src/design/tokens.ts</code>
              — گیت همگام\u200cسازی و کنتراست:
              <code className="mx-1 rounded bg-muted px-1.5 py-0.5 font-mono text-xs" dir="ltr">bun run check:contrast</code>
            </p>
          </div>
        </div>
        <Badge className="bg-warning text-warning-foreground">این صفحه در sitemap و robots نیست</Badge>
      </div>

      <Separator className="my-8" />

      <div className="space-y-12">
        {/* ── Brand marks ─────────────────────────────────────────────── */}
        <Section
          id="brand"
          title="نشانه — نقطه دیتوم"
          hint="قاب تراز Teal، شبکه مویی دیتوم و یک نقطه کهربایی ثابت. فاصله پیرامونی ≥۲۵٪ عرض نشانه؛ کمینه ۲۴ پیکسل؛ نقطه کهربایی در هیچ نسخه\u200cای تغییر رنگ نمی\u200cدهد."
        >
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <figure className="rounded-xl border bg-card p-4 text-center shadow-soft">
              <img src="/brand/taraz-mark.svg" alt="نشان تراز — تمام\u200cرنگ" className="mx-auto h-16 w-16" />
              <figcaption className="mt-2 text-xs text-muted-foreground">تمام\u200cرنگ (زمینه روشن)</figcaption>
            </figure>
            <figure className="rounded-xl border bg-card p-4 text-center shadow-soft">
              <img src="/brand/taraz-mark-mono.svg" alt="نشان تراز — تک\u200cرنگ" className="mx-auto h-16 w-16" />
              <figcaption className="mt-2 text-xs text-muted-foreground">تک\u200cرنگ Ink (چاپ)</figcaption>
            </figure>
            <figure className="rounded-xl border bg-brand-deep p-4 text-center shadow-soft">
              <img src="/brand/taraz-mark-inverse.svg" alt="نشان تراز — زمینه تیره" className="mx-auto h-16 w-16" />
              <figcaption className="mt-2 text-xs text-slate-300">معکوس (زمینه تیره)</figcaption>
            </figure>
            <figure className="rounded-xl border bg-card p-4 text-center shadow-soft">
              <img src="/brand/taraz-icon.svg" alt="آیکون برنامه تراز" className="mx-auto h-16 w-16" />
              <figcaption className="mt-2 text-xs text-muted-foreground">آیکون/فاویکون (تا ۱۶px)</figcaption>
            </figure>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border bg-card p-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <TarazPlate className="h-5 w-5" />
            </span>
            <span className="text-sm font-bold text-foreground">هدر و فوتر</span>
            <span className="text-xs text-muted-foreground">
              ترکیب تیپوگرافیک: «تراز» با وزن ۹۰۰ و latin «TARAZ» با وزن ۷۰۰ — بدون قفل خطیِ outline در مخزن.
            </span>
            <FileCode2 className="ms-auto h-4 w-4 text-muted-foreground" aria-hidden />
            <code className="font-mono text-xs text-muted-foreground" dir="ltr">design-system/assets/brand/</code>
          </div>
        </Section>

        {/* ── Palette ─────────────────────────────────────────────── */}
        <Section
          id="palette"
          title="پالت"
          hint="کهربایی دیتوم فقط «نشانه» است — روی هر صفحه ≤۵٪ سطح، و متن روی آن همیشه Ink است. خط مویی (#e4e0d8) تزئینی است؛ مرز تعاملی توکن جداگانه با کنتراست ≥۳:۱ دارد."
        >
          <h3 className="mb-3 text-sm font-bold text-muted-foreground">روشن</h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {SWATCH_KEYS.map((k) => (
              <Swatch key={k} k={k} v={COLORS.light[k]} />
            ))}
          </div>

          {/* dark preview — tokens resolve through the .dark class */}
          <div className="dark mt-6 rounded-2xl border bg-background p-5">
            <h3 className="mb-3 text-sm font-bold text-foreground">تیره (پیش\u200cنمایش واقعی توکن\u200cها)</h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {SWATCH_KEYS.map((k) => (
                <Swatch key={k} k={k} v={COLORS.dark[k]} />
              ))}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {(["chart-1", "chart-2", "chart-3", "chart-4", "chart-5"] as const).map((c) => (
              <span
                key={c}
                className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1.5 text-xs font-medium text-foreground"
              >
                <span className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: COLORS.light[c] }} aria-hidden />
                <span dir="ltr" className="font-mono">{COLORS.light[c]}</span>
                <span className="text-muted-foreground">{c}</span>
              </span>
            ))}
          </div>
        </Section>

        {/* ── Typography ──────────────────────────────────────────────── */}
        <Section
          id="type"
          title="تیپوگرافی"
          hint={`وزیرمتن Variable (۱۰۰–۹۰۰) — فارسی\u200cمحور، woff2 زیرمجموعه\u200cای با font-display: swap. ارتفاع خط متن ${TYPOGRAPHY.lineHeight.body} و مقاله ${TYPOGRAPHY.lineHeight.article}.`}
        >
          <div className="rounded-xl border bg-card p-6 shadow-soft">
            <p className="text-4xl font-black leading-[1.3] text-foreground">ترازِ ساختمان، ترازِ اعتماد است</p>
            <p className="mt-4 text-xl font-bold text-secondary-foreground">ساختن، با همیار مطمئن — نمایش وزن\u200cها</p>
            <div className="mt-4 grid gap-2 text-foreground sm:grid-cols-2">
              <p className="font-normal">وزن ۴۰۰ — متن معمولی پاراگراف</p>
              <p className="font-medium">وزن ۵۰۰ — تأکید متوسط</p>
              <p className="font-bold">وزن ۷۰۰ — عنوان و دکمه</p>
              <p className="font-black">وزن ۹۰۰ — تیتر و اعداد <span dir="ltr">۰۱۲۳۴۵۶۷۸۹</span></p>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              اعداد فارسی همه\u200cجا؛ شماره\u200cها/SKU داخل ورودی\u200cها LTR با ارقام قابل\u200cخواندن.
            </p>
          </div>
        </Section>

        {/* ── Radius / Elevation / Motion ─────────────────────────────── */}
        <Section
          id="foundation"
          title={`شعاع، سایه و حرکت — پایه ${RADIUS.base}`}
          hint={`حرکت: ${MOTION.easing.outQuint} — کلاس .card-lift با ${MOTION.duration.base}. prefers-reduced-motion همه انتقال\u200cها را می\u200cبندد.`}
        >
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-xl border bg-card p-4">
              <p className="mb-3 text-xs font-bold text-muted-foreground">شعاع</p>
              <div className="flex gap-2">
                {(["rounded-sm", "rounded-md", "rounded-lg", "rounded-xl"] as const).map((r) => (
                  <span key={r} className={`h-12 w-12 border bg-secondary ${r}`} title={r} aria-hidden />
                ))}
              </div>
            </div>
            <div className="rounded-xl border bg-card p-4">
              <p className="mb-3 text-xs font-bold text-muted-foreground">سایه لایه\u200cای</p>
              <div className="flex gap-3">
                <span className="h-12 w-12 rounded-lg bg-card shadow-soft" aria-hidden />
                <span className="h-12 w-12 rounded-lg bg-card shadow-soft-lg" aria-hidden />
                <span className="h-12 w-12 rounded-lg bg-card shadow-cta" aria-hidden />
              </div>
            </div>
            <div className="rounded-xl border bg-card p-4">
              <p className="mb-3 text-xs font-bold text-muted-foreground">حرکت — با ماوس روی کارت بروید</p>
              <div className="card-lift cursor-default rounded-lg border bg-secondary px-4 py-3 text-sm font-medium text-secondary-foreground">
                کارت برجسته\u200cشونده
              </div>
            </div>
          </div>
        </Section>

        {/* ── Components ──────────────────────────────────────────────── */}
        <Section id="components" title="اجزا" hint="وضعیت\u200cهای استاندارد روی primitives موجود — هیچ جزء جدیدی این\u200cجا ساخته نمی\u200cشود.">
          <div className="space-y-4 rounded-xl border bg-card p-6 shadow-soft">
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm">اولیه</Button>
              <Button variant="secondary" size="sm">دوم</Button>
              <Button variant="outline" size="sm">خطی</Button>
              <Button variant="ghost" size="sm">شفاف</Button>
              <Button variant="destructive" size="sm">حذف</Button>
              <Button variant="link" size="sm">لینک</Button>
              <Button className="bg-accent text-accent-foreground shadow-cta hover:bg-accent/90" size="lg">
                درخواست تماس
              </Button>
            </div>
            <Separator />
            <div className="flex flex-wrap items-center gap-2">
              <Badge>پیش\u200cفرض</Badge>
              <Badge variant="secondary">دوم</Badge>
              <Badge variant="outline">خطی</Badge>
              <Badge variant="destructive">ردشده</Badge>
              <Badge className="bg-success text-success-foreground">تأییدشده</Badge>
              <Badge className="bg-warning text-warning-foreground">در انتظار</Badge>
              <Badge className="bg-info text-info-foreground">اطلاع</Badge>
              <Badge className="bg-accent text-accent-foreground">نشانه دیتوم</Badge>
            </div>
            <Separator />
            <div className="grid gap-3 md:grid-cols-3">
              <Input placeholder="جستجوی خدمات…" aria-label="نمونه ورودی" />
              <Input placeholder="مقدار نامعتبر" aria-invalid="true" aria-label="نمونه ورودی خطا" className="border-destructive" />
              <Input placeholder="غیرفعال" disabled aria-label="نمونه ورودی غیرفعال" />
              <Input dir="ltr" inputMode="tel" placeholder="0912 000 0000" aria-label="نمونه ورودی شماره" />
            </div>
            <Separator />
            <div className="flex flex-wrap items-center gap-6">
              <label className="flex items-center gap-2 text-sm">
                <Switch defaultChecked aria-label="کلید روشن" />
                فعال
              </label>
              <label className="flex items-center gap-2 text-sm">
                <Switch aria-label="کلید خاموش" />
                غیرفعال
              </label>
            </div>
            <Separator />
            <ul className="grid gap-2 md:grid-cols-2">
              <li className="flex items-center gap-2 rounded-lg border bg-muted/40 p-3 text-sm">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-success" aria-hidden />
                <span><b>موفق:</b> متخصص شما تأیید شد و تماس ثبت شد.</span>
              </li>
              <li className="flex items-center gap-2 rounded-lg border bg-muted/40 p-3 text-sm">
                <AlertTriangle className="h-4 w-4 shrink-0 text-warning" aria-hidden />
                <span><b>هشدار:</b> مدارک ناقص است — تکمیل کنید.</span>
              </li>
              <li className="flex items-center gap-2 rounded-lg border bg-muted/40 p-3 text-sm">
                <Info className="h-4 w-4 shrink-0 text-info" aria-hidden />
                <span><b>اطلاع:</b> کد پیگیری برای شما پیامک شد.</span>
              </li>
              <li className="flex items-center gap-2 rounded-lg border bg-muted/40 p-3 text-sm">
                <XCircle className="h-4 w-4 shrink-0 text-destructive" aria-hidden />
                <span><b>خطا:</b> ارسال درخواست ناموفق بود — دوباره تلاش کنید.</span>
              </li>
            </ul>
          </div>
        </Section>

        {/* ── Datum grid & point ──────────────────────────────────────── */}
        <Section
          id="datum"
          title="شبکه دیتوم و نقطه دیتوم"
          hint="شبکه ۲۴ پیکسلی با خط مویی، ساختار است نه تزئین؛ نقطه کهربایی فقط روی آیتم فعال/سرِ نشانی — یک مورد در هر سطح."
        >
          <div className="grid gap-4 md:grid-cols-2">
            <div className="bg-datum-grid flex min-h-44 items-center justify-center rounded-xl border bg-card p-4">
              <div className="datum-point rounded-xl border bg-card px-5 py-3 shadow-soft">
                <p className="text-sm font-bold text-foreground">آیتم فعال</p>
                <p className="text-xs text-muted-foreground">نقطه دیتوم پیش از عنوان</p>
              </div>
            </div>
            <div className="bg-datum-grid-dark flex min-h-44 items-center justify-center rounded-xl border bg-brand-deep p-4">
              <div className="rounded-xl border border-white/20 bg-white/10 px-5 py-3 backdrop-blur">
                <p className="text-sm font-bold text-white">سطح تیره — hero / footer</p>
                <p className="mt-1 text-xs text-slate-300">
                  شبکه با شفافیت ۷٪ paper — نقطه کهربایی ثابت می\u200cماند.
                </p>
              </div>
            </div>
          </div>
        </Section>

        {/* ── RTL / LTR ───────────────────────────────────────────────── */}
        <Section
          id="rtl"
          title="RTL / LTR"
          hint="کامپوننت\u200cها فقط با ویژگی\u200cهای منطقی (ps/pe/ms/me/start/end) نوشته می\u200cشوند — تغییر dir نباید چیزی را بشکند."
        >
          <div className="rounded-xl border bg-card p-5 shadow-soft">
            <div className="mb-4 flex items-center justify-between gap-3">
              <span className="text-sm font-bold text-foreground">جهت نمایش: {dir === "rtl" ? "راست\u200cبه\u200cچپ" : "چپ\u200cبه\u200cراست"}</span>
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                RTL
                <Switch
                  checked={dir === "rtl"}
                  onCheckedChange={(v) => setDir(v ? "rtl" : "ltr")}
                  aria-label="تغییر جهت نمایش"
                />
              </label>
            </div>
            <div dir={dir} className="rounded-xl border bg-background p-4">
              <div className="flex items-center gap-3">
                <span className="rounded-lg border bg-secondary px-4 py-2 text-sm text-secondary-foreground">ps-4 · شروع</span>
                <span className="ms-auto rounded-lg border bg-muted px-4 py-2 text-sm text-foreground">ms-auto · پایان</span>
              </div>
              <p className="mt-3 text-xs leading-6 text-muted-foreground">
                متن تست: سفارش <span dir="ltr">A-101</span> به <bdi>پروفایل سازنده</bdi> ارسال شد — تلفن <span dir="ltr">0912 000 0000</span>.
              </p>
            </div>
          </div>
        </Section>

        {/* ── Usage rules ─────────────────────────────────────────────── */}
        <Section id="rules" title="قواعد استفاده">
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-xl border bg-card p-5 shadow-soft">
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-success">
                <CheckCircle2 className="h-4 w-4" aria-hidden /> بکنید
              </h3>
              <ul className="mt-3 list-disc space-y-1.5 pe-5 text-sm leading-6 text-foreground">
                <li>مصرف توکن/کلاس (bg-primary، text-muted-foreground، bg-brand-deep)</li>
                <li>کهربایی فقط به\u200cعنوان نقطه/نشانه با متن Ink روی آن</li>
                <li>خط مویی برای جداسازی تزئینی؛ مرز تعاملی با توکن border</li>
                <li>آیکون\u200cهای جهت\u200cدار در RTL آینه شوند (chevron ها)</li>
              </ul>
            </div>
            <div className="rounded-xl border bg-card p-5 shadow-soft">
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-destructive">
                <XCircle className="h-4 w-4" aria-hidden /> نکنید
              </h3>
              <ul className="mt-3 list-disc space-y-1.5 pe-5 text-sm leading-6 text-foreground">
                <li>هگز خام در کامپوننت\u200cها — تک\u200cمنبع tokens.ts است</li>
                <li>کهربایی به\u200cعنوان رنگ متن روی زمینه روشن (کنتراست متن ~۱.۹:۱)</li>
                <li>بیش از ~۵٪ سطح صفحه کهربایی</li>
                <li>آینه\u200cکردن لوگو، تصاویر و ساعت — فقط آیکون\u200cهای جهت\u200cدار</li>
              </ul>
            </div>
          </div>
        </Section>
      </div>

      <p className="mt-12 rounded-xl border bg-muted/50 p-4 text-xs leading-6 text-muted-foreground">
        OMEGA ∞ v2 — Wave 1 · تک\u200cمنبع: <code className="font-mono" dir="ltr">src/design/tokens.ts</code> ·
        همگام با <code className="font-mono" dir="ltr">src/app/globals.css</code> ·
        گیت: <code className="font-mono" dir="ltr">bun run check:contrast</code> ·
        دارایی برند: <code className="font-mono" dir="ltr">design-system/assets/brand/</code> ·
        تصمیم D-006: نمای داخلی hash-route.
      </p>
    </div>
  );
}
