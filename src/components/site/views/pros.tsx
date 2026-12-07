"use client";

/**
 * OMEGA ∞ v3 — Wave 4 tranche 1: PROS DIRECTORY REBUILD
 * (fate matrix: pros = Rebuild — the FIND stage surface).
 *
 * The flat listing page becomes the Wave 3 editorial language: paper hero on
 * the Datum Grid with the static H1 as the LCP element, a compact 8-stage
 * journey rail where FIND carries the single amber datum, numbered
 * DatumSections (۰۱ filters, ۰۲ results) and a final CTA band on
 * bg-brand-deep. Results loading uses the CardSkeletonGrid (viewport-tall
 * CLS pattern from the Wave 3 closeout), not a bare spinner.
 *
 * All data behavior preserved verbatim: URL param sync (city/q/category deep
 * links from category pages and header search), the /api/pros query shape,
 * pagination, the memoized content-visibility card grid and the breadcrumb
 * JSON-LD. Trust copy is honest by construction: the page describes the
 * verification process; the badge on each card is the per-row truth
 * (v3 NODE 2.2a — never a fabricated badge).
 *
 * All color via tokens (src/design/tokens.ts ↔ globals.css). No brand hex.
 */

import { useState, useCallback, useMemo } from "react";
import {
  Search, SlidersHorizontal, SearchX, ChevronLeft, ClipboardList, Layers3, PhoneCall,
} from "lucide-react";
import {
  Breadcrumbs, JsonLd, breadcrumbJsonLd, EmptyState, DatumSection, CardSkeletonGrid,
} from "@/components/site/shared";
import { ProCard } from "@/components/site/cards";
import { useBootstrap } from "@/components/site/bootstrap-context";
import { useFetch } from "@/components/site/use-fetch";
import { CategoryCascader } from "@/components/site/category-cascader";
import { CitySelect } from "@/components/site/city-select";
import { FilterTabs } from "@/components/site/filter-tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useRoute } from "@/lib/router";
import { toFa } from "@/lib/format";
import type { ProCardData } from "@/lib/types";

// ------------------------------------------------- journey rail (compact)
// The 8-stage journey from the home rebuild, compressed to a rail. The current
// stage (FIND) carries the single amber datum — same language as LevelRail.
const JOURNEY_FA = [
  "کشف", "برنامه‌ریزی", "یافتن", "مقایسه", "درخواست", "ارتباط", "مدیریت", "تکمیل",
] as const;
const FIND_STAGE = 2;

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

export default function ProsList() {
  const route = useRoute();
  const { data: boot, loading: bootLoading } = useBootstrap();

  const [type, setType] = useState("all");
  const [category, setCategory] = useState("all");
  const [city, setCity] = useState("all");
  const [rating, setRating] = useState("0");
  const [q, setQ] = useState("");
  const [appliedQ, setAppliedQ] = useState("");
  const [page, setPage] = useState(1);

  const cityParam = route.query.get("city");
  const qParam = route.query.get("q");
  const categoryParam = route.query.get("category");

  // sync route query params (city/category from category pages, q from header) —
  // React-approved render-phase pattern; null = first pass, apply immediately
  const [synced, setSynced] = useState<{ city: string | null; q: string | null; category: string | null } | null>(null);
  if (synced === null || synced.city !== cityParam || synced.q !== qParam || synced.category !== categoryParam) {
    setSynced({ city: cityParam, q: qParam, category: categoryParam });
    if (cityParam) setCity(cityParam);
    if (qParam) { setQ(qParam); setAppliedQ(qParam); }
    if (categoryParam) { setCategory(categoryParam); setPage(1); }
  }

  const url = `/api/pros?type=${type}&category=${category === "all" ? "" : category}&city=${city === "all" ? "" : city}&rating=${rating}&q=${encodeURIComponent(appliedQ)}&page=${page}`;
  const { data, loading } = useFetch<{ items: ProCardData[]; total: number; page: number; pageSize: number }>(url);

  const doSearch = useCallback(() => {
    setAppliedQ(q);
    setPage(1);
  }, [q]);

  const clearFilters = useCallback(() => {
    setType("all");
    setCategory("all");
    setCity("all");
    setRating("0");
    setQ("");
    setAppliedQ("");
    setPage(1);
  }, []);

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;
  const cityName = city !== "all" ? boot?.cities.find((c) => c.slug === city)?.name : null;
  const resultsLoading = loading || bootLoading;

  // Memoized card rows: while `data` is unchanged the grid JSX keeps its
  // reference, so typing in the search box or toggling filters does not
  // re-render the 12 ProCards below. ProCard lives in cards.tsx (outside this
  // view's file domain), so each card is wrapped here with
  // content-visibility:auto — below-fold cards skip style/layout/paint until
  // scrolled near. `contain-intrinsic-size:auto H` remembers the real height
  // after first paint, preventing scrollbar shift.
  const resultsGrid = useMemo(
    () =>
      data && data.items.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.items.map((p) => (
            <div key={p.id} className="[content-visibility:auto] [contain-intrinsic-size:auto_320px]">
              <ProCard pro={p} />
            </div>
          ))}
        </div>
      ) : null,
    [data],
  );

  return (
    <div className="pb-4">
      <JsonLd data={breadcrumbJsonLd([{ label: "خانه", href: "/" }, { label: "متخصصان" }])} />

      {/* breadcrumb bar on paper, above the hero band */}
      <div className="mx-auto max-w-7xl px-4 pt-4 pb-3">
        <Breadcrumbs items={[{ label: "خانه", href: "/" }, { label: "متخصصان" }]} />
      </div>

      {/* ------------------------------- editorial paper hero (LCP = static H1) */}
      <section className="relative overflow-hidden border-b border-hairline">
        <div className="absolute inset-0 bg-datum-grid opacity-60" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-4 py-12 md:py-16">
          <p className="datum-point w-fit text-xs font-bold text-muted-foreground">
            مرحلهٔ ۰۳ سفر هشت‌مرحله‌ای — FIND · یافتن
          </p>
          <h1 className="mt-4 text-3xl font-black leading-[1.4] text-foreground md:text-5xl md:leading-[1.35]">
            متخصصان و فروشندگان ساختمان
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-8 text-muted-foreground">
            پروفایل‌های این فهرست پیش از انتشار بازبینی می‌شوند؛ نشان{" "}
            <strong className="font-extrabold text-foreground">«تأییدشده»</strong> روی هر کارت یعنی هویت و مدارک
            صاحب کار بررسی شده است. با فیلترها، نتیجه را به شهر و تخصص خود محدود کنید.
          </p>

          {/* journey rail — FIND carries the amber datum */}
          <div className="mt-8 border-y border-hairline py-4">
            <JourneyRail current={FIND_STAGE} />
          </div>

          {!resultsLoading && (
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-full border bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground">
                {toFa(data?.total ?? 0)} متخصص و فروشنده
              </span>
              <span className="rounded-full border bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground">
                {toFa(boot?.cities.length ?? 0)} شهر تحت پوشش
              </span>
              <span className="rounded-full border bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground">
                بازبینی هویت و مدارک پیش از انتشار
              </span>
            </div>
          )}
        </div>
      </section>

      {/* ------------------------------- ۰۱ · filters */}
      <DatumSection
        index={1}
        title="جستجو و فیلترها"
        subtitle="نوع، شهر و دسته‌بندی پنج‌سطحی را انتخاب کنید یا مستقیم جستجو کنید"
        action={
          <a href="#/request" className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline">
            <PhoneCall className="h-4 w-4" aria-hidden />
            ثبت درخواست رایگان
          </a>
        }
      >
        <div className="rounded-xl border bg-card p-4 shadow-soft md:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-bold text-muted-foreground">
              <SlidersHorizontal className="h-4 w-4" aria-hidden />
              فیلترها
            </div>
            <FilterTabs
              value={type}
              onValueChange={(v) => { setType(v); setPage(1); }}
              options={[
                { value: "all", label: "همه" },
                { value: "service", label: "خدمات" },
                { value: "material", label: "مصالح" },
              ]}
              ariaLabel="نوع متخصص"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground" htmlFor="f-city">شهر</label>
              <CitySelect
                id="f-city"
                value={city}
                onValueChange={(v) => { setCity(v); setPage(1); }}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground" htmlFor="f-rating">حداقل امتیاز</label>
              <Select value={rating} onValueChange={(v) => { setRating(v); setPage(1); }}>
                <SelectTrigger id="f-rating" className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">بدون محدودیت</SelectItem>
                  <SelectItem value="3">۳ ستاره و بالاتر</SelectItem>
                  <SelectItem value="4">۴ ستاره و بالاتر</SelectItem>
                  <SelectItem value="4.5">۴٫۵ ستاره و بالاتر</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          {/* 5-level cascading category filter */}
          <div className="mt-3 border-t pt-3">
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
              دسته‌بندی ۵ سطحی (بخش تا تخصص)
            </label>
            <CategoryCascader
              key={type}
              idPrefix="f-cat"
              type={type === "service" || type === "material" ? type : undefined}
              value={category === "all" ? "" : category}
              onChange={(slug) => { setCategory(slug || "all"); setPage(1); }}
            />
          </div>
          <div className="mt-3 flex gap-2">
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && doSearch()}
              placeholder="جستجو در نام کسب‌وکار، بیو یا دسته..."
              aria-label="جستجوی متخصص"
            />
            <Button onClick={doSearch} className="shrink-0 bg-primary hover:bg-primary/90">
              <Search className="h-4 w-4" aria-hidden />
              <span className="hidden sm:inline">جستجو</span>
            </Button>
          </div>
        </div>
      </DatumSection>

      {/* ------------------------------- ۰۲ · results */}
      <DatumSection
        index={2}
        title={cityName ? `نتایج — ${cityName}` : "نتایج جستجو"}
        className="pt-2 md:pt-4"
      >
        <section aria-live="polite">
          <p className="mb-4 text-sm text-muted-foreground">
            {resultsLoading ? "در حال جستجو..." : `${toFa(data?.total ?? 0)} نتیجه یافت شد`}
          </p>
          {resultsLoading ? (
            <CardSkeletonGrid count={6} />
          ) : resultsGrid ? (
            <>
              {resultsGrid}
              {totalPages > 1 && (
                <nav className="mt-8 flex items-center justify-center gap-2" aria-label="صفحه‌بندی">
                  <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                    قبلی
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    صفحه {toFa(page)} از {toFa(totalPages)}
                  </span>
                  <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                    بعدی
                  </Button>
                </nav>
              )}
            </>
          ) : (
            <>
              <EmptyState
                icon={<SearchX className="h-10 w-10" aria-hidden />}
                title="نتیجه‌ای یافت نشد"
                description="فیلترها را تغییر دهید یا جستجوی دیگری امتحان کنید؛ یا درخواست خود را ثبت کنید تا متخصصان مناسب با شما تماس بگیرند."
              />
              <div className="mt-4 flex flex-wrap justify-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={clearFilters}
                  className="h-auto rounded-xl bg-card px-4 py-2.5 text-sm font-bold hover:border-primary hover:bg-transparent hover:text-primary has-[>svg]:px-4"
                >
                  پاک کردن فیلترها
                </Button>
                <Button
                  asChild
                  size="sm"
                  className="h-auto rounded-xl bg-accent px-4 py-2.5 text-sm font-extrabold text-accent-foreground hover:bg-accent/90 has-[>svg]:px-4"
                >
                  <a href="#/request">
                    <ClipboardList className="size-4" aria-hidden />
                    ثبت درخواست رایگان
                  </a>
                </Button>
              </div>
            </>
          )}
        </section>
      </DatumSection>

      {/* ------------------------------- final CTA band */}
      <section className="pb-16 pt-2">
        <div className="mx-auto max-w-7xl px-4">
          <div className="relative overflow-hidden rounded-3xl bg-brand-deep px-6 py-12 shadow-soft-lg">
            <div className="absolute inset-0 bg-datum-grid-dark" aria-hidden />
            <div className="relative flex flex-col items-center justify-between gap-6 text-center md:flex-row md:text-start">
              <div>
                <h2 className="text-2xl font-extrabold text-white md:text-3xl">
                  متخصص موردنظر را پیدا نکردید؟
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-8 text-white/85 md:text-base">
                  درخواست خود را ثبت کنید؛ متخصصان تأییدشدهٔ همان تخصص در شهر شما تماس می‌گیرند. ثبت درخواست برای کارفرما رایگان است.
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-stretch gap-3 sm:flex-row">
                <Button
                  asChild
                  className="h-auto rounded-xl bg-accent px-6 py-3 text-base font-extrabold text-accent-foreground shadow-lg transition-transform hover:scale-[1.03] hover:bg-accent/90 has-[>svg]:px-6"
                >
                  <a href="#/request">
                    <ClipboardList className="size-5" aria-hidden />
                    ثبت درخواست رایگان
                  </a>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="h-auto rounded-xl border-white/30 bg-transparent px-6 py-3 text-base font-bold text-white hover:border-white/60 hover:bg-white/10 hover:text-white has-[>svg]:px-6"
                >
                  <a href="#/services">
                    <Layers3 className="size-5" aria-hidden />
                    جستجو از دسته‌بندی
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
