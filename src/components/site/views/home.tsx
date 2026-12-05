"use client";

import { Fragment, useMemo, useState } from "react";
import Image from "next/image";
import {
  ArrowLeft, BadgeCheck, Banknote, BriefcaseBusiness, Calculator, ChevronDown, ChevronLeft, ClipboardList,
  HandCoins, HardHat, MapPin, PhoneCall, Search, ShieldCheck, Star, Users,
} from "lucide-react";
import Link, { navigate } from "@/lib/router";
import { useBootstrap } from "@/components/site/bootstrap-context";
import { ProCard, PostCard, ProjectCard } from "@/components/site/cards";
import {
  CardSkeletonGrid, CategoryIcon, JsonLd, LEVEL_CHIP, LEVEL_LABELS_FA,
  MotionSection, SectionHeading, Spinner, StatCounter,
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

const HOW_STEPS: { n: string; icon: IconType; title: string; desc: string }[] = [
  {
    n: "۱",
    icon: Search,
    title: "جستجو در ۵ سطح",
    desc: "از بخش تا تخصص دقیق؛ متخصص یا مصالح مورد نیازتان را در ساختار دسته‌بندی پنج‌سطحی پیدا کنید.",
  },
  {
    n: "۲",
    icon: ClipboardList,
    title: "ثبت درخواست تماس",
    desc: "فرم کوتاه را پر کنید و کد پیگیری شش‌رقمی بگیرید. ثبت درخواست برای کارفرما کاملاً رایگان است.",
  },
  {
    n: "۳",
    icon: PhoneCall,
    title: "تماس متخصص و انجام کار",
    desc: "متخصص تأییدشده با شما تماس می‌گیرد؛ کار با قرارداد شفاف انجام می‌شود و نظر واقعی شما ثبت می‌گردد.",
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

/** Highlight «همیار مطمئن» / «همیار» / last word of the hero title in amber. */
function renderHeroTitle(title: string): React.ReactNode {
  if (title.includes("همیار مطمئن")) {
    const [before, after] = splitOnce(title, "همیار مطمئن");
    return (
      <>
        {before}
        <span className="text-amber-400">همیار مطمئن</span>
        {after}
      </>
    );
  }
  if (title.includes("همیار")) {
    const [before, after] = splitOnce(title, "همیار");
    return (
      <>
        {before}
        <span className="text-amber-400">همیار</span>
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
      <span className="text-amber-400">{last}</span>
    </>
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

      {/* ------------------------------- Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/images/hero.jpg"
            alt="کارگاه ساختمانی در تکاب — خدمات ساختمانی همیارساختمان"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-l from-hero-from/95 via-hero-via/90 to-hero-to/75" />
          <div className="absolute inset-0 bg-grid-light" aria-hidden />
        </div>
        <div className="relative mx-auto flex min-h-[560px] max-w-7xl flex-col justify-center px-4 py-16 md:min-h-[640px] md:py-28">
          <span className="inline-flex w-fit items-center gap-1.5 self-start rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold text-amber-300 backdrop-blur">
            <BadgeCheck className="h-4 w-4" aria-hidden />
            سوپر پلتفرم یکپارچه ساختمان — تکاب و آذربایجان غربی
          </span>
          <h1 className="mt-5 text-3xl font-extrabold leading-[1.5] text-white md:text-5xl">
            {renderHeroTitle(heroTitle)}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-8 text-slate-200/90 md:text-lg">{heroSubtitle}</p>

          {/* Combined search — 5-level cascading category picker */}
          <div className="mt-8 max-w-3xl rounded-2xl bg-white/95 p-4 shadow-soft-lg backdrop-blur md:p-5">
            <CategoryCascader idPrefix="home" value={catSlug} onChange={(slug) => setCatSlug(slug)} />
            <p className="mt-2.5 text-xs text-muted-foreground">از بخش تا تخصص — دقیق‌ترین دسته‌بندی ساختمان</p>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
              <Select value={citySlug} onValueChange={setCitySlug}>
                <SelectTrigger className="w-full bg-white sm:w-48" aria-label="انتخاب شهر">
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
          <div className="mt-4 flex max-w-3xl flex-wrap gap-2">
            {TRUST_CHIPS.map((chip) => (
              <span
                key={chip.label}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur"
              >
                <chip.icon className="h-3.5 w-3.5 text-amber-300" aria-hidden />
                {chip.label}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------- Stats strip (overlapping card) */}
      <section className="bg-transparent py-6">
        <div className="mx-auto max-w-7xl px-4">
          <div className="relative z-10 -mt-10 rounded-2xl border bg-card p-6 shadow-soft-lg md:-mt-12">
            <div className="grid grid-cols-3 divide-x">
              <StatCounter
                icon={<Users className="h-5 w-5" aria-hidden />}
                value={data.stats.prosCount}
                label="متخصص تأییدشده"
                suffix="+"
              />
              <StatCounter
                icon={<BriefcaseBusiness className="h-5 w-5" aria-hidden />}
                value={data.stats.leadsCount}
                label="درخواست ثبت‌شده"
                suffix="+"
              />
              <StatCounter
                icon={<MapPin className="h-5 w-5" aria-hidden />}
                value={data.stats.citiesCount}
                label="شهر تحت پوشش"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------- How it works */}
      <MotionSection className="py-12 md:py-14" delay={0}>
        <div className="mx-auto max-w-7xl px-4">
          <SectionHeading
            eyebrow="سه قدم ساده"
            title="چطور کار می‌کند؟"
            subtitle="از جستجو تا انجام کار، شفاف و با کد پیگیری"
          />
          <div className="relative">
            <div aria-hidden className="absolute inset-x-16 top-[42px] hidden border-t-2 border-dashed border-primary/25 md:block" />
            <div className="relative grid gap-5 md:grid-cols-3">
              {HOW_STEPS.map((s) => (
                <article key={s.title} className="card-lift rounded-2xl border bg-card p-6 shadow-soft">
                  <div className="flex items-center justify-between">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-extrabold text-primary-foreground">
                      {s.n}
                    </span>
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary text-primary">
                      <s.icon className="h-5 w-5" aria-hidden />
                    </span>
                  </div>
                  <h3 className="mt-4 font-bold text-foreground">{s.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-muted-foreground">{s.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </MotionSection>

      {/* ------------------------------- Taxonomy showcase */}
      <MotionSection className="py-12 md:py-14" delay={0.05}>
        <div className="mx-auto max-w-7xl px-4">
          <div className="rounded-3xl bg-secondary/50 px-6 py-10">
            <SectionHeading
              eyebrow="معماری دسته‌بندی"
              title="۵ سطح؛ از بخش تا تخصص"
              subtitle="دقیق‌ترین ساختار دسته‌بندی حوزه ساختمان در ایران"
            />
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
        </div>
      </MotionSection>

      {/* ------------------------------- Smart tools */}
      <MotionSection className="py-12 md:py-14" delay={0.05}>
        <div className="mx-auto max-w-7xl px-4">
          <SectionHeading
            eyebrow="ابزارهای هوشمند"
            title="قبل از خرید، محاسبه کنید"
            subtitle="برآورد مصالح و هزینه پروژه با ماشین‌حساب‌های تخصصی ساختمان — رایگان و بدون ثبت‌نام"
          />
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
        </div>
      </MotionSection>

      {/* ------------------------------- Service sectors */}
      <MotionSection className="py-12 md:py-14" delay={0.1}>
        <div className="mx-auto max-w-7xl px-4">
          <SectionHeading
            eyebrow="خدمات ساختمانی"
            title="بخش‌های خدمات ساختمانی"
            action={
              <Link href="/services" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">
                نمای کامل ۵ سطحی
                <ArrowLeft className="h-4 w-4" aria-hidden />
              </Link>
            }
          />
          <SectorCards type="service" />
        </div>
      </MotionSection>

      {/* ------------------------------- Material sectors */}
      {hasMaterials && (
        <MotionSection className="py-12 md:py-14" delay={0.05}>
          <div className="mx-auto max-w-7xl px-4">
            <SectionHeading
              eyebrow="مصالح ساختمانی"
              title="بخش‌های مصالح ساختمانی"
              subtitle="فروشندگان تأییدشده با استعلام قیمت روز"
              action={
                <Link href="/materials" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">
                  همه مصالح
                  <ArrowLeft className="h-4 w-4" aria-hidden />
                </Link>
              }
            />
            <SectorCards type="material" />
          </div>
        </MotionSection>
      )}

      {/* ------------------------------- Featured pros */}
      <MotionSection className="py-12 md:py-14" delay={0.1}>
        <div className="mx-auto max-w-7xl px-4">
          <SectionHeading
            eyebrow="منتخب"
            title="متخصصان منتخب"
            subtitle="بالاترین امتیاز از کارفرماهای واقعی"
            action={
              <Link href="/pros" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">
                همه متخصصان
                <ArrowLeft className="h-4 w-4" aria-hidden />
              </Link>
            }
          />
          {loading ? (
            <CardSkeletonGrid count={6} />
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data.featuredPros.map((p) => (
                <ProCard key={p.id} pro={p} />
              ))}
            </div>
          )}
        </div>
      </MotionSection>

      {/* ------------------------------- Recent projects */}
      {data.recentProjects.length > 0 && (
        <MotionSection className="py-12 md:py-14" delay={0.05}>
          <div className="mx-auto max-w-7xl px-4">
            <SectionHeading
              title="نمونه‌کارهای اخیر"
              subtitle="کیفیت اجرا را با چشم ببینید — قبل و بعد"
              action={
                <Link href="/projects" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">
                  همه نمونه‌کارها
                  <ArrowLeft className="h-4 w-4" aria-hidden />
                </Link>
              }
            />
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {data.recentProjects.map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          </div>
        </MotionSection>
      )}

      {/* ------------------------------- Trust */}
      <MotionSection className="py-12 md:py-14" delay={0}>
        <div className="mx-auto max-w-7xl px-4">
          <SectionHeading title="چرا همیارساختمان؟" />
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
        </div>
      </MotionSection>

      {/* ------------------------------- Recent posts */}
      {data.recentPosts.length > 0 && (
        <MotionSection className="py-12 md:py-14" delay={0.05}>
          <div className="mx-auto max-w-7xl px-4">
            <SectionHeading
              title="آخرین مقالات"
              subtitle="راهنماها و نکات ساختمانی به زبان ساده"
              action={
                <Link href="/blog" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">
                  همه مقالات
                  <ArrowLeft className="h-4 w-4" aria-hidden />
                </Link>
              }
            />
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {data.recentPosts.map((p) => (
                <PostCard key={p.slug} post={p} />
              ))}
            </div>
          </div>
        </MotionSection>
      )}

      {/* ------------------------------- Final CTA */}
      <section className="pb-16">
        <div className="mx-auto max-w-7xl px-4">
          <div className="relative overflow-hidden rounded-3xl bg-primary px-6 py-12 shadow-soft-lg">
            <div className="absolute inset-0 bg-grid-light" aria-hidden />
            <div aria-hidden className="absolute -left-16 -top-24 h-64 w-64 rounded-full bg-accent/25 blur-3xl" />
            <div aria-hidden className="absolute -bottom-24 -right-10 h-56 w-56 rounded-full bg-white/10 blur-3xl" />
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
