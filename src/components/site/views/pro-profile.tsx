"use client";

/**
 * OMEGA ∞ v3 — Wave 4 tranche 1: PRO-PROFILE ENHANCE (fate: Enhance).
 * Every data/SEO behavior is preserved verbatim (JSON-LD set, breadcrumbs,
 * request deep link, WhatsApp, masked phone). The Wave 3 editorial language
 * is adopted: viewport-tall loading shell (CLS pattern) and numbered
 * DatumSection headers with per-page numbering — conditional sections never
 * leave gaps. All color via tokens.
 */

import Image from "next/image";
import { useMemo, useState } from "react";
import {
  MapPin, Phone, Eye, BadgeCheck, ClipboardList, FileText, Info, Home,
} from "lucide-react";
import {
  Breadcrumbs, JsonLd, breadcrumbJsonLd, Spinner, EmptyState, StarRating, VerifiedBadge,
  DatumSection,
} from "@/components/site/shared";
import { PostCard } from "@/components/site/cards";
import { useBootstrap } from "@/components/site/bootstrap-context";
import { useFetch } from "@/components/site/use-fetch";
import { buildCategoryIndex, categoryHref } from "@/lib/taxonomy";
import { Button } from "@/components/ui/button";
import { maskPhone, toFa } from "@/lib/format";
import { formatJalali } from "@/lib/jalali";
import type { ProDetailData } from "@/lib/types";

export default function ProProfile({ slug }: { slug: string }) {
  const { data, loading, error } = useFetch<{ pro: ProDetailData }>(`/api/pros/${slug}`);
  const { data: bootstrap } = useBootstrap();

  const proType = data?.pro?.type;
  const proCatSlug = data?.pro?.categorySlug ?? null;
  const base = proType === "material" ? "/materials" : "/services";
  const categoryHrefResolved = useMemo(() => {
    if (!proCatSlug) return base;
    if (!bootstrap.categories.length) return `${base}/${proCatSlug}`;
    const idx = buildCategoryIndex(bootstrap.categories);
    const node = idx.bySlug.get(proCatSlug);
    return node ? categoryHref(node, { idx }) : `${base}/${proCatSlug}`;
  }, [bootstrap.categories, base, proCatSlug]);

  // Per-page sheet numbering — conditional sections never leave gaps.
  const sectionNo = useMemo(() => {
    const map: Record<string, number> = {};
    if (!data?.pro) return map;
    const p = data.pro;
    let i = 0;
    const add = (k: string) => { map[k] = ++i; };
    if (p.bioFull) add("bio");
    if (p.projects.length > 0) add("projects");
    add("reviews");
    if (p.relatedPosts.length > 0) add("related");
    return map;
  }, [data?.pro]);

  // Loading shell keeps the document at least viewport-tall so the sticky
  // footer never starts in view — the Spinner→content swap must not drag the
  // footer through the viewport (Wave 3 CLS pattern).
  if (loading) {
    return (
      <div className="min-h-screen" aria-busy="true">
        <Spinner />
      </div>
    );
  }
  if (error || !data?.pro) {
    return <EmptyState title="پروفایل یافت نشد" description="این متخصص در دسترس نیست یا حذف شده است." />;
  }
  const pro = data.pro;
  const crumbs = [
    { label: "خانه", href: "/" },
    { label: pro.type === "material" ? "مصالح" : "خدمات", href: base },
    { label: pro.categoryName, href: categoryHrefResolved },
    { label: pro.title },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <JsonLd
        data={[
          breadcrumbJsonLd(crumbs),
          {
            "@context": "https://schema.org",
            "@type": pro.type === "material" ? "Store" : "LocalBusiness",
            "@id": `https://hamyarsakhteman.ir/pros/${pro.slug}#business`,
            name: pro.title,
            description: pro.bioFull,
            url: `https://hamyarsakhteman.ir/pros/${pro.slug}`,
            address: {
              "@type": "PostalAddress",
              streetAddress: pro.address || "",
              addressLocality: pro.cityName,
              addressRegion: "آذربایجان غربی",
              addressCountry: "IR",
            },
            telephone: pro.phoneMasked,
            areaServed: { "@type": "City", name: pro.cityName },
            ...(pro.ratingCount > 0
              ? {
                  aggregateRating: {
                    "@type": "AggregateRating",
                    ratingValue: pro.ratingAvg,
                    reviewCount: pro.ratingCount,
                    bestRating: 5,
                    worstRating: 1,
                  },
                }
              : {}),
            ...(pro.reviews.length
              ? {
                  review: pro.reviews.slice(0, 5).map((r) => ({
                    "@type": "Review",
                    author: { "@type": "Person", name: r.userName },
                    datePublished: r.createdAt,
                    reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5, worstRating: 1 },
                    reviewBody: r.comment,
                  })),
                }
              : {}),
          },
          {
            "@context": "https://schema.org",
            "@type": "Service",
            "@id": `https://hamyarsakhteman.ir/pros/${pro.slug}#service`,
            name: `${pro.categoryName} در ${pro.cityName}`,
            serviceType: pro.categoryName,
            description: pro.bioFull || `${pro.title}؛ ارائه‌دهنده ${pro.categoryName} در ${pro.cityName}`,
            provider: { "@id": `https://hamyarsakhteman.ir/pros/${pro.slug}#business` },
            areaServed: { "@type": "City", name: pro.cityName },
            ...(pro.projects.length
              ? {
                  hasOfferCatalog: {
                    "@type": "OfferCatalog",
                    name: `نمونه‌کارهای ${pro.title}`,
                    itemListElement: pro.projects.slice(0, 5).map((p) => ({
                      "@type": "Offer",
                      itemOffered: { "@type": "Service", name: p.title, description: p.description },
                    })),
                  },
                }
              : {}),
          },
        ]}
      />

      <Breadcrumbs items={crumbs} />

      {/* Header card */}
      <div className="rounded-2xl border bg-card p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-secondary text-2xl font-bold text-secondary-foreground">
              {pro.title.charAt(0)}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold md:text-2xl">{pro.title}</h1>
                <VerifiedBadge />
              </div>
              <div className="mt-2">
                <StarRating rating={pro.ratingAvg} count={pro.ratingCount} size="lg" />
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-4 w-4" aria-hidden />
                  {pro.cityName}
                  {pro.address ? ` — ${pro.address}` : ""}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Eye className="h-4 w-4" aria-hidden />
                  {toFa(pro.viewCount)} بازدید
                </span>
                <span>عضویت از {formatJalali(pro.createdAt, "d MMMM yyyy")}</span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 flex-col gap-3 sm:items-end">
            {/* Masked phone */}
            <div className="rounded-xl border border-dashed border-amber-400 bg-amber-50 px-4 py-3">
              <div className="flex items-center gap-2 text-xs font-medium text-amber-700">
                <Phone className="h-3.5 w-3.5" aria-hidden />
                شماره تماس (ماسک‌شده)
              </div>
              <p className="mt-1 text-lg font-bold tracking-wider text-amber-900" dir="ltr">
                {pro.phoneMasked}
              </p>
              <p className="mt-1 text-[11px] leading-4 text-amber-700">
                برای مشاهده شماره کامل، درخواست تماس ثبت کنید.
              </p>
            </div>
            <Button
              asChild
              className="h-auto rounded-xl bg-accent px-6 py-3 font-bold text-accent-foreground shadow-sm transition-transform hover:scale-[1.02] hover:bg-accent has-[>svg]:px-6"
            >
              <a href={`#/request?pro=${pro.slug}`}>
                <ClipboardList className="size-5" aria-hidden />
                درخواست تماس
              </a>
            </Button>
            {pro.whatsapp && (
              <a
                href={`https://wa.me/${pro.whatsapp.replace(/^0/, "98")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium text-emerald-700 hover:underline"
              >
                گفتگو در واتساپ ↗
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Bio */}
      {pro.bioFull && (
        <DatumSection
          index={sectionNo.bio}
          title={`درباره ${pro.title}`}
        >
          <p className="accent-top whitespace-pre-line rounded-2xl border bg-card p-6 text-sm leading-8 text-foreground/90 shadow-soft md:p-8">
            {pro.bioFull}
          </p>
        </DatumSection>
      )}

      {/* Portfolio */}
      {pro.projects.length > 0 && (
        <DatumSection
          index={sectionNo.projects}
          title="نمونه‌کارها"
          subtitle="کارهای انجام‌شدهٔ واقعی — پیش و پس از اجرا"
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {pro.projects.map((p) => (
              <article key={p.id} className="overflow-hidden rounded-xl border bg-card shadow-sm">
                <div className="grid grid-cols-2 gap-px bg-border">
                  <div className="relative aspect-[4/3] bg-muted">
                    {p.beforeImage && (
                      <Image src={p.beforeImage} alt={`${p.title} — قبل`} fill sizes="(max-width: 768px) 50vw, 350px" className="object-cover" />
                    )}
                    <span className="absolute bottom-2 start-2 rounded-md bg-black/60 px-2 py-0.5 text-xs font-bold text-white">قبل</span>
                  </div>
                  <div className="relative aspect-[4/3] bg-muted">
                    {p.afterImage && (
                      <Image src={p.afterImage} alt={`${p.title} — بعد`} fill sizes="(max-width: 768px) 50vw, 350px" className="object-cover" />
                    )}
                    <span className="absolute bottom-2 end-2 rounded-md bg-emerald-700/80 px-2 py-0.5 text-xs font-bold text-white">بعد</span>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-bold">{p.title}</h3>
                  <p className="mt-1.5 text-sm leading-7 text-muted-foreground">{p.description}</p>
                </div>
              </article>
            ))}
          </div>
        </DatumSection>
      )}

      {/* Reviews */}
      <DatumSection
        index={sectionNo.reviews}
        title="نظرات کاربران"
        subtitle={pro.ratingCount > 0 ? `${toFa(pro.ratingCount)} نظر تأییدشده` : undefined}
      >
        {pro.reviews.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {pro.reviews.map((r) => (
              <article key={r.id} className="rounded-xl border bg-card p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-sm font-bold text-secondary-foreground">
                      {r.userName.charAt(0)}
                    </span>
                    <div>
                      <p className="text-sm font-bold">{r.userName}</p>
                      {r.verifiedPurchase && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                          <BadgeCheck className="h-3 w-3" aria-hidden />
                          خرید تأییدشده
                        </span>
                      )}
                    </div>
                  </div>
                  <StarRating rating={r.rating} />
                </div>
                <p className="mt-3 text-sm leading-7 text-foreground/90">{r.comment}</p>
                <p className="mt-2 text-xs text-muted-foreground">{formatJalali(r.createdAt, "d MMMM yyyy")}</p>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState title="هنوز نظری تأیید نشده است" description="اولین نفری باشید که پس از ثبت درخواست و انجام کار، نظر می‌دهد." />
        )}
      </DatumSection>

      {/* Related posts */}
      {pro.relatedPosts.length > 0 && (
        <DatumSection
          index={sectionNo.related}
          title={`مقالات مرتبط با ${pro.categoryName}`}
          className="pb-16"
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {pro.relatedPosts.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        </DatumSection>
      )}

      {/* Info note */}
      <div className="mb-10 flex items-start gap-2 rounded-xl bg-secondary p-4 text-xs leading-6 text-secondary-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        <p>
          این پروفایل توسط تیم همیارساختمان تأیید شده است. نظرات فقط از سفارش‌های واقعی پذیرفته می‌شود. برای ثبت درخواست، شماره متخصص در اختیار شما قرار می‌گیرد و کد پیگیری شش‌رقمی صداقت تماس را تضمین می‌کند.
        </p>
      </div>
    </div>
  );
}
