"use client";

import { useState, useCallback, useMemo } from "react";
import { Search, SlidersHorizontal, SearchX } from "lucide-react";
import { Breadcrumbs, JsonLd, breadcrumbJsonLd, Spinner, EmptyState } from "@/components/site/shared";
import { ProCard } from "@/components/site/cards";
import { useBootstrap } from "@/components/site/bootstrap-context";
import { useFetch } from "@/components/site/use-fetch";
import { CategoryCascader } from "@/components/site/category-cascader";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useRoute } from "@/lib/router";
import { toFa } from "@/lib/format";
import type { ProCardData } from "@/lib/types";

export default function ProsList() {
  const route = useRoute();
  const { data: bootstrap, loading: bootLoading } = useBootstrap();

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

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  // Memoized card rows: while `data` is unchanged the grid JSX keeps its
  // reference, so typing in the search box or toggling filters does not
  // re-render the 12 ProCards below. No TanStack virtualization: the API is
  // server-paginated at pageSize=12 (≤24), so virtualization adds nothing.
  // ProCard lives in cards.tsx (outside this view's file domain), so each
  // card is wrapped here with content-visibility:auto — below-fold cards
  // skip style/layout/paint until scrolled near. The wrapper becomes the
  // grid item; ProCard's own `h-full` fills it, so visuals are unchanged.
  // `contain-intrinsic-size:auto H` remembers the real height after first
  // paint, preventing scrollbar shift.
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
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Breadcrumbs items={[{ label: "خانه", href: "/" }, { label: "متخصصان" }]} />
      <JsonLd data={breadcrumbJsonLd([{ label: "خانه", href: "/" }, { label: "متخصصان" }])} />

      <header className="mb-6">
        <h1 className="text-2xl font-bold md:text-3xl">فهرست متخصصان و فروشندگان</h1>
        <p className="mt-2 text-sm text-muted-foreground md:text-base">
          همه متخصصان این فهرست از نظر هویت و مدارک تأیید شده‌اند. با فیلترها نتیجه را محدود کنید.
        </p>
      </header>

      {/* Filters */}
      <div className="rounded-xl border bg-card p-4 shadow-sm">
        <div className="mb-3 flex items-center gap-2 text-sm font-bold text-muted-foreground">
          <SlidersHorizontal className="h-4 w-4" aria-hidden />
          فیلترها
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground" htmlFor="f-type">نوع</label>
            <Select value={type} onValueChange={(v) => { setType(v); setPage(1); }}>
              <SelectTrigger id="f-type" className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">همه</SelectItem>
                <SelectItem value="service">خدمات</SelectItem>
                <SelectItem value="material">مصالح</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground" htmlFor="f-city">شهر</label>
            <Select value={city} onValueChange={(v) => { setCity(v); setPage(1); }}>
              <SelectTrigger id="f-city" className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">همه شهرها</SelectItem>
                {bootstrap.cities.map((c) => (
                  <SelectItem key={c.id} value={c.slug}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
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

      {/* Results */}
      <section className="py-6" aria-live="polite">
        <p className="mb-4 text-sm text-muted-foreground">
          {loading ? "در حال جستجو..." : `${toFa(data?.total ?? 0)} نتیجه یافت شد`}
        </p>
        {loading || bootLoading ? (
          <Spinner />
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
          <EmptyState
            icon={<SearchX className="h-10 w-10" aria-hidden />}
            title="نتیجه‌ای یافت نشد"
            description="فیلترها را تغییر دهید یا جستجوی دیگری امتحان کنید."
          />
        )}
      </section>
    </div>
  );
}
