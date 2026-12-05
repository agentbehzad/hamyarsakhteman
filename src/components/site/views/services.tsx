"use client";

import { useMemo } from "react";
import { PhoneCall, ClipboardList, HelpCircle, ChevronLeft, Layers3 } from "lucide-react";
import { toFa } from "@/lib/format";
import {
  Breadcrumbs, CategoryIcon, JsonLd, faqJsonLd, breadcrumbJsonLd,
  SectionHeading, Spinner, EmptyState,
  LevelStepper, PageHero, MotionSection, CardSkeletonGrid,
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
const LEVEL_STEPS_FA = ["۱. بخش", "۲. شاخه", "۳. دسته", "۴. گروه خدمت", "۵. تخصص"];

// ---------------------------------------------------------------- shared small pieces
function CategoryLink({
  cat, children, className, idx,
}: { cat: PublicCategory; children: React.ReactNode; className?: string; idx?: CategoryIndex }) {
  const href = categoryHref(cat, idx ? { idx } : {});
  return <Link href={href} className={className}>{children}</Link>;
}

function ChildrenGrid({
  node, idx, directCounts, citySlug,
}: {
  node: PublicCategory;
  idx: CategoryIndex;
  directCounts: Map<string, number>;
  citySlug: string | null;
}) {
  const children = idx.childrenOf.get(node.id) ?? [];
  if (!children.length) return null;
  return (
    <MotionSection className="py-8">
      <SectionHeading
        title={<span>{levelLabel(Math.min(5, node.level + 1))}های زیرمجموعه «{node.name}»</span>}
        subtitle="برای رسیدن به تخصص دقیق، عمق ساختار را ادامه دهید"
      />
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
    </MotionSection>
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

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Breadcrumbs items={[{ label: "خانه", href: "/" }, { label: TITLES[type] }]} />

      <PageHero
        type={type}
        title={`${TITLES[type]} در تکاب و استان`}
        subtitle={
          <>
            ساختار دسته‌بندی ۵ سطحی همیارساختمان: از <strong className="font-extrabold text-white">بخش</strong> تا{" "}
            <strong className="font-extrabold text-white">تخصص</strong>. هر بخش را انتخاب کنید تا شاخه‌ها، دسته‌ها و در
            نهایت متخصصان همان تخصص را ببینید.
          </>
        }
        badge={<LevelStepper level={1} type={type} compact />}
      >
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {LEVEL_STEPS_FA.map((l, i) => (
            <span key={l} className="inline-flex items-center gap-2">
              {i > 0 && <ChevronLeft className="h-3.5 w-3.5 text-white/50" aria-hidden />}
              <span className="rounded-full border border-white/20 bg-white/12 px-3.5 py-1.5 text-xs font-bold text-white">
                {l}
              </span>
            </span>
          ))}
        </div>
      </PageHero>

      <MotionSection className="py-10">
        {loading ? (
          <Spinner />
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {sectors.map(({ root, children, idx, prosTotal }) => (
              <article
                key={root.id}
                className="card-lift flex flex-col overflow-hidden rounded-2xl border bg-card shadow-soft"
              >
                <div className="p-6 pb-4">
                  <div className="flex items-start gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                      <CategoryIcon icon={root.icon} className="h-6 w-6" />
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
                <div className="flex flex-wrap gap-2 border-t p-6 pt-4">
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
                      className="rounded-full bg-secondary px-3 py-1.5 text-xs font-bold text-secondary-foreground transition-colors hover:bg-secondary/70"
                    >
                      +{toFa(children.length - 6)} شاخه دیگر
                    </CategoryLink>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </MotionSection>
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

  if (loading) return <Spinner />;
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

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <JsonLd data={jsonLd} />
      <Breadcrumbs items={crumbs} />

      {/* level strip: stepper + quick meta chips */}
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <LevelStepper level={cat.level} type={type} />
        {!isLeaf && (
          <span className="rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
            {toFa(children.length)} زیرمجموعه
          </span>
        )}
        <span className="rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
          {prosLoading ? "…" : `${toFa(subtreeTotal)} متخصص در این شاخه`}
        </span>
      </div>

      {/* rich hero card */}
      <header
        className={`relative overflow-hidden rounded-2xl p-6 text-white shadow-soft-lg md:p-8 ${
          type === "material" ? "bg-materials-header" : "bg-primary"
        }`}
      >
        <div className="absolute inset-0 bg-grid-light" aria-hidden />
        <div className="relative flex items-start gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white/12 text-amber-300">
            <CategoryIcon icon={cat.icon} className="h-7 w-7" />
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="text-xl font-extrabold md:text-2xl">
              {cat.name}
              {city ? <span className="text-white/80"> در {city.name}</span> : null}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-white/85 md:text-base">
              {cat.description ||
                (isLeaf
                  ? `فهرست متخصصان تأییدشده ${cat.name} در شهرهای تحت پوشش همیارساختمان.`
                  : `این ${levelLabel(cat.level)} شامل ${toFa(children.length)} زیرمجموعه است؛ برای تخصص دقیق‌تر وارد عمق بعدی شوید.`)}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-bold">
                سطح {toFa(cat.level)} از ۵ — {levelLabel(cat.level)}
              </span>
              {!isLeaf && (
                <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-bold">
                  {toFa(children.length)} زیرمجموعه
                </span>
              )}
              <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-bold">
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
                  ثبت درخواست {cat.name}{city ? ` در ${city.name}` : ""}
                </a>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* children — descend the tree */}
      <ChildrenGrid node={cat} idx={idx} directCounts={directCounts} citySlug={citySlug} />

      {/* sibling navigation */}
      {!isLeaf && cat.parentId && (
        <nav className="flex flex-wrap items-center gap-2 text-sm" aria-label="دسته‌های هم‌سطح">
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
        </nav>
      )}

      {/* leaf: city picker */}
      {isLeaf && !citySlug && (
        <MotionSection className="py-8">
          <SectionHeading
            title={`${cat.name} در شهرهای تحت پوشش`}
            subtitle="شهر موردنظر را انتخاب کنید تا متخصصان و فروشندگان همان شهر نمایش داده شوند"
          />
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
        </MotionSection>
      )}

      {/* pros */}
      <MotionSection className="py-8">
        <SectionHeading
          title={`${type === "material" ? "فروشندگان" : "متخصصان"} ${cat.name}${city ? ` در ${city.name}` : ""}`}
          action={
            <a href={requestHref} className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline">
              <PhoneCall className="h-4 w-4" aria-hidden />
              درخواست تماس
            </a>
          }
        />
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
            title={`هنوز متخصصی برای ${cat.name}${city ? ` در ${city.name}` : ""} ثبت‌نام نکرده است`}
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
      </MotionSection>

      {/* unique intro (category × city content) */}
      <MotionSection className="py-8">
        <SectionHeading
          eyebrow="راهنمای تخصصی"
          title={`راهنمای ${cat.name}${city ? ` در ${city.name}` : ""}`}
        />
        {contentLoading ? (
          <Spinner />
        ) : (
          <div className="accent-top whitespace-pre-line rounded-2xl border bg-card p-6 leading-8 text-foreground/90 shadow-soft md:p-8">
            {content?.intro}
          </div>
        )}
      </MotionSection>

      {/* FAQ */}
      {faq.length > 0 && (
        <MotionSection className="pb-12">
          <SectionHeading
            title={
              <span className="inline-flex items-center gap-2">
                <HelpCircle className="h-5 w-5 text-primary" aria-hidden />
                سؤالات متداول — {cat.name}{city ? ` در ${city.name}` : ""}
              </span>
            }
          />
          <Accordion type="single" collapsible className="rounded-2xl border bg-card px-5 shadow-soft">
            {faq.map((f, i) => (
              <AccordionItem key={i} value={`faq-${i}`}>
                <AccordionTrigger className="text-right text-sm font-bold md:text-base">{f.q}</AccordionTrigger>
                <AccordionContent className="text-sm leading-7 text-muted-foreground">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </MotionSection>
      )}
    </div>
  );
}
