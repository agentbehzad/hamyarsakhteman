"use client";

/**
 * OMEGA ∞ v2 — Wave 3 tranche 2: SERVICES HUB REBUILD + CATEGORY PAGE ENHANCE
 * (fate matrix: services/materials hub = Rebuild, category tree pages = Enhance).
 *
 * Hub: the gradient PageHero is replaced by the Wave 3 editorial language —
 * paper hero on the Datum Grid (LCP = the H1), a 5-level datum rail where the
 * current level carries the single amber signal, numbered DatumSections and a
 * final CTA band on bg-brand-deep. Adds ItemList JSON-LD for the sectors.
 *
 * Category page: keeps every data/SEO behavior (strict tree walk + legacy
 * fallback, JSON-LD set, request deep link, pros fetch) and adopts the same
 * architecture: full-bleed teal hero band with the amber level plate, datum
 * rail, and per-page numbered sections. The old duplicated chip strip above
 * the hero is consolidated into the hero itself.
 *
 * All color via tokens (src/design/tokens.ts ↔ globals.css). No brand hex.
 */

import { useMemo } from "react";
import { PhoneCall, ClipboardList, ChevronLeft, Layers3, ArrowLeft } from "lucide-react";
import { toFa } from "@/lib/format";
import {
  Breadcrumbs, CategoryIcon, JsonLd, faqJsonLd, breadcrumbJsonLd,
  Spinner, EmptyState, DatumSection, LEVEL_LABELS_FA, CardSkeletonGrid,
} from "@/components/site/shared";
import { CategoryCard, ProCard } from "@/components/site/cards";
import { useBootstrap } from "@/components/site/bootstrap-context";
import { useFetch } from "@/components/site/use-fetch";
import { useRoute } from "@/lib/router";
import Link from "@/lib/router";
import { Button } from "@/components/ui/button";
import {
  buildCategoryIndex, resolveCategoryPath, categoryHref, subtreeProCount, levelLabel,
  type CategoryIndex,
} from "@/lib/taxonomy";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from "@/components/ui/accordion";
import type { PublicCategory, ProCardData, CityCategoryContentData } from "@/lib/types";

const BASES = { service: "/services", material: "/materials" } as const;
const TITLES = { service: "خدمات ساختمانی", material: "مصالح ساختمانی" } as const;
const LEVELS = [1, 2, 3, 4, 5] as const;

// ---------------------------------------------------------------- shared small pieces
function CategoryLink({
  cat, children, className, idx, ariaLabel,
}: {
  cat: PublicCategory;
  children: React.ReactNode;
  className?: string;
  idx?: CategoryIndex;
  ariaLabel?: string;
}) {
  const href = categoryHref(cat, idx ? { idx } : {});
  return <Link href={href} className={className} ariaLabel={ariaLabel}>{children}</Link>;
}

/**
 * The 5-level taxonomy rail — editorial replacement for pill steppers.
 * The current level carries the single amber datum (plate + bold label).
 * tone="dark" adapts the neutral steps for use inside teal hero bands.
 */
function LevelRail({ current, tone = "light" }: { current: number; tone?: "light" | "dark" }) {
  const dark = tone === "dark";
  return (
    <ol
      className="flex flex-wrap items-center gap-y-3"
      aria-label={`سطح ${toFa(current)} از ۵ — ${LEVEL_LABELS_FA[current] ?? ""}`}
    >
      {LEVELS.map((lv, i) => (
        <li key={lv} className="flex items-center">
          {i > 0 && (
            <ChevronLeft
              className={`mx-2.5 h-4 w-4 ${dark ? "text-white/40" : "text-muted-foreground/40"}`}
              aria-hidden
            />
          )}
          <span className="flex items-center gap-2">
            <span
              aria-hidden
              className={`flex h-7 w-7 items-center justify-center rounded-md text-xs font-black ${
                lv === current
                  ? "bg-accent text-accent-foreground"
                  : dark
                    ? "border border-white/25 bg-white/10 text-white/75"
                    : "border bg-card text-muted-foreground"
              }`}
            >
              {toFa(lv)}
            </span>
            <span
              className={`text-xs font-bold ${
                lv === current
                  ? dark ? "text-white" : "text-foreground"
                  : dark ? "text-white/60" : "text-muted-foreground"
              }`}
            >
              {LEVEL_LABELS_FA[lv]}
            </span>
          </span>
        </li>
      ))}
    </ol>
  );
}

/** Hub sector meta chip label for the subtree pro count. */
function hubProsChipLabel(prosTotal: number): string {
  return prosTotal > 0 ? `${toFa(prosTotal)} متخصص` : "در حال تکمیل";
}

// ---------------------------------------------------------------- Hub (/services or /materials) — sectors overview
export function ServicesHub({ type = "service" }: { type?: "service" | "material" }) {
  const { data, loading } = useBootstrap();

  const sectors = useMemo(() => {
    if (!data.categories.length) return [];
    const filtered = data.categories.filter((c) => c.type === type);
    const idx = buildCategoryIndex(filtered);
    const directCounts = new Map<string, number>();
    for (const cc of data.categoryCounts ?? []) directCounts.set(cc.categoryId, cc.count);
    return idx.roots.map((root) => ({
      root,
      children: idx.childrenOf.get(root.id) ?? [],
      idx,
      prosTotal: subtreeProCount(idx, root, directCounts),
    }));
  }, [data.categories, data.categoryCounts, type]);

  // SEO: sector roots as an ItemList (mirrors the category page's child list).
  const hubLd = useMemo(() => {
    if (!sectors.length) return null;
    return {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: TITLES[type],
      itemListElement: sectors.map(({ root, idx }, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: root.name,
        url: `https://hamyarsakhteman.ir${categoryHref(root, { idx })}`,
      })),
    };
  }, [sectors, type]);

  const isMaterial = type === "material";

  return (
    <div className="pb-4">
      {hubLd && <JsonLd data={hubLd} />}

      {/* breadcrumb bar on paper, above the hero band */}
      <div className="mx-auto max-w-7xl px-4 pt-4 pb-3">
        <Breadcrumbs items={[{ label: "خانه", href: "/" }, { label: TITLES[type] }]} />
      </div>

      {/* ------------------------------- editorial paper hero (LCP = H1) */}
      <section className="relative overflow-hidden border-b border-hairline">
        <div className="absolute inset-0 bg-datum-grid opacity-60" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-4 py-12 md:py-16">
          <p className="datum-point w-fit text-xs font-bold text-muted-foreground">
            ساختار دسته‌بندی پنج‌سطحی همیارساختمان
          </p>
          <h1 className="mt-4 text-3xl font-black leading-[1.4] text-foreground md:text-5xl md:leading-[1.35]">
            {TITLES[type]} در تکاب و استان
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-8 text-muted-foreground">
            از <strong className="font-extrabold text-foreground">بخش</strong> تا{" "}
            <strong className="font-extrabold text-foreground">تخصص</strong> — هر بخش را انتخاب کنید تا شاخه‌ها،
            دسته‌ها و در نهایت متخصصان همان تخصص را ببینید.
          </p>

          {/* level rail — current level = ۱ carries the amber datum */}
          <div className="mt-8 border-y border-hairline py-4">
            <LevelRail current={1} />
          </div>

          {!loading && sectors.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-full border bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground">
                {toFa(sectors.length)} بخش اصلی
              </span>
              <span className="rounded-full border bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground">
                {toFa(data.cities.length)} شهر تحت پوشش
              </span>
              <span className="rounded-full border bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground">
                {isMaterial ? "فروشندگان مصالح تأییدشده" : "متخصصان تأییدشده"}
              </span>
            </div>
          )}
        </div>
      </section>

      {/* ------------------------------- ۰۱ · sectors */}
      <DatumSection
        index={1}
        title={`بخش‌های ${TITLES[type]}`}
        subtitle="هر بخش را باز کنید تا شاخه‌ها و تخصص‌های زیرمجموعه را ببینید"
        action={
          <a href="#/request" className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline">
            <PhoneCall className="h-4 w-4" aria-hidden />
            ثبت درخواست رایگان
          </a>
        }
      >
        {loading ? (
          <Spinner />
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {sectors.map(({ root, children, idx, prosTotal }) => (
              <article
                key={root.id}
                className="card-lift flex flex-col overflow-hidden rounded-2xl border bg-card shadow-soft hover:border-primary/30 hover:shadow-soft-lg"
              >
                <div className="p-6 pb-4">
                  <div className="flex items-start gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                      <CategoryIcon icon={root.icon} className="h-6 w-6" aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h2 className="font-extrabold text-foreground">
                        <CategoryLink cat={root} idx={idx} className="transition-colors hover:text-primary">
                          {root.name}
                        </CategoryLink>
                      </h2>
                      {root.description && (
                        <p className="mt-1 line-clamp-2 text-sm leading-6 text-muted-foreground">
                          {root.description}
                        </p>
                      )}
                    </div>
                    <CategoryLink
                      cat={root}
                      idx={idx}
                      className="shrink-0 rounded-full p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-primary"
                      ariaLabel={`${root.name} — ورود به شاخه‌ها`}
                    >
                      <ArrowLeft className="h-4 w-4" aria-hidden />
                    </CategoryLink>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="rounded-full bg-secondary px-3 py-1 text-xs font-bold text-secondary-foreground">
                      {toFa(children.length)} شاخه
                    </span>
                    <span className="rounded-full border px-3 py-1 text-xs font-medium text-muted-foreground">
                      {loading ? "…" : hubProsChipLabel(prosTotal)}
                    </span>
                  </div>
                </div>
                <div className="mt-auto flex flex-wrap gap-2 border-t p-6 pt-4">
                  {children.slice(0, 6).map((ch) => (
                    <CategoryLink
                      key={ch.id}
                      cat={ch}
                      idx={idx}
                      className="rounded-full border bg-background px-3 py-1.5 text-xs font-medium transition-colors hover:border-primary hover:text-primary"
                    >
                      {ch.name}
                    </CategoryLink>
                  ))}
                  {children.length > 6 && (
                    <CategoryLink
                      cat={root}
                      idx={idx}
                      className="rounded-full bg-secondary px-3 py-1.5 text-xs font-bold text-secondary-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
                    >
                      +{toFa(children.length - 6)} شاخه دیگر
                    </CategoryLink>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </DatumSection>

      {/* ------------------------------- final CTA band */}
      <section className="pb-16 pt-2">
        <div className="mx-auto max-w-7xl px-4">
          <div className="relative overflow-hidden rounded-3xl bg-brand-deep px-6 py-12 shadow-soft-lg">
            <div className="absolute inset-0 bg-datum-grid-dark" aria-hidden />
            <div className="relative flex flex-col items-center justify-between gap-6 text-center md:flex-row md:text-start">
              <div>
                <h2 className="text-2xl font-extrabold text-white md:text-3xl">
                  {isMaterial ? "مصالح موردنیاز را مستقیم از فروشندگان ببینید" : "در ۵ سطح، دقیقاً به تخصص موردنیاز برسید"}
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-8 text-white/85 md:text-base">
                  {isMaterial
                    ? "فروشندگان تأییدشده بازار مصالح را مرور کنید یا استعلام خود را ثبت کنید؛ پاسخ مستقیم از فروشنده همان شهر."
                    : "فرم کوتاه درخواست را پر کنید؛ متخصصان تأییدشده همان تخصص با شما تماس می‌گیرند. ثبت درخواست برای کارفرما رایگان است."}
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-stretch gap-3 sm:flex-row">
                <Button
                  asChild
                  className="h-auto rounded-xl bg-accent px-6 py-3 text-base font-extrabold text-accent-foreground shadow-lg transition-transform hover:scale-[1.03] hover:bg-accent/90 has-[>svg]:px-6"
                >
                  <a href="#/request">
                    <ClipboardList className="size-5" aria-hidden />
                    {isMaterial ? "ثبت استعلام" : "ثبت درخواست رایگان"}
                  </a>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="h-auto rounded-xl border-white/30 bg-transparent px-6 py-3 text-base font-bold text-white hover:border-white/60 hover:bg-white/10 hover:text-white has-[>svg]:px-6"
                >
                  <a href={isMaterial ? "#/market" : "#/pros"}>
                    <Layers3 className="size-5" aria-hidden />
                    {isMaterial ? "مرور بازار مصالح" : "دیدن متخصصان"}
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

// ---------------------------------------------------------------- Category tree page (depth 1..5, optional city)
export function CategoryTreePage({
  type, segments,
}: { type: "service" | "material"; segments: string[] }) {
  const { data, loading } = useBootstrap();
  const route = useRoute();
  const base = BASES[type];
  const citySlugs = useMemo(() => new Set(data.cities.map((c) => c.slug)), [data.cities]);

  const parsed = useMemo(() => {
    if (!data.categories.length) return null;
    const citySegs = segments.filter((s) => citySlugs.has(s));
    // canonical URLs carry the city as ?city=; legacy paths embed it as a segment
    const citySlug = route.query.get("city") ?? citySegs[0] ?? null;
    const pathSegs = segments.filter((s) => !citySlugs.has(s));
    if (!pathSegs.length) return null;

    const idx = buildCategoryIndex(data.categories.filter((c) => c.type === type));
    // 1) strict walk from the sector roots
    let res = resolveCategoryPath(idx, pathSegs);
    // 2) legacy fallback: first segment may be a deeper slug (old flat URLs
    //    like /services/bazsazi/takab) — resolve globally, then continue
    if (!res.node && pathSegs.length) {
      const first = idx.bySlug.get(pathSegs[0]);
      if (first) {
        let node = first;
        let ok = true;
        for (const seg of pathSegs.slice(1)) {
          const next = (idx.childrenOf.get(node.id) ?? []).find((c) => c.slug === seg);
          if (!next) { ok = false; break; }
          node = next;
        }
        if (ok) res = { node, consumed: pathSegs.length };
      }
    }
    return { node: res.node, citySlug, idx, resolvedAll: res.consumed === pathSegs.length };
  }, [data.categories, segments, type, citySlugs, route.query]);

  const cat = parsed?.node ?? null;
  const citySlug = parsed?.citySlug ?? null;
  const city = citySlug ? data.cities.find((c) => c.slug === citySlug) : null;

  const { data: prosData, loading: prosLoading } = useFetch<{ items: ProCardData[]; total: number }>(
    cat ? `/api/pros?category=${cat.slug}&type=${type}${citySlug ? `&city=${citySlug}` : ""}` : null
  );
  const { data: content, loading: contentLoading } = useFetch<CityCategoryContentData>(
    cat ? `/api/content?category=${cat.slug}&city=${citySlug ?? "takab"}` : null
  );

  const directCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const cc of data.categoryCounts ?? []) m.set(cc.categoryId, cc.count);
    return m;
  }, [data.categoryCounts]);

  // Per-page sheet numbering — conditional sections never leave gaps.
  const sectionNo = useMemo(() => {
    const map: Record<string, number> = {};
    if (!parsed?.node) return map;
    const kids = (parsed.idx.childrenOf.get(parsed.node.id) ?? []).length;
    let i = 0;
    const add = (k: string) => { map[k] = ++i; };
    if (kids > 0) add("children");
    else if (!parsed.citySlug) add("cities");
    add("pros");
    add("guide");
    add("faq");
    return map;
  }, [parsed]);

  // Loading shell keeps the document at least viewport-tall so the sticky
  // footer never starts in view — the Spinner→content swap must not drag the
  // footer through the viewport (CLS fix: 1.45 → ~0).
  if (loading) {
    return (
      <div className="min-h-screen" aria-busy="true">
        <Spinner />
      </div>
    );
  }
  if (!parsed || !cat || !parsed.resolvedAll) {
    return <EmptyState title="دسته یافت نشد" description="آدرس واردشده معتبر نیست یا دسته حذف شده است." />;
  }

  const idx = parsed.idx;
  const ancestors = idx.ancestorsOf.get(cat.id) ?? [];
  const children = idx.childrenOf.get(cat.id) ?? [];
  const isLeaf = children.length === 0;
  const faq = content?.faq ?? [];
  const pros = prosData?.items ?? [];
  const subtreeTotal = prosData?.total ?? pros.length;

  const crumbs = [
    { label: "خانه", href: "/" },
    { label: TITLES[type], href: base },
    ...ancestors.map((c) => ({ label: c.name, href: categoryHref(c, { idx }) })),
    { label: cat.name, href: categoryHref(cat, { idx, city: citySlug }) },
    ...(city ? [{ label: city.name }] : []),
  ];

  // -------------------------------------------------------------- JSON-LD
  const jsonLd: object[] = [breadcrumbJsonLd(crumbs)];
  if (isLeaf && faq.length) jsonLd.push(faqJsonLd(faq));
  if (isLeaf && pros.length) {
    const cityForSchema = city?.name ?? "تکاب";
    if (type === "material") {
      jsonLd.push({
        "@context": "https://schema.org",
        "@type": "ItemList",
        itemListElement: pros.slice(0, 10).map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: {
            "@type": "Product",
            name: `${cat.name} — ${p.title}`,
            description: p.bio || `${p.title}؛ فروشنده تأییدشده ${cat.name} در ${cityForSchema}`,
            brand: { "@type": "Brand", name: p.title },
            areaServed: cityForSchema,
          },
        })),
      });
    } else {
      jsonLd.push({
        "@context": "https://schema.org",
        "@type": "Service",
        name: `${cat.name} در ${cityForSchema}`,
        serviceType: cat.name,
        description: content?.intro
          ? content.intro.slice(0, 160)
          : `متخصصان تأییدشده ${cat.name} در ${cityForSchema} با نظرات واقعی`,
        provider: { "@type": "Organization", name: "همیارساختمان", url: "https://hamyarsakhteman.ir" },
        areaServed: { "@type": "City", name: cityForSchema },
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: `${cat.name} در ${cityForSchema}`,
          itemListElement: pros.slice(0, 10).map((p, i) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: `${cat.name} — ${p.title}`,
              description: p.bio || `${p.title}؛ متخصص تأییدشده ${cat.name} در ${cityForSchema}`,
              provider: {
                "@type": "LocalBusiness",
                name: p.title,
                url: `https://hamyarsakhteman.ir/pros/${p.slug}`,
              },
              areaServed: { "@type": "City", name: cityForSchema },
            },
            position: i + 1,
          })),
        },
      });
    }
  } else if (!isLeaf && children.length) {
    jsonLd.push({
      "@context": "https://schema.org",
      "@type": "ItemList",
      itemListElement: children.slice(0, 20).map((ch, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: ch.name,
        url: `https://hamyarsakhteman.ir${categoryHref(ch, { idx })}`,
      })),
    });
  }

  const requestHref = `#/request?category=${cat.slug}${citySlug ? `&city=${citySlug}` : ""}`;
  const citySuffix = city ? ` در ${city.name}` : "";

  return (
    <div className="pb-4">
      <JsonLd data={jsonLd} />

      {/* breadcrumb bar on paper, above the hero band */}
      <div className="mx-auto max-w-7xl px-4 pt-4 pb-3">
        <Breadcrumbs items={crumbs} />
      </div>

      {/* ------------------------------- full-bleed teal hero band */}
      <section
        className={`relative overflow-hidden border-b border-hairline ${
          type === "material" ? "bg-materials-header" : "bg-primary"
        }`}
      >
        <div className="absolute inset-0 bg-datum-grid-dark" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-4 py-10 md:py-14">
          <div className="flex items-start gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
              <CategoryIcon icon={cat.icon} className="h-7 w-7" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="datum-point w-fit text-xs font-bold text-white/75">
                {LEVEL_LABELS_FA[cat.level]} · سطح {toFa(cat.level)} از ۵
              </p>
              <h1 className="mt-2 text-2xl font-black leading-[1.45] text-white md:text-3xl md:leading-[1.4]">
                {cat.name}
                {city ? <span className="text-white/80"> در {city.name}</span> : null}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-white/85 md:text-base">
                {cat.description ||
                  (isLeaf
                    ? `فهرست متخصصان تأییدشده ${cat.name} در شهرهای تحت پوشش همیارساختمان.`
                    : `این ${levelLabel(cat.level)} شامل ${toFa(children.length)} زیرمجموعه است؛ برای تخصص دقیق‌تر وارد عمق بعدی شوید.`)}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {!isLeaf && (
                  <span className="rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-bold text-white">
                    {toFa(children.length)} زیرمجموعه
                  </span>
                )}
                <span className="rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-bold text-white">
                  {prosLoading ? "…" : `${toFa(subtreeTotal)} متخصص در این شاخه`}
                </span>
              </div>
              <div className="mt-5">
                <Button
                  asChild
                  className="h-auto rounded-xl bg-accent px-5 py-2.5 text-sm font-extrabold text-accent-foreground shadow-cta hover:bg-accent/90 has-[>svg]:px-5"
                >
                  <a href={requestHref}>
                    <ClipboardList className="size-4" aria-hidden />
                    ثبت درخواست {cat.name}{citySuffix}
                  </a>
                </Button>
              </div>
              <div className="mt-6 border-t border-white/15 pt-4">
                <LevelRail current={cat.level} tone="dark" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* children — descend the tree */}
      {children.length > 0 && (
        <DatumSection
          index={sectionNo.children}
          title={`${levelLabel(Math.min(5, cat.level + 1))}های زیرمجموعه «${cat.name}»`}
          subtitle="برای رسیدن به تخصص دقیق، عمق ساختار را ادامه دهید"
        >
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {children.map((ch) => (
              <CategoryCard
                key={ch.id}
                cat={ch}
                basePath={ch.type === "material" ? "/materials" : "/services"}
                count={subtreeProCount(idx, ch, directCounts)}
                idx={idx}
                citySlug={citySlug}
                childCount={(idx.childrenOf.get(ch.id) ?? []).length}
              />
            ))}
          </div>
        </DatumSection>
      )}

      {/* sibling navigation — quiet rail under the children */}
      {!isLeaf && cat.parentId && (
        <nav className="mx-auto max-w-7xl px-4 pb-2" aria-label="دسته‌های هم‌سطح">
          <div className="flex flex-wrap items-center gap-2 text-sm border-t border-hairline pt-5">
            <span className="text-sm text-muted-foreground">{levelLabel(cat.level)}های هم‌سطح:</span>
            {(idx.childrenOf.get(cat.parentId) ?? [])
              .filter((s) => s.id !== cat.id)
              .slice(0, 8)
              .map((s) => (
                <CategoryLink
                  key={s.id}
                  cat={s}
                  idx={idx}
                  className="rounded-full border bg-card px-3 py-1.5 text-xs font-medium transition-colors hover:border-primary hover:text-primary"
                >
                  {s.name}
                </CategoryLink>
              ))}
          </div>
        </nav>
      )}

      {/* leaf: city picker */}
      {isLeaf && !citySlug && (
        <DatumSection
          index={sectionNo.cities}
          title={`${cat.name} در شهرهای تحت پوشش`}
          subtitle="شهر موردنظر را انتخاب کنید تا متخصصان و فروشندگان همان شهر نمایش داده شوند"
        >
          <div className="flex flex-wrap gap-2">
            {data.cities.map((c) => (
              <Link
                key={c.id}
                href={categoryHref(cat, { idx, city: c.slug })}
                className="rounded-full border bg-card px-4 py-2 text-sm font-medium transition-colors hover:border-primary hover:text-primary"
              >
                {cat.name} در {c.name}
              </Link>
            ))}
          </div>
        </DatumSection>
      )}

      {/* pros */}
      <DatumSection
        index={sectionNo.pros}
        title={`${type === "material" ? "فروشندگان" : "متخصصان"} ${cat.name}${citySuffix}`}
        action={
          <a href={requestHref} className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline">
            <PhoneCall className="h-4 w-4" aria-hidden />
            درخواست تماس
          </a>
        }
      >
        {prosLoading ? (
          <CardSkeletonGrid count={6} />
        ) : pros.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {pros.map((p) => (
              <ProCard key={p.id} pro={p} />
            ))}
          </div>
        ) : (
          <EmptyState
            title={`هنوز متخصصی برای ${cat.name}${citySuffix} ثبت‌نام نکرده است`}
            description="درخواست خود ثبت کنید؛ به محض تأیید متخصص، تماس گرفته می‌شود یا از دسته‌های مشابه استفاده کنید."
          />
        )}
        {subtreeTotal > pros.length && (
          <div className="mt-6 text-center">
            <Button
              asChild
              variant="outline"
              className="h-auto rounded-xl bg-card px-5 py-2.5 text-sm font-bold hover:border-primary hover:bg-transparent hover:text-primary has-[>svg]:px-5"
            >
              <a href={`#/pros?category=${cat.slug}${citySlug ? `&city=${citySlug}` : ""}`}>
                <Layers3 className="size-4" aria-hidden />
                مشاهده همه {toFa(subtreeTotal)} متخصص این شاخه
              </a>
            </Button>
          </div>
        )}
      </DatumSection>

      {/* unique intro (category × city content) */}
      <DatumSection
        index={sectionNo.guide}
        title={`راهنمای ${cat.name}${citySuffix}`}
        subtitle="راهنمای تخصصی برای انتخاب درست و پرسیدن پرسش‌های درست"
      >
        {contentLoading ? (
          <Spinner />
        ) : (
          <div className="accent-top whitespace-pre-line rounded-2xl border bg-card p-6 leading-8 text-foreground/90 shadow-soft md:p-8">
            {content?.intro}
          </div>
        )}
      </DatumSection>

      {/* FAQ */}
      {faq.length > 0 && (
        <DatumSection
          index={sectionNo.faq}
          title={`پرسش‌های متداول — ${cat.name}${citySuffix}`}
          className="pb-16"
        >
          <Accordion type="single" collapsible className="rounded-2xl border bg-card px-5 shadow-soft">
            {faq.map((f, i) => (
              <AccordionItem key={i} value={`faq-${i}`}>
                <AccordionTrigger className="text-start text-sm font-bold md:text-base">{f.q}</AccordionTrigger>
                <AccordionContent className="text-sm leading-7 text-muted-foreground">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </DatumSection>
      )}
    </div>
  );
}
