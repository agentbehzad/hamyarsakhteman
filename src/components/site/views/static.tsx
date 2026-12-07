"use client";

import { HardHat, Phone, Mail, MapPin, HandCoins, ShieldCheck, Target, MessageCircle, Info, ChevronLeft, ClipboardList } from "lucide-react";
import { Breadcrumbs, JsonLd, breadcrumbJsonLd, SectionHeading, Spinner, EmptyState, DatumSection, CardSkeletonGrid } from "@/components/site/shared";
import { useBootstrap } from "@/components/site/bootstrap-context";
import { useFetch } from "@/components/site/use-fetch";
import { money, toFa } from "@/lib/format";
import Link, { useRoute } from "@/lib/router";
import { buildCategoryIndex, categoryHref } from "@/lib/taxonomy";
import { SITE_SLOGAN } from "@/lib/constants";
import { useState, useMemo, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { maskPhone } from "@/lib/format";
import { CategoryCascader, CategoryPathSummary } from "@/components/site/category-cascader";
import { CitySelect } from "@/components/site/city-select";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { BUDGET_RANGES, TYPE_LABELS } from "@/lib/constants";
import type { ProDetailData } from "@/lib/types";

// ================================================================ About
export function AboutView() {
  const { data } = useBootstrap();
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Breadcrumbs items={[{ label: "خانه", href: "/" }, { label: "درباره ما" }]} />
      <JsonLd data={breadcrumbJsonLd([{ label: "خانه", href: "/" }, { label: "درباره ما" }])} />
      <header className="rounded-2xl bg-secondary px-6 py-10 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-white">
          <HardHat className="h-7 w-7" aria-hidden />
        </span>
        <h1 className="mt-4 text-2xl font-bold text-secondary-foreground md:text-3xl">درباره همیارساختمان</h1>
        <p className="mt-2 font-medium text-primary">{SITE_SLOGAN}</p>
      </header>

      <section className="py-8 leading-8 text-foreground/90">
        <p>
          <strong>همیارساختمان</strong> یک دایرکتوری محلی خدمات ساختمانی و مصالح است که از شهر تکاب شروع شده و قرار است گام‌به‌گام به شهرهای همجوار و کل کشور گسترش پیدا کند. ما خودمان پیمانکار نیستیم؛ نقش ما این است که کارفرما و متخصص را شفاف، امن و سریع به هم برسانند.
        </p>
        <p className="mt-4">
          ایده پلتفرم از یک تجربه ساده متولد شد: پیدا کردن یک بازساز قابل اعتماد در شهر کوچک، معمولاً به «سؤال از آشناها» ختم می‌شود؛ روشی که هم محدود است و هم قابل ارزیابی نیست. ما همین فرایند را برای همه شهروندان قابل استفاده، قابل مقایسه و قابل اعتماد کردیم: پروفایل تأییدشده، نمونه‌کار واقعی، امتیاز از سفارش‌های واقعی و کد پیگیری برای هر درخواست.
        </p>
        <h2 className="mt-8 text-xl font-bold">مدل درآمد شفاف</h2>
        <p className="mt-2">
          ثبت درخواست برای کارفرما <strong>رایگان</strong> است. درآمد ما فقط <strong>کمیسیون ثابت از متخصص</strong> است که پس از موفقیت سفارش محاسبه می‌شود و مبلغ آن در صفحه کمیسیون برای همه قابل مشاهده است. هیچ پرداخت آنلاینی وجود ندارد؛ توافق مالی شما مستقیم و بر پایه قرارداد کتبی با مجری است.
        </p>
        <h2 className="mt-8 text-xl font-bold">ارزش‌های ما</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border bg-card p-5">
            <ShieldCheck className="h-6 w-6 text-primary" aria-hidden />
            <h3 className="mt-2 font-bold">اعتماد</h3>
            <p className="mt-1 text-sm leading-7 text-muted-foreground">هیچ پروفایلی بدون بررسی مدارک منتشر نمی‌شود و هر نظر قبل از انتشار بررسی می‌شود.</p>
          </div>
          <div className="rounded-xl border bg-card p-5">
            <Target className="h-6 w-6 text-primary" aria-hidden />
            <h3 className="mt-2 font-bold">شفافیت</h3>
            <p className="mt-1 text-sm leading-7 text-muted-foreground">کمیسیون مشخص، شماره ماسک تا ثبت درخواست، کد پیگیری برای هر تماس.</p>
          </div>
          <div className="rounded-xl border bg-card p-5">
            <HandCoins className="h-6 w-6 text-primary" aria-hidden />
            <h3 className="mt-2 font-bold">سادگی</h3>
            <p className="mt-1 text-sm leading-7 text-muted-foreground">بدون اپ اضافه، بدون چت پیچیده؛ تماس و واتساپ، همان چیزی که بازار واقعی با آن کار می‌کند.</p>
          </div>
        </div>
        <h2 className="mt-8 text-xl font-bold">مسیر پیش‌رو</h2>
        <p className="mt-2">
          فاز اول ما تکاب است؛ با تأیید متخصصان محلی و ساخت محتوای واقعی برای هر «خدمت × شهر». فاز دوم، میاندوآب، مهاباد، بوکان و ارومیه است و در ادامه، استان‌های دیگر. امروز {toFa(data.stats.prosCount)} متخصص تأییدشده و {toFa(data.stats.leadsCount)} درخواست ثبت‌شده در پلتفرم داریم.
        </p>
      </section>
    </div>
  );
}

// ================================================================ Contact
export function ContactView() {
  const { data } = useBootstrap();
  const s = data.settings;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Breadcrumbs items={[{ label: "خانه", href: "/" }, { label: "تماس با ما" }]} />
      <JsonLd data={breadcrumbJsonLd([{ label: "خانه", href: "/" }, { label: "تماس با ما" }])} />
      <h1 className="text-2xl font-bold md:text-3xl">تماس با ما</h1>
      <p className="mt-2 text-sm leading-7 text-muted-foreground md:text-base">
        برای گزارش تخلف، مشکل فنی یا همکاری با ما از راه‌های زیر در تماس باشید. برای سفارش خدمات از صفحه متخصص‌ها «درخواست تماس» بزنید.
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {s.site_phone && (
          <a href={`tel:${s.site_phone}`} className="rounded-xl border bg-card p-6 text-center shadow-sm transition-shadow hover:shadow-md">
            <Phone className="mx-auto h-7 w-7 text-primary" aria-hidden />
            <h2 className="mt-3 font-bold">تماس تلفنی</h2>
            <p className="mt-1 text-sm text-muted-foreground" dir="ltr">{toFa(s.site_phone)}</p>
            <p className="mt-1 text-xs text-muted-foreground">شنبه تا پنجشنبه، ۸ تا ۱۷</p>
          </a>
        )}
        {s.site_email && (
          <a href={`mailto:${s.site_email}`} className="rounded-xl border bg-card p-6 text-center shadow-sm transition-shadow hover:shadow-md">
            <Mail className="mx-auto h-7 w-7 text-primary" aria-hidden />
            <h2 className="mt-3 font-bold">ایمیل</h2>
            <p className="mt-1 text-sm text-muted-foreground" dir="ltr">{s.site_email}</p>
            <p className="mt-1 text-xs text-muted-foreground">پاسخ تا ۲۴ ساعت کاری</p>
          </a>
        )}
        {s.site_whatsapp && (
          <a href={`https://wa.me/${s.site_whatsapp.replace(/^0/, "98")}`} target="_blank" rel="noopener noreferrer" className="rounded-xl border bg-card p-6 text-center shadow-sm transition-shadow hover:shadow-md">
            <MessageCircle className="mx-auto h-7 w-7 text-emerald-600" aria-hidden />
            <h2 className="mt-3 font-bold">واتساپ</h2>
            <p className="mt-1 text-sm text-muted-foreground" dir="ltr">{toFa(s.site_whatsapp)}</p>
          </a>
        )}
        {s.site_address && (
          <div className="rounded-xl border bg-card p-6 text-center shadow-sm md:col-span-3">
            <MapPin className="mx-auto h-7 w-7 text-primary" aria-hidden />
            <h2 className="mt-3 font-bold">آدرس دفتر</h2>
            <p className="mt-1 text-sm text-muted-foreground">{s.site_address}</p>
          </div>
        )}
      </div>

      <div className="mt-6 flex items-start gap-2 rounded-xl bg-secondary p-4 text-sm leading-7 text-secondary-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        <p>
          توجه: همیارساختمان هیچ پرداخت آنلاینی دریافت نمی‌کند. اگر کسی به اسم همیارساختمان از شما پول خواست، آن را گزارش دهید.
        </p>
      </div>
    </div>
  );
}

// ================================================================ Pricing
export function PricingView() {
  const { data, loading } = useBootstrap();

  // commission rows: only nodes with an explicit commissionRate (level-2 branches)
  const rows = useMemo(() => {
    if (!data.categories.length) return [];
    const idx = buildCategoryIndex(data.categories);
    return data.categories
      .filter((c) => c.commissionRate > 0)
      .map((c) => {
        const anc = idx.ancestorsOf.get(c.id) ?? [];
        return {
          cat: c,
          path: anc.map((a) => a.name).join(" ← ") || "بخش اصلی",
          href: categoryHref(c, { idx }),
        };
      });
  }, [data.categories]);

  const services = rows.filter((r) => r.cat.type === "service");
  const materials = rows.filter((r) => r.cat.type === "material");

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Breadcrumbs items={[{ label: "خانه", href: "/" }, { label: "کمیسیون و تعرفه" }]} />
      <JsonLd data={breadcrumbJsonLd([{ label: "خانه", href: "/" }, { label: "کمیسیون و تعرفه" }])} />
      <header className="mb-8 text-center">
        <h1 className="text-2xl font-bold md:text-3xl">کمیسیون شفاف؛ بدون هزینه پنهان</h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-muted-foreground md:text-base">
          ثبت درخواست برای کارفرما همیشه رایگان است. متخصص‌ها فقط پس از هر سفارش موفق، کمیسیون ثابتِ دسته خود را می‌پردازند؛ مبلغ دقیق هر دسته در جدول زیر مشخص است.
        </p>
      </header>

      <section className="mb-8 grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <h2 className="font-bold">۱. درخواست ثبت می‌شود</h2>
          <p className="mt-2 text-sm leading-7 text-muted-foreground">کارفرما روی پروفایل متخصص «درخواست تماس» می‌زند و کد پیگیری شش‌رقمی می‌گیرد.</p>
        </div>
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <h2 className="font-bold">۲. کار انجام می‌شود</h2>
          <p className="mt-2 text-sm leading-7 text-muted-foreground">متخصص تماس می‌گیرد، بازدید و قیمت می‌دهد و کار را انجام می‌دهد. وضعیت سفارش در پنل ثبت می‌شود.</p>
        </div>
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <h2 className="font-bold">۳. کمیسیون تسویه می‌شود</h2>
          <p className="mt-2 text-sm leading-7 text-muted-foreground">برای سفارش موفق، مبلغ کمیسیون دسته مربوطه بین متخصص و همیارساختمان تسویه می‌شود — کارت‌به‌کارت، بدون درگاه.</p>
        </div>
      </section>

      <h2 className="mb-4 text-xl font-bold">جدول کمیسیون هر شاخه (تومان به ازای هر سفارش موفق)</h2>
      {loading ? (
        <Spinner />
      ) : (
        <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
          <Table>
            <TableHeader className="bg-muted">
              <TableRow className="hover:bg-muted/50">
                <TableHead className="h-auto px-4 py-3 text-start font-bold whitespace-normal">شاخه (مسیر در ساختار ۵ سطحی)</TableHead>
                <TableHead className="h-auto px-4 py-3 text-start font-bold whitespace-normal">نوع</TableHead>
                <TableHead className="h-auto px-4 py-3 text-start font-bold whitespace-normal">کمیسیون هر سفارش</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[...services, ...materials].map(({ cat, path, href }) => (
                <TableRow key={cat.id}>
                  <TableCell className="px-4 py-3 whitespace-normal">
                    <Link href={href} className="font-medium hover:text-primary">
                      {cat.name}
                    </Link>
                    <span className="block text-xs text-muted-foreground">{path}</span>
                  </TableCell>
                  <TableCell className="px-4 py-3 whitespace-normal text-muted-foreground">{TYPE_LABELS[cat.type]}</TableCell>
                  <TableCell className="px-4 py-3 whitespace-normal font-bold text-primary">{money(cat.commissionRate)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <div className="mt-8 rounded-xl bg-secondary p-6 text-sm leading-7 text-secondary-foreground">
        <p className="font-bold">سؤال‌های پرتکرار</p>
        <p className="mt-2">— کارفرما چقدر پرداخت می‌کند؟ صفر. هیچ‌وقت.</p>
        <p>— کمیسیون چطور پرداخت می‌شود؟ کارت‌به‌کارت پس از موفقیت سفارش؛ دفترچه صورتحساب در پنل متخصص ثبت می‌شود.</p>
        <p>— اگر سفارش به نتیجه نرسید؟ برای سفارش‌های «ناموفق» هیچ کمیسیونی تعلق نمی‌گیرد.</p>
      </div>

      <div className="mt-8 text-center">
        <Button asChild className="h-auto rounded-xl px-6 py-3 font-bold has-[>svg]:px-6">
          <Link href="/register-pro">متخصص هستید؟ ثبت‌نام کنید</Link>
        </Button>
      </div>
    </div>
  );
}

// ================================================================ Request (lead form)
/**
 * OMEGA ∞ v3 — Wave 5 tranche 1: REQUEST ENGINE REBUILD
 * (fate matrix: request = Rebuild — the REQUEST stage surface).
 *
 * The plain form becomes the Waves 3–4 editorial language: paper hero on the
 * Datum Grid with the static H1 as the LCP element, a compact 8-stage journey
 * rail where REQUEST carries the single amber datum, numbered DatumSections
 * (۰۱ کارفرما · ۰۲ خدمت و شهر · ۰۳ توضیح و ثبت) and the tracking-code
 * issuance moment as an amber datum plate with honest CONNECT-stage
 * expectations (free for the employer, no online payment, keep the code for
 * the review). Loading uses the viewport-tall shell (CLS pattern, Wave 3
 * closeout).
 *
 * All data behavior preserved verbatim: deep links (#/request?pro=… from the
 * profile CTA, #/request?category=…&city=… from category pages), the
 * /api/leads payload (Zod contract + rate limit live server-side, untouched),
 * the six-digit tracking code and the /dashboard/leads handoff.
 */

const JOURNEY_FA = [
  "کشف", "برنامه‌ریزی", "یافتن", "مقایسه", "درخواست", "ارتباط", "مدیریت", "تکمیل",
] as const;
const REQUEST_STAGE = 4;

function JourneyRail({ current }: { current: number }) {
  return (
    <ol
      className="flex flex-wrap items-center gap-y-2.5"
      aria-label={`سفر هشت‌مرحله‌ای ساختمان — ایستگاه فعلی: ${JOURNEY_FA[current]}`}
    >
      {JOURNEY_FA.map((label, i) => (
        <li key={label} className="flex items-center">
          {i > 0 && (
            <ChevronLeft
              className={`mx-2 h-3.5 w-3.5 ${
                i - 1 === current || i === current ? "text-accent/70" : "text-muted-foreground/40"
              }`}
              aria-hidden
            />
          )}
          <span className="flex items-center gap-1.5">
            <span
              aria-hidden
              className={`flex h-6 w-6 items-center justify-center rounded-md text-[10px] font-black ${
                i === current
                  ? "bg-accent text-accent-foreground"
                  : "border bg-card text-muted-foreground"
              }`}
            >
              {toFa(i + 1)}
            </span>
            <span
              className={`text-[11px] font-bold md:text-xs ${
                i === current ? "text-foreground" : "text-muted-foreground"
              }`}
            >
              {label}
            </span>
          </span>
        </li>
      ))}
    </ol>
  );
}

/** Honest CONNECT-stage expectations, shown at the issuance moment. */
const CONNECT_STEPS = [
  {
    title: "تماس متخصص",
    body: "متخصص به شماره‌ای که وارد کردید تماس می‌گیرد؛ بگویید «از همیارساختمان تماس می‌گیرم» و کد پیگیری را بخوانید.",
  },
  {
    title: "بازدید و قیمت",
    body: "پس از تماس، بازدید و برآورد قیمت مستقیم با مجری انجام می‌شود؛ توافق مالی با قرارداد کتبی است.",
  },
  {
    title: "ثبت نظر با کد",
    body: "پس از پایان کار، با همین کد پیگیری در پنل خود نظر ثبت کنید؛ نظرات پیش از انتشار بررسی می‌شوند.",
  },
] as const;

export function RequestView() {
  return <RequestFormInner />;
}

function RequestFormInner() {
  const { loading: bootLoading } = useBootstrap();
  const route = useRoute();
  const proSlug = route.query.get("pro");
  const categoryParam = route.query.get("category");
  const cityParam = route.query.get("city");
  const { data: proData } = useFetch<{ pro: ProDetailData }>(proSlug ? `/api/pros/${proSlug}` : null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [description, setDescription] = useState("");
  const [budget, setBudget] = useState<string>("");
  // Deep links: the URL is the single source of truth. On full page loads the
  // hydration render resolves useRoute with the server snapshot (path "/",
  // empty query), so any mirrored useState(categoryParam) captures null — the
  // old mount-init and render/effect re-sync patterns both raced against it.
  // Instead: derive the effective selection from the route, and let an
  // explicit user pick override it (picked wins until a new deep link
  // arrives). `pro` needs no state — the prefill card reads the route render
  // directly.
  const [pickedCategory, setPickedCategory] = useState<string | null>(null);
  const [pickedCity, setPickedCity] = useState<string | null>(null);
  const categorySlug = pickedCategory ?? categoryParam ?? "";
  const citySlug = pickedCity ?? cityParam ?? "takab";
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    trackingCode: string; proTitle: string; proPhoneMasked: string; categoryName: string; cityName: string;
  } | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!proSlug && !categorySlug) {
      toast.error("دسته خدمت را انتخاب کنید");
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post<{
        trackingCode: string; proTitle: string; proPhoneMasked: string; categoryName: string; cityName: string;
      }>("/api/leads", {
        ...(proSlug ? { proSlug } : { categorySlug, citySlug }),
        name,
        phone,
        description,
        budgetRange: budget || null,
      });
      setResult(res);
      toast.success("درخواست شما ثبت شد");
      window.scrollTo(0, 0);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "خطا در ثبت درخواست");
    } finally {
      setSubmitting(false);
    }
  };

  // ---- success: the tracking-code issuance moment
  if (result) {
    return (
      <div className="pb-16">
        <div className="mx-auto max-w-7xl px-4 pt-4 pb-3">
          <Breadcrumbs items={[{ label: "خانه", href: "/" }, { label: "ثبت درخواست تماس" }]} />
        </div>

        <section className="relative overflow-hidden border-b border-hairline">
          <div className="absolute inset-0 bg-datum-grid opacity-60" aria-hidden />
          <div className="relative mx-auto max-w-7xl px-4 py-12 md:py-14">
            <p className="datum-point w-fit text-xs font-bold text-muted-foreground">
              مرحلهٔ ۰۵ سفر هشت‌مرحله‌ای — REQUEST · ثبت شد
            </p>
            <h1 className="mt-4 text-3xl font-black leading-[1.4] text-foreground md:text-4xl md:leading-[1.35]">
              درخواست شما ثبت شد
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-8 text-muted-foreground">
              متخصص <strong className="font-extrabold text-foreground">{result.proTitle}</strong> به‌زودی با شما تماس می‌گیرد.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {result.categoryName && (
                <span className="rounded-full border bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground">
                  خدمت: {result.categoryName}
                </span>
              )}
              {result.cityName && (
                <span className="rounded-full border bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground">
                  شهر: {result.cityName}
                </span>
              )}
              <span className="rounded-full border bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground">
                برای کارفرما رایگان
              </span>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-3xl px-4">
          <div className="mt-6 rounded-3xl border bg-card px-6 py-8 text-center shadow-soft-lg md:px-10">
            <p className="text-sm font-medium text-muted-foreground">کد پیگیری شما</p>
            <p
              className="mt-3 inline-block rounded-xl bg-accent px-8 py-4 text-4xl font-black tracking-widest text-accent-foreground"
              dir="ltr"
            >
              {toFa(result.trackingCode)}
            </p>
            <div className="mt-8 grid gap-4 text-start md:grid-cols-3">
              {CONNECT_STEPS.map((step, i) => (
                <div key={step.title} className="rounded-xl border bg-background p-4">
                  <p className="flex items-center gap-2 text-sm font-extrabold text-foreground">
                    <span
                      aria-hidden
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-accent text-[10px] font-black text-accent-foreground"
                    >
                      {toFa(i + 1)}
                    </span>
                    {step.title}
                  </p>
                  <p className="mt-2 text-xs leading-6 text-muted-foreground">{step.body}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 rounded-xl bg-secondary p-4 text-start text-sm leading-7 text-secondary-foreground">
              <p><strong>نکته مهم:</strong> موقع تماس به متخصص بگویید «از همیارساختمان تماس می‌گیرم، کد پیگیری {toFa(result.trackingCode)}».</p>
              <p className="mt-1">شماره متخصص در پروفایل ماسک بود؛ پس از ثبت درخواست، در پنل شما کامل نمایش داده می‌شود.</p>
              <p className="mt-1">کد پیگیری را تا پایان کار نگه دارید؛ برای ثبت نظر و پیگیری لازم است.</p>
            </div>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
              <Button asChild className="h-auto rounded-xl px-5 py-2.5 font-bold has-[>svg]:px-5">
                <Link href="/dashboard/leads">
                  <ClipboardList className="size-4" aria-hidden />
                  مشاهده درخواست‌های من
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-auto rounded-xl px-5 py-2.5 font-medium has-[>svg]:px-5 dark:bg-transparent">
                <Link href="/">بازگشت به خانه</Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // ---- form
  return (
    <div className="pb-16">
      <div className="mx-auto max-w-7xl px-4 pt-4 pb-3">
        <Breadcrumbs items={[{ label: "خانه", href: "/" }, { label: "ثبت درخواست تماس" }]} />
      </div>

      {/* ------------------------------- editorial paper hero (LCP = static H1) */}
      <section className="relative overflow-hidden border-b border-hairline">
        <div className="absolute inset-0 bg-datum-grid opacity-60" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-4 py-12 md:py-16">
          <p className="datum-point w-fit text-xs font-bold text-muted-foreground">
            مرحلهٔ ۰۵ سفر هشت‌مرحله‌ای — REQUEST · درخواست
          </p>
          <h1 className="mt-4 text-3xl font-black leading-[1.4] text-foreground md:text-5xl md:leading-[1.35]">
            ثبت درخواست تماس
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-8 text-muted-foreground">
            فرم را پر کنید تا کد پیگیری شش‌رقمی بگیرید؛ متخصصِ همان تخصص با شما تماس می‌گیرد.
            ثبت درخواست برای کارفرما <strong className="font-extrabold text-foreground">رایگان</strong> است
            و هیچ پرداخت آنلاینی وجود ندارد.
          </p>

          <div className="mt-8 border-y border-hairline py-4">
            <JourneyRail current={REQUEST_STAGE} />
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <span className="rounded-full border bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground">
              ثبت درخواست رایگان
            </span>
            <span className="rounded-full border bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground">
              کد پیگیری شش‌رقمی برای هر درخواست
            </span>
            <span className="rounded-full border bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground">
              کمیسیون فقط از متخصص، پس از سفارش موفق
            </span>
          </div>
        </div>
      </section>

      {bootLoading ? (
        <section
          className="mx-auto max-w-7xl px-4 py-10 min-h-screen"
          aria-live="polite"
          aria-label="در حال بارگذاری فرم"
        >
          <CardSkeletonGrid count={3} />
        </section>
      ) : (
        <form onSubmit={submit}>
          {/* ۰۱ · کارفرما */}
          <DatumSection
            index={1}
            title="مشخصات کارفرما"
            subtitle="متخصص دقیقاً به همین شماره تماس می‌گیرد"
            className="pt-10 md:pt-12"
          >
            <div className="rounded-xl border bg-card p-4 shadow-soft md:p-5">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label htmlFor="req-name" className="mb-1.5 block text-sm font-medium">نام و نام خانوادگی <span className="text-destructive">*</span></label>
                  <Input
                    id="req-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="مثال: علی محمدی"
                    required
                    minLength={2}
                  />
                </div>
                <div>
                  <label htmlFor="req-phone" className="mb-1.5 block text-sm font-medium">شماره موبایل <span className="text-destructive">*</span></label>
                  <Input
                    id="req-phone"
                    type="tel"
                    inputMode="numeric"
                    className="ltr-digits"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="09121234567"
                    required
                  />
                  <p className="mt-1 text-xs text-muted-foreground">با اعداد انگلیسی وارد کنید؛ متخصص دقیقاً به این شماره تماس می‌گیرد.</p>
                </div>
              </div>
            </div>
          </DatumSection>

          {/* ۰۲ · خدمت و شهر */}
          <DatumSection
            index={2}
            title={proSlug ? "متخصص انتخاب‌شده" : "خدمت موردنیاز و شهر پروژه"}
            subtitle={proSlug ? "درخواست شما مستقیم به این متخصص اعلام می‌شود" : "دسته را از ساختار پنج‌سطحی انتخاب کنید"}
            className="pt-2 md:pt-4"
          >
            {proSlug ? (
              <div className="rounded-xl border bg-card p-4 shadow-soft md:p-5">
                {proData ? (
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary font-bold text-secondary-foreground">
                      {proData.pro.title.charAt(0)}
                    </span>
                    <div className="flex-1">
                      <p className="font-bold">{proData.pro.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {proData.pro.categoryName} · {proData.pro.cityName} · امتیاز {toFa(proData.pro.ratingAvg.toFixed(1))}
                      </p>
                    </div>
                    <span className="rounded-lg bg-secondary px-3 py-1.5 text-xs" dir="ltr">
                      {maskPhone(proData.pro.phoneMasked)}
                    </span>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">در حال دریافت اطلاعات متخصص...</p>
                )}
              </div>
            ) : (
              <div className="rounded-xl border bg-card p-4 shadow-soft md:p-5">
                <div className="mb-1.5 text-sm font-medium">
                  دسته‌بندی ۵ سطحی <span className="text-destructive">*</span>
                  <span className="ms-2 text-xs font-normal text-muted-foreground">بخش ← شاخه ← دسته ← گروه خدمت ← تخصص</span>
                </div>
                <CategoryCascader
                  idPrefix="req"
                  value={categorySlug}
                  onChange={(slug) => setPickedCategory(slug || null)}
                />
                <div className="mt-2">
                  <CategoryPathSummary slug={categorySlug} />
                </div>
                <div className="mt-4 border-t pt-4">
                  <label className="mb-1.5 block text-sm font-medium" htmlFor="req-city">شهر پروژه</label>
                  {/* Location selector (Wave 2 t2): single-choice CitySelect — no
                      "همه" option, cities come from the bootstrap context. */}
                  <CitySelect
                    id="req-city"
                    value={citySlug}
                    onValueChange={(v) => setPickedCity(v || null)}
                    includeAll={false}
                    placeholder="شهر پروژه"
                  />
                </div>
              </div>
            )}
          </DatumSection>

          {/* ۰۳ · توضیح و ثبت */}
          <DatumSection
            index={3}
            title="توضیح پروژه و ثبت درخواست"
            subtitle="هرچه دقیق‌تر بنویسید، برآورد متخصص دقیق‌تر می‌شود"
            className="pt-2 md:pt-4"
          >
            <div className="rounded-xl border bg-card p-4 shadow-soft md:p-5">
              <div>
                <label htmlFor="req-desc" className="mb-1.5 block text-sm font-medium">توضیح نیاز شما <span className="text-destructive">*</span></label>
                <Textarea
                  id="req-desc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="مثال: بازسازی آشپزخانه ۱۲ متری، تعویض کابینت و کاشی؛ محل: تکاب، خیابان امام"
                  rows={4}
                  required
                  minLength={10}
                />
              </div>
              <div className="mt-4">
                <label className="mb-1.5 block text-sm font-medium" htmlFor="req-budget">بازه بودجه (اختیاری)</label>
                <Select value={budget} onValueChange={setBudget}>
                  <SelectTrigger id="req-budget" className="w-full"><SelectValue placeholder="انتخاب بازه" /></SelectTrigger>
                  <SelectContent>
                    {BUDGET_RANGES.map((b) => (
                      <SelectItem key={b} value={b}>{b}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button
                type="submit"
                disabled={submitting || bootLoading}
                className="mt-6 w-full bg-accent py-3 text-base font-bold text-accent-foreground hover:bg-accent/90"
              >
                {submitting ? "در حال ثبت..." : "ثبت درخواست و دریافت کد پیگیری"}
              </Button>
              <p className="mt-3 text-center text-xs text-muted-foreground">
                با ثبت درخواست، همیارساختمان شماره شما را به همین متخصص اعلام می‌کند. هیچ پرداختی لازم نیست.
              </p>
            </div>
          </DatumSection>
        </form>
      )}
    </div>
  );
}
