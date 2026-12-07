"use client";

/**
 * OMEGA ∞ v2 — Wave 3 tranche 1: HOME REBUILD (DISCOVER stage, fate matrix: Rebuild).
 *
 * Editorial TARAZ homepage — Persian typography as architecture:
 *   - Photo hero replaced by a paper hero on the Datum Grid (LCP = the H1 itself).
 *   - One signal color discipline: Datum Amber appears only as datum points
 *     (eyebrow mark, section index plates, final CTA) — never as text fill.
 *   - 8-stage journey map (DISCOVER → COMPLETE) replaces the 3-step "how it
 *     works"; COMPARE is honestly marked «به‌زودی» (Tier 2 foundations).
 *   - Stats live in a drawing title-block (کادر مشخصات) beside the hero.
 *   - Sections are numbered with amber index plates + hairline rules (D-007).
 *
 * All color via tokens (src/design/tokens.ts ↔ globals.css). No brand hex.
 */

import { Fragment, useMemo, useState } from "react";
import {
  ArrowLeft, BadgeCheck, Banknote, Calculator, ChevronDown, ChevronLeft, ClipboardList,
  HandCoins, HardHat, Search, ShieldCheck, Star,
} from "lucide-react";
import Link, { navigate } from "@/lib/router";
import { useBootstrap } from "@/components/site/bootstrap-context";
import { ProCard, PostCard, ProjectCard } from "@/components/site/cards";
import {
  CardSkeletonGrid, CategoryIcon, JsonLd, LEVEL_CHIP, LEVEL_LABELS_FA,
  MotionSection, Spinner, StatCounter, TarazPlate,
} from "@/components/site/shared";
import { CategoryCascader } from "@/components/site/category-cascader";
import { buildCategoryIndex, categoryHref, subtreeProCount } from "@/lib/taxonomy";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { toFa } from "@/lib/format";
import type { PublicCategory } from "@/lib/types";

// ------------------------------------------------------------------ static content

type IconType = React.ComponentType<{ className?: string }>;

const TRUST_CHIPS: { icon: IconType; label: string }[] = [
  { icon: ShieldCheck, label: "متخصصان تأییدشده" },
  { icon: Star, label: "نظرات واقعی کارفرماها" },
  { icon: ClipboardList, label: "کد پیگیری شش‌رقمی" },
  { icon: HandCoins, label: "کمیسیون شفاف" },
];

/** 8-stage journey (transformation master prompt §3) mapped to live routes. */
const JOURNEY: {
  n: string; en: string; title: string; desc: string;
  href?: string; cta?: string; soon?: boolean;
}[] = [
  {
    n: "۰۱", en: "DISCOVER", title: "کشف", href: "/services", cta: "شروع جستجو",
    desc: "خدمات و مصالح را در ساختار دسته‌بندی پنج‌سطحی، از بخش تا تخصص، پیدا کنید.",
  },
  {
    n: "۰۲", en: "PLAN", title: "برنامه‌ریزی", href: "/calculators", cta: "ماشین‌حساب‌ها",
    desc: "با ماشین‌حساب‌های تخصصی، مصالح و هزینه ساخت را پیش از خرید برآورد کنید.",
  },
  {
    n: "۰۳", en: "FIND", title: "یافتن", href: "/pros", cta: "دیدن متخصصان",
    desc: "متخصصان تأییدشده و فروشندگان مصالح شهر خود را با نظرات واقعی ببینید.",
  },
  {
    n: "۰۴", en: "COMPARE", title: "مقایسه", soon: true,
    desc: "گزینه‌ها را کنار هم بسنجید؛ این ایستگاه به‌زودی به سفر اضافه می‌شود.",
  },
  {
    n: "۰۵", en: "REQUEST", title: "درخواست", href: "/request", cta: "ثبت درخواست رایگان",
    desc: "فرم کوتاه رایگان را پر کنید و کد پیگیری شش‌رقمی بگیرید.",
  },
  {
    n: "۰۶", en: "CONNECT", title: "ارتباط",
    desc: "متخصص تأییدشده با شما تماس می‌گیرد و جزئیات کار مستقیماً توافق می‌شود.",
  },
  {
    n: "۰۷", en: "MANAGE", title: "مدیریت", href: "/dashboard", cta: "داشبورد",
    desc: "وضعیت درخواست‌ها و پیگیری‌ها را در داشبورد خود دنبال کنید.",
  },
  {
    n: "۰۸", en: "COMPLETE", title: "تکمیل",
    desc: "کار را با نظر واقعی خود ببندید؛ تجربه شما معیار متخصصان بعدی است.",
  },
];

const TRUST_CARDS: { icon: IconType; title: string; desc: string }[] = [
  {
    icon: ShieldCheck,
    title: "تأیید هویت متخصصان",
    desc: "هیچ پروفایلی بدون بررسی مدارک (جواز کسب و هویت) منتشر نمی‌شود. نشان «تأییدشده» یعنی تیم ما صاحب کار را شخصاً بررسی کرده است.",
  },
  {
    icon: BadgeCheck,
    title: "نظرات واقعی، نه تبلیغاتی",
    desc: "نظر فقط از کاربرانی پذیرفته می‌شود که سابقه درخواست تماس تأییدشده دارند؛ همه نظرات پیش از انتشار بررسی و با برچسب «خرید تأییدشده» منتشر می‌شوند.",
  },
  {
    icon: HandCoins,
    title: "کمیسیون شفاف، بدون هزینه پنهان",
    desc: "ثبت درخواست برای شما رایگان است؛ درآمد ما فقط کمیسیون ثابت از متخصص است. هیچ پرداخت آنلاینی وجود ندارد و توافق مالی مستقیم با مجری است.",
  },
];

const LEVELS = [1, 2, 3, 4, 5] as const;

// ------------------------------------------------------------------ helpers

function splitOnce(text: string, sep: string): [string, string] {
  const i = text.indexOf(sep);
  return [text.slice(0, i), text.slice(i + sep.length)];
}

/** Highlight «همیار مطمئن» / «همیار» / last word of the hero title in Taraz Teal. */
function renderHeroTitle(title: string): React.ReactNode {
  if (title.includes("همیار مطمئن")) {
    const [before, after] = splitOnce(title, "همیار مطمئن");
    return (
      <>
        {before}
        <span className="text-primary">همیار مطمئن</span>
        {after}
      </>
    );
  }
  if (title.includes("همیار")) {
    const [before, after] = splitOnce(title, "همیار");
    return (
      <>
        {before}
        <span className="text-primary">همیار</span>
        {after}
      </>
    );
  }
  const words = title.trim().split(/\s+/);
  if (words.length === 0) return title;
  const last = words[words.length - 1];
  return (
    <>
      {words.slice(0, -1).join(" ")}{" "}
      <span className="text-primary">{last}</span>
    </>
  );
}

// ------------------------------------------------------------------ datum section header

/** Numbered editorial section header — amber index plate + hairline rule (D-007). */
function DatumSection({
  index, title, subtitle, action, delay = 0, className = "py-12 md:py-14", children,
}: {
  index: number;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  delay?: number;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <MotionSection className={className} delay={delay}>
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-8 flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-hairline pb-5">
          <span
            aria-hidden
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-sm font-black text-accent-foreground"
          >
            {toFa(index)}
          </span>
          <div className="min-w-0 flex-1 basis-56">
            <h2 className="text-xl font-extrabold leading-8 text-foreground md:text-2xl">{title}</h2>
            {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
        {children}
      </div>
    </MotionSection>
  );
}

// ------------------------------------------------------------------ sector cards

function SectorCards({ type }: { type: "service" | "material" }) {
  const { data, loading } = useBootstrap();

  const sectors = useMemo(() => {
    if (!data.categories.length) return [];
    const idx = buildCategoryIndex(data.categories.filter((c) => c.type === type));
    return idx.roots.map((root) => ({
      root,
      children: idx.childrenOf.get(root.id) ?? [],
      idx,
      proCount: (idx.childrenOf.get(root.id) ?? []).reduce(
        (sum, ch) => sum + subtreeProCount(idx, ch, new Map((data.categoryCounts ?? []).map((cc) => [cc.categoryId, cc.count]))),
        0
      ),
    }));
  }, [data.categories, data.categoryCounts, type]);

  if (loading) return <Spinner />;
  if (!sectors.length) return null;

  return (
    <div className="grid gap-5 md:grid-cols-2">
      {sectors.map(({ root, children, idx, proCount }) => (
        <article key={root.id} className="card-lift overflow-hidden rounded-2xl border bg-card shadow-soft hover:border-primary/30 hover:shadow-soft-lg">
          <div className="flex items-center gap-3 p-5 pb-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
              <CategoryIcon icon={root.icon} className="h-6 w-6" />
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="font-bold text-foreground">
                <Link href={categoryHref(root, { idx })} className="transition-colors hover:text-primary">
                  {root.name}
                </Link>
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {toFa(children.length)} شاخه{proCount > 0 ? ` · ${toFa(proCount)} متخصص` : ""}
              </p>
            </div>
            <Link
              href={categoryHref(root, { idx })}
              className="shrink-0 rounded-full p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-primary"
              ariaLabel={`${root.name} — ورود به شاخه‌ها`}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden />
            </Link>
          </div>
          <div className="flex flex-wrap gap-1.5 border-t p-5 pt-3">
            {children.slice(0, 5).map((ch: PublicCategory) => (
              <Link
                key={ch.id}
                href={categoryHref(ch, { idx })}
                className="rounded-full border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary"
              >
                {ch.name}
              </Link>
            ))}
            {children.length > 5 && (
              <Link
                href={categoryHref(root, { idx })}
                className="rounded-full bg-secondary px-3 py-1.5 text-xs font-bold text-secondary-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
              >
                +{toFa(children.length - 5)}
              </Link>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}

// ------------------------------------------------------------------ home view

export default function HomeView() {
  const { data, loading } = useBootstrap();
  const [catSlug, setCatSlug] = useState<string>("");
  const [citySlug, setCitySlug] = useState<string>("takab");

  const heroTitle = data.settings?.home_hero_title || "ساختن، با همیار مطمئن";
  const heroSubtitle =
    data.settings?.home_hero_subtitle ||
    "متخصصان تأییدشده ساختمانی و فروشندگان مصالح در تکاب و شهرهای همجوار؛ با نظرات واقعی و کمیسیون شفاف.";

  const doSearch = () => {
    if (catSlug) {
      const idx = buildCategoryIndex(data.categories);
      const node = idx.bySlug.get(catSlug);
      if (node) {
        navigate(citySlug ? `${categoryHref(node, { idx, city: citySlug })}` : categoryHref(node, { idx }));
        return;
      }
    }
    navigate(citySlug ? `/pros?city=${citySlug}` : "/pros");
  };

  // Real example chain: first service root walked down to level 5 (guarded).
  const demoChain = useMemo(() => {
    const svc = data.categories.filter((c) => c.type === "service");
    if (!svc.length) return null;
    const idx = buildCategoryIndex(svc);
    const chain: PublicCategory[] = [];
    let cursor: PublicCategory | null = idx.roots[0] ?? null;
    for (let guard = 0; cursor && guard < 5; guard++) {
      chain.push(cursor);
      cursor = (idx.childrenOf.get(cursor.id) ?? [])[0] ?? null;
    }
    return { idx, chain };
  }, [data.categories]);

  const hasMaterials = useMemo(() => data.categories.some((c) => c.type === "material"), [data.categories]);

  // Continuous editorial numbering — conditional sections never leave gaps.
  const sectionNo = useMemo(() => {
    const map: Record<string, number> = {};
    let i = 0;
    const add = (k: string) => { map[k] = ++i; };
    add("journey");
    add("taxonomy");
    add("services");
    if (hasMaterials) add("materials");
    add("tools");
    add("pros");
    if (data.recentProjects.length > 0) add("projects");
    add("trust");
    if (data.recentPosts.length > 0) add("posts");
    return map;
  }, [hasMaterials, data.recentProjects.length, data.recentPosts.length]);

  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Organization",
            name: "همیارساختمان",
            url: "https://hamyarsakhteman.ir",
            slogan: "ساختن، با همیار مطمئن",
            description: "سوپر پلتفرم یکپارچه خدمات ساختمانی و مصالح — از بخش تا تخصص در ۵ سطح دسته‌بندی",
            areaServed: "آذربایجان غربی",
            ...(data.settings?.site_phone ? { telephone: data.settings.site_phone } : {}),
          },
          {
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: "همیارساختمان",
            url: "https://hamyarsakhteman.ir",
            inLanguage: "fa-IR",
          },
        ]}
      />

      {/* ------------------------------- Hero (editorial, Datum Grid) */}
      <section className="relative overflow-hidden border-b border-hairline">
        <div className="absolute inset-0 bg-datum-grid opacity-60" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-4 py-14 md:py-20">
          <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div>
              <p className="datum-point w-fit text-xs font-bold text-muted-foreground">
                پلتفرم خدمات و مصالح ساختمان — تکاب و آذربایجان غربی
              </p>
              <h1 className="mt-4 text-4xl font-black leading-[1.4] text-foreground md:text-6xl md:leading-[1.35]">
                {renderHeroTitle(heroTitle)}
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-8 text-muted-foreground md:text-lg md:leading-9">
                {heroSubtitle}
              </p>

              {/* Combined search — 5-level cascading category picker */}
              <div className="mt-8 max-w-3xl rounded-2xl border bg-card p-4 shadow-soft-lg md:p-5">
                <CategoryCascader idPrefix="home" value={catSlug} onChange={(slug) => setCatSlug(slug)} />
                <p className="mt-2.5 text-xs text-muted-foreground">از بخش تا تخصص — دقیق‌ترین دسته‌بندی ساختمان</p>
                <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                  <Select value={citySlug} onValueChange={setCitySlug}>
                    <SelectTrigger className="w-full bg-background sm:w-48" aria-label="انتخاب شهر">
                      <SelectValue placeholder="شهر" />
                    </SelectTrigger>
                    <SelectContent>
                      {data.cities.map((c) => (
                        <SelectItem key={c.id} value={c.slug}>{c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button
                    onClick={doSearch}
                    className="h-auto flex-1 rounded-xl px-6 py-3 text-base font-bold shadow-cta has-[>svg]:px-6 sm:flex-none"
                  >
                    <Search className="size-4" aria-hidden />
                    جستجو در ۵ سطح دسته‌بندی
                  </Button>
                </div>
              </div>

              {/* Trust chips */}
              <div className="mt-5 flex max-w-3xl flex-wrap gap-2">
                {TRUST_CHIPS.map((chip) => (
                  <span
                    key={chip.label}
                    className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground"
                  >
                    <chip.icon className="h-3.5 w-3.5 text-primary" aria-hidden />
                    {chip.label}
                  </span>
                ))}
              </div>
            </div>

            {/* Drawing title block — کادر مشخصات */}
            <aside
              className="overflow-hidden rounded-2xl border bg-card shadow-soft-lg lg:sticky lg:top-24"
              aria-label="کادر مشخصات پلتفرم"
            >
              <div className="border-b border-hairline bg-secondary/60 px-5 py-3">
                <p className="text-xs font-bold text-secondary-foreground">کادر مشخصات</p>
                <p className="mt-0.5 text-[11px] font-medium text-muted-foreground" dir="ltr">
                  PLATE · TARAZ · fa-IR
                </p>
              </div>
              <div className="grid grid-cols-3 divide-x divide-hairline px-2 py-4">
                <StatCounter value={data.stats.prosCount} label="متخصص تأییدشده" suffix="+" />
                <StatCounter value={data.stats.leadsCount} label="درخواست ثبت‌شده" suffix="+" />
                <StatCounter value={data.stats.citiesCount} label="شهر تحت پوشش" />
              </div>
              <ul className="divide-y divide-hairline border-t border-hairline">
                {[
                  ["ساختار دسته‌بندی", "۵ سطح"],
                  ["تأیید متخصصان", "بررسی مدارک"],
                  ["پیگیری درخواست", "کد شش‌رقمی"],
                  ["هزینه ثبت درخواست", "رایگان"],
                ].map(([k, v]) => (
                  <li key={k} className="flex items-center justify-between gap-3 px-5 py-2.5 text-xs">
                    <span className="text-muted-foreground">{k}</span>
                    <span className="font-bold text-foreground">{v}</span>
                  </li>
                ))}
              </ul>
              <div className="relative bg-brand-deep px-5 py-4">
                <div className="absolute inset-0 bg-datum-grid-dark" aria-hidden />
                <div className="relative flex items-center gap-2.5">
                  <TarazPlate className="h-5 w-5" />
                  <p className="text-xs font-bold leading-6 text-white">
                    سوپر پلتفرم یکپارچه خدمات ساختمانی و مصالح
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* ------------------------------- 01 · Journey map (8 stages) */}
      <DatumSection
        index={sectionNo.journey}
        title="نقشه سفر — هشت ایستگاه تا تحویل"
        subtitle="هر ایستگاه یک ابزار واقعی در همیارساختمان دارد؛ ثبت درخواست برای کارفرما رایگان است."
      >
        <div className="overflow-hidden rounded-2xl border bg-card shadow-soft">
          <ul className="divide-y divide-hairline">
            {JOURNEY.map((st) => (
              <li
                key={st.n}
                className="flex flex-col gap-3 p-5 transition-colors hover:bg-muted/40 sm:flex-row sm:items-center sm:gap-4"
              >
                <span aria-hidden className="w-10 shrink-0 text-xl font-black leading-9 text-foreground/20">
                  {st.n}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-foreground">{st.title}</h3>
                    <span className="text-[11px] font-bold tracking-widest text-muted-foreground" dir="ltr">
                      {st.en}
                    </span>
                    {st.soon ? (
                      <span className="rounded-full border border-dashed px-2.5 py-0.5 text-[11px] font-bold text-muted-foreground">
                        به‌زودی
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-bold text-secondary-foreground">
                        <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden />
                        فعال
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm leading-7 text-muted-foreground">{st.desc}</p>
                </div>
                {st.href && st.cta && (
                  <Link
                    href={st.href}
                    className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-primary hover:underline"
                    ariaLabel={`${st.title} — ${st.cta}`}
                  >
                    {st.cta}
                    <ArrowLeft className="h-4 w-4" aria-hidden />
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>
      </DatumSection>

      {/* ------------------------------- 02 · Taxonomy showcase */}
      <DatumSection
        index={sectionNo.taxonomy}
        title="۵ سطح؛ از بخش تا تخصص"
        subtitle="دقیق‌ترین ساختار دسته‌بندی حوزه ساختمان در ایران"
        delay={0.05}
        className="py-4 md:py-6"
      >
        <div className="rounded-3xl bg-secondary/50 px-6 py-10">
          <div className="flex flex-col gap-2 md:flex-row md:items-stretch">
            {LEVELS.map((lv, i) => {
              const node = demoChain?.chain[lv - 1] ?? null;
              const step = node && demoChain ? (
                <Link
                  href={categoryHref(node, { idx: demoChain.idx })}
                  className="card-lift flex min-w-0 flex-1 flex-col items-start gap-1.5 rounded-2xl border bg-card p-4 shadow-soft hover:border-primary/40"
                >
                  <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${LEVEL_CHIP[lv] ?? "bg-muted"}`}>
                    سطح {toFa(lv)}
                  </span>
                  <span className="font-bold leading-6 text-foreground">{node.name}</span>
                  <span className="text-xs text-muted-foreground">{LEVEL_LABELS_FA[lv]}</span>
                </Link>
              ) : (
                <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5 rounded-2xl border border-dashed bg-card/60 p-4">
                  <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${LEVEL_CHIP[lv] ?? "bg-muted"}`}>
                    سطح {toFa(lv)}
                  </span>
                  <span className="font-bold leading-6 text-muted-foreground">{LEVEL_LABELS_FA[lv]}</span>
                </div>
              );
              return (
                <Fragment key={lv}>
                  {i > 0 && (
                    <ChevronDown className="h-5 w-5 shrink-0 self-center text-muted-foreground/50 md:hidden" aria-hidden />
                  )}
                  {step}
                  {i < LEVELS.length - 1 && (
                    <ChevronLeft className="hidden h-5 w-5 shrink-0 self-center text-muted-foreground/50 md:block" aria-hidden />
                  )}
                </Fragment>
              );
            })}
          </div>
          <p className="mt-6 text-center text-sm font-medium text-muted-foreground">هر سطح دقیق‌تر، جستجوی دقیق‌تر</p>
        </div>
      </DatumSection>

      {/* ------------------------------- 03 · Service sectors */}
      <DatumSection
        index={sectionNo.services}
        title="بخش‌های خدمات ساختمانی"
        delay={0.1}
        action={
          <Link href="/services" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">
            نمای کامل ۵ سطحی
            <ArrowLeft className="h-4 w-4" aria-hidden />
          </Link>
        }
      >
        <SectorCards type="service" />
      </DatumSection>

      {/* ------------------------------- 04 · Material sectors */}
      {hasMaterials && (
        <DatumSection
          index={sectionNo.materials}
          title="بخش‌های مصالح ساختمانی"
          subtitle="فروشندگان تأییدشده با استعلام قیمت روز"
          delay={0.05}
          action={
            <Link href="/materials" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">
              همه مصالح
              <ArrowLeft className="h-4 w-4" aria-hidden />
            </Link>
          }
        >
          <SectorCards type="material" />
        </DatumSection>
      )}

      {/* ------------------------------- 05 · Smart tools (PLAN stage) */}
      <DatumSection
        index={sectionNo.tools}
        title="پیش از خرید، محاسبه کنید"
        subtitle="برآورد مصالح و هزینه پروژه با ماشین‌حساب‌های تخصصی ساختمان — رایگان و بدون ثبت‌نام"
        delay={0.05}
      >
        <div className="grid gap-5 md:grid-cols-2">
          <Link
            href="/calculators"
            className="card-lift group flex items-center gap-4 rounded-2xl border bg-card p-6 shadow-soft transition-colors hover:border-primary/40"
          >
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
              <Calculator className="h-7 w-7" aria-hidden />
            </span>
            <div className="min-w-0">
              <h3 className="font-extrabold text-foreground transition-colors group-hover:text-primary">
                ماشین‌حساب‌های ساختمانی
              </h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                بتن، آجر، کاشی، رنگ، میلگرد، گچ، ایزوگام و کفسازی — برآورد دقیق مصالح پیش از خرید
              </p>
            </div>
            <ArrowLeft className="ms-auto h-5 w-5 shrink-0 text-muted-foreground transition-transform group-hover:-translate-x-1 group-hover:text-primary" aria-hidden />
          </Link>
          <Link
            href="/estimator"
            className="card-lift group flex items-center gap-4 rounded-2xl border bg-card p-6 shadow-soft transition-colors hover:border-primary/40"
          >
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
              <Banknote className="h-7 w-7" aria-hidden />
            </span>
            <div className="min-w-0">
              <h3 className="font-extrabold text-foreground transition-colors group-hover:text-primary">
                برآوردگر هزینه ساخت
              </h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                هزینه هر مرحله از پی‌ریزی تا محوطه‌سازی را برآورد کنید و استعلام قیمت از پیمانکار تأییدشده بگیرید
              </p>
            </div>
            <ArrowLeft className="ms-auto h-5 w-5 shrink-0 text-muted-foreground transition-transform group-hover:-translate-x-1 group-hover:text-primary" aria-hidden />
          </Link>
        </div>
      </DatumSection>

      {/* ------------------------------- 06 · Featured pros */}
      <DatumSection
        index={sectionNo.pros}
        title="متخصصان منتخب"
        subtitle="بالاترین امتیاز از کارفرماهای واقعی"
        delay={0.1}
        action={
          <Link href="/pros" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">
            همه متخصصان
            <ArrowLeft className="h-4 w-4" aria-hidden />
          </Link>
        }
      >
        {loading ? (
          <CardSkeletonGrid count={6} />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.featuredPros.map((p) => (
              <ProCard key={p.id} pro={p} />
            ))}
          </div>
        )}
      </DatumSection>

      {/* ------------------------------- 07 · Recent projects */}
      {data.recentProjects.length > 0 && (
        <DatumSection
          index={sectionNo.projects}
          title="نمونه‌کارهای اخیر"
          subtitle="کیفیت اجرا را با چشم ببینید — قبل و بعد"
          delay={0.05}
          action={
            <Link href="/projects" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">
              همه نمونه‌کارها
              <ArrowLeft className="h-4 w-4" aria-hidden />
            </Link>
          }
        >
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {data.recentProjects.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        </DatumSection>
      )}

      {/* ------------------------------- 08 · Trust */}
      <DatumSection index={sectionNo.trust} title="چرا همیارساختمان؟" delay={0}>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {TRUST_CARDS.map((card) => (
            <article key={card.title} className="card-lift rounded-2xl border bg-card p-6 shadow-soft">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-secondary text-primary">
                <card.icon className="h-6 w-6" aria-hidden />
              </span>
              <h3 className="mt-4 font-extrabold text-foreground">{card.title}</h3>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">{card.desc}</p>
            </article>
          ))}
        </div>
      </DatumSection>

      {/* ------------------------------- 09 · Recent posts */}
      {data.recentPosts.length > 0 && (
        <DatumSection
          index={sectionNo.posts}
          title="آخرین مقالات"
          subtitle="راهنماها و نکات ساختمانی به زبان ساده"
          delay={0.05}
          action={
            <Link href="/blog" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">
              همه مقالات
              <ArrowLeft className="h-4 w-4" aria-hidden />
            </Link>
          }
        >
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {data.recentPosts.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        </DatumSection>
      )}

      {/* ------------------------------- Final CTA */}
      <section className="pb-16 pt-2">
        <div className="mx-auto max-w-7xl px-4">
          <div className="relative overflow-hidden rounded-3xl bg-brand-deep px-6 py-12 shadow-soft-lg">
            <div className="absolute inset-0 bg-datum-grid-dark" aria-hidden />
            <div className="relative flex flex-col items-center justify-between gap-6 text-center md:flex-row md:text-start">
              <div>
                <h2 className="text-2xl font-extrabold text-white md:text-3xl">متخصص ساختمانی هستید؟</h2>
                <p className="mt-3 max-w-xl text-sm leading-8 text-white/85 md:text-base">
                  در ۵ سطح دسته‌بندی، دقیقاً در تخصص خودتان ثبت‌نام کنید تا کارفرماها مستقیم شما را پیدا کنند. بدون هزینه ثبت‌نام؛ کمیسیون فقط پس از موفقیت هر سفارش.
                </p>
              </div>
              <Button
                asChild
                className="h-auto shrink-0 rounded-xl bg-accent px-7 py-3.5 text-base font-extrabold text-accent-foreground shadow-lg transition-transform hover:scale-[1.03] hover:bg-accent/90 has-[>svg]:px-7"
              >
                <Link href="/register-pro">
                  <HardHat className="size-5" aria-hidden />
                  ثبت‌نام متخصصان
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
