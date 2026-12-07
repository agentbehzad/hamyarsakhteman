"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import {
  Hammer, Building2, Zap, Droplets, Flame, Thermometer, Layers, LayoutGrid,
  Paintbrush, PanelTop, ArrowDownUp, ClipboardCheck, Tractor, Truck,
  Package, PackageCheck, Boxes, Mountain, Package as FallbackIcon,
  Sparkles, TreePine, Leaf, DoorOpen, Lightbulb, Box, Wrench, Cable,
  Fence, ShowerHead, Lamp, Sofa, Wind, PackageOpen, BrickWall,
  BadgeCheck, Star, StarHalf, MapPin, ChevronLeft,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { toFa } from "@/lib/format";
import Link from "@/lib/router";
import type { FaqItem } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Skeleton } from "@/components/ui/skeleton";
import { COLORS } from "@/design/tokens";

// ---------------------------------------------------------------- icon map
const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Hammer, Building2, Zap, Droplets, Flame, Thermometer, Layers, LayoutGrid,
  Paintbrush, PanelTop, ArrowDownUp, ClipboardCheck, Tractor, Truck,
  Package, PackageCheck, Boxes, Mountain,
  Sparkles, TreePine, Leaf, DoorOpen, Lightbulb, Box, Wrench, Cable,
  Fence, ShowerHead, Lamp, Sofa, Wind, PackageOpen, BrickWall,
};

export function CategoryIcon({ icon, className }: { icon?: string | null; className?: string }) {
  const Comp = (icon && ICONS[icon]) || FallbackIcon;
  return <Comp className={className} />;
}

// ---------------------------------------------------------------- level system
export const LEVEL_LABELS_FA = ["", "بخش", "شاخه", "دسته", "گروه خدمت", "تخصص"];

export const LEVEL_CHIP: Record<number, string> = {
  1: "bg-primary text-primary-foreground",
  2: "bg-primary/12 text-primary",
  3: "bg-secondary text-secondary-foreground",
  4: "bg-muted text-foreground",
  5: "bg-accent/15 text-accent-foreground",
};

/** Visual 5-step stepper showing the current depth in the taxonomy tree. */
export function LevelStepper({
  level, type, compact = false,
}: { level: number; type?: "service" | "material"; compact?: boolean }) {
  const steps = [1, 2, 3, 4, 5];
  return (
    <div
      className={`inline-flex items-center rounded-full border bg-card/95 p-1 shadow-soft ${compact ? "gap-0.5" : "gap-1"}`}
      role="img"
      aria-label={`سطح ${toFa(level)} از ۵ — ${LEVEL_LABELS_FA[level]}`}
    >
      {steps.map((s) => {
        const done = s < level;
        const current = s === level;
        return (
          <span
            key={s}
            className={`inline-flex items-center rounded-full transition-colors ${
              compact ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs"
            } font-bold ${current ? "bg-primary text-primary-foreground" : done ? "bg-primary/12 text-primary" : "text-muted-foreground/70"}`}
          >
            <span className={`me-1 inline-block rounded-full ${compact ? "h-1.5 w-1.5" : "h-2 w-2"} ${current ? "bg-accent" : done ? "bg-primary" : "bg-muted-foreground/30"}`} />
            {LEVEL_LABELS_FA[s]}
          </span>
        );
      })}
      {type && (
        <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${type === "material" ? "bg-amber-500/15 text-amber-700" : "bg-primary/10 text-primary"}`}>
          {type === "material" ? "مصالح" : "خدمات"}
        </span>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- stars
export function StarRating({ rating, count, size = "sm" }: { rating: number; count?: number; size?: "sm" | "lg" }) {
  const cls = size === "lg" ? "h-5 w-5" : "h-4 w-4";
  const stars: React.ReactNode[] = [];
  for (let i = 1; i <= 5; i++) {
    if (rating >= i - 0.25) {
      stars.push(<Star key={i} className={`${cls} fill-amber-400 text-amber-400`} />);
    } else if (rating >= i - 0.75) {
      stars.push(<StarHalf key={i} className={`${cls} fill-amber-400 text-amber-400`} />);
    } else {
      stars.push(<Star key={i} className={`${cls} text-muted-foreground/40`} />);
    }
  }
  return (
    <div className="flex items-center gap-1.5" aria-label={`امتیاز ${toFa(rating)} از ۵`}>
      <div className="flex items-center gap-0.5">{stars}</div>
      <span className={`text-muted-foreground ${size === "lg" ? "text-sm" : "text-xs"}`}>
        {toFa(rating.toFixed(1))}
        {count !== undefined && ` (${toFa(count)} نظر)`}
      </span>
    </div>
  );
}

// ---------------------------------------------------------------- badges
export function VerifiedBadge({ compact = false }: { compact?: boolean }) {
  return (
    <Badge
      variant="secondary"
      className="rounded-full bg-emerald-600/10 text-emerald-700 [&>svg]:size-3.5"
    >
      <BadgeCheck aria-hidden />
      {!compact && "تأییدشده"}
    </Badge>
  );
}

export function CityChip({ city }: { city: string }) {
  return (
    <span className="inline-flex items-center gap-1 text-muted-foreground text-sm">
      <MapPin className="h-3.5 w-3.5" aria-hidden />
      {city}
    </span>
  );
}

// ---------------------------------------------------------------- motion helpers
/** Scroll-reveal section; fades/slides content in once, respects reduced motion. */
export function MotionSection({
  children, delay = 0, className, id,
}: { children: React.ReactNode; delay?: number; className?: string; id?: string }) {
  const reduce = useReducedMotion();
  if (reduce) {
    return (
      <section id={id} className={className}>
        {children}
      </section>
    );
  }
  return (
    <motion.section
      id={id}
      className={className}
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.4, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.section>
  );
}

// ---------------------------------------------------------------- animated stat
export function StatCounter({
  value, label, icon, suffix = "",
}: { value: number; label: string; icon?: React.ReactNode; suffix?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [display, setDisplay] = useState(0);
  const [started, setStarted] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setStarted(true);
          io.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;
    let raf = 0;
    const t0 = performance.now();
    const dur = reduce || value <= 0 ? 0 : 900;
    const tick = (t: number) => {
      const p = dur === 0 ? 1 : Math.min(1, (t - t0) / dur);
      const eased = dur === 0 ? 1 : 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(value * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [started, value, reduce]);

  return (
    <div ref={ref} className="flex flex-col items-center gap-1 px-2 text-center">
      {icon && <span className="mb-1 flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-primary">{icon}</span>}
      <span className="text-2xl font-extrabold tracking-tight text-foreground md:text-3xl" aria-label={label}>
        {toFa(display)}{suffix}
      </span>
      <span className="text-xs text-muted-foreground md:text-sm">{label}</span>
    </div>
  );
}

// ---------------------------------------------------------------- page hero (hub pages)
export function PageHero({
  title, subtitle, badge, type, children,
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  badge?: React.ReactNode;
  type?: "service" | "material";
  children?: React.ReactNode;
}) {
  const isMaterial = type === "material";
  return (
    <header className={`relative overflow-hidden rounded-2xl ${isMaterial ? "bg-materials-header" : "bg-primary"} px-6 py-10 md:px-10 md:py-12`}>
      <div className="absolute inset-0 bg-grid-light" aria-hidden />
      <div className="absolute -left-16 -top-24 h-64 w-64 rounded-full bg-accent/20 blur-3xl" aria-hidden />
      <div className="relative">
        {badge && <div className="mb-3">{badge}</div>}
        <h1 className="text-2xl font-extrabold leading-relaxed text-white md:text-4xl md:leading-relaxed">{title}</h1>
        {subtitle && (
          <p className="mt-3 max-w-2xl text-sm leading-8 text-white/85 md:text-base">{subtitle}</p>
        )}
        {children && <div className="mt-6">{children}</div>}
      </div>
    </header>
  );
}

// ---------------------------------------------------------------- JSON-LD
export function JsonLd({ data }: { data: object | object[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

// ---------------------------------------------------------------- breadcrumbs
// Composed on the canonical ui/breadcrumb primitive (RTL separator: ChevronLeft).
export type Crumb = { label: string; href?: string };

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <Breadcrumb aria-label="مسیر صفحه" className="py-2">
      <BreadcrumbList className="gap-1 sm:gap-1">
        {items.map((c, i) => (
          <Fragment key={i}>
            {i > 0 && (
              <BreadcrumbSeparator>
                <ChevronLeft />
              </BreadcrumbSeparator>
            )}
            <BreadcrumbItem>
              {c.href ? (
                <Link href={c.href} className="hover:text-primary transition-colors">
                  {c.label}
                </Link>
              ) : (
                <BreadcrumbPage className="font-medium">{c.label}</BreadcrumbPage>
              )}
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

// ---------------------------------------------------------------- empty / loading
export function EmptyState({ title, description, icon }: { title: string; description?: string; icon?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed bg-card py-14 px-6 text-center">
      {icon && <div className="mb-3 text-muted-foreground">{icon}</div>}
      <p className="font-bold text-foreground">{title}</p>
      {description && <p className="mt-1 text-sm text-muted-foreground max-w-md">{description}</p>}
    </div>
  );
}

export function Spinner({ label = "در حال بارگذاری..." }: { label?: string }) {
  return (
    <div className="flex items-center justify-center py-16" role="status" aria-label={label}>
      <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-primary border-t-transparent" />
      <span className="sr-only">{label}</span>
    </div>
  );
}

// ---------------------------------------------------------------- skeleton grids
export function CardSkeletonGrid({ count = 3, className = "" }: { count?: number; className?: string }) {
  return (
    <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 ${className}`} aria-hidden>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-2xl border bg-card p-5 shadow-soft">
          <div className="flex items-center gap-3">
            <Skeleton className="h-11 w-11 rounded-full bg-muted" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-2/3 rounded bg-muted" />
              <Skeleton className="h-3 w-1/3 rounded bg-muted" />
            </div>
          </div>
          <div className="mt-4 space-y-2">
            <Skeleton className="h-3 w-full rounded bg-muted" />
            <Skeleton className="h-3 w-4/5 rounded bg-muted" />
          </div>
          <div className="mt-5 flex gap-2">
            <Skeleton className="h-9 flex-1 rounded-lg bg-muted" />
            <Skeleton className="h-9 w-20 rounded-lg bg-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- section heading
export function SectionHeading({
  title, subtitle, action, eyebrow,
}: { title: React.ReactNode; subtitle?: string; action?: React.ReactNode; eyebrow?: string }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
      <div>
        {eyebrow && (
          <span className="mb-1.5 inline-block rounded-full bg-secondary px-3 py-0.5 text-xs font-bold text-primary">{eyebrow}</span>
        )}
        <h2 className="flex items-center gap-3 text-xl font-extrabold text-foreground md:text-2xl">
          <span className="hidden sm:block h-7 w-1.5 rounded-full bg-accent" aria-hidden />
          {title}
        </h2>
        {subtitle && <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

// ---------------------------------------------------------------- JSON-LD helpers
export function faqJsonLd(faq: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export function breadcrumbJsonLd(items: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.label,
      ...(c.href ? { item: `https://hamyarsakhteman.ir${c.href}` } : {}),
    })),
  };
}

// ---------------------------------------------------------------- TARAZ brand marks (Wave 1)
/** TARAZ Datum Point mark — inline SVG (zero network fetch, no layout shift).
 *  Full color on light surfaces; `inverse` for dark surfaces. Values come
 *  from the token single source — no hardcoded hex (tokens contract rule 3).
 *  The Datum Amber point is the single signal mark and stays constant. */
export function TarazMark({
  size = 36,
  inverse = false,
  className,
}: {
  size?: number;
  inverse?: boolean;
  className?: string;
}) {
  const frame = inverse ? COLORS.light.background : COLORS.light.primary;
  const grid = inverse ? COLORS.light.background : COLORS.light.foreground;
  const gridOpacity = inverse ? 0.25 : 0.14;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label="نشان تراز"
      className={className}
    >
      <rect x="5" y="5" width="54" height="54" rx="14" fill="none" stroke={frame} strokeWidth="3.5" />
      <line x1="32" y1="5" x2="32" y2="59" stroke={grid} strokeOpacity={gridOpacity} strokeWidth="1.5" />
      <line x1="5" y1="32" x2="59" y2="32" stroke={grid} strokeOpacity={gridOpacity} strokeWidth="1.5" />
      <rect x="23" y="23" width="18" height="18" rx="5" fill={COLORS.light.accent} />
    </svg>
  );
}

/** Compact brand glyph — Datum Amber point on the Taraz Teal plate.
 *  Header/footer logo slot; reads down to 16px. Logotype usage —
 *  exempt from non-text contrast; amber constant across variants. */
export function TarazPlate({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <rect x="6.5" y="6.5" width="11" height="11" rx="3" fill={COLORS.light.accent} />
    </svg>
  );
}

// ---------------------------------------------------------------- datum section header
// Wave 3: numbered editorial section header — amber index plate + hairline rule
// (D-007). Moved here from the home rebuild so hub/category/editorial pages
// share one sheet-numbering language. Index numbers restart per page, like
// drawing sheets.

export function DatumSection({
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
