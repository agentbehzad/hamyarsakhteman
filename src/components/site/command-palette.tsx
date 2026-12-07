"use client";

// ---------------------------------------------------------------------------
// Global command palette (Cmd+K / Ctrl+K) — Wave 2 tranche 2.
// Navigation groups + LIVE SEARCH across products, pros and posts: debounced
// (250ms) parallel fetches to /api/products, /api/pros, /api/posts; results
// deep-link into the hash-router pages (/market/product/:slug, /pros/:slug,
// /blog/:slug) with "see all" rows landing on the listing pages (?q=).
// cmdk's client-side filter is OFF (shouldFilter=false): the server already
// filtered the hits and client filtering would wrongly hide bio/category
// matches. Navigation groups render only while the palette is in nav mode.
// Consumes TARAZ tokens only. No new runtime deps.
// ---------------------------------------------------------------------------

import { useEffect, useState, useCallback } from "react";
import {
  Home, Hammer, Package, Store, HardHat, FolderKanban, Newspaper,
  Calculator, Wallet, ClipboardList, UserPlus, ShoppingBasket,
  LayoutDashboard, LogIn, SwatchBook, Search, ArrowLeft, Loader2, SearchX,
} from "lucide-react";
import {
  CommandDialog, CommandInput, CommandList, CommandEmpty,
  CommandGroup, CommandItem, CommandShortcut, CommandSeparator,
} from "@/components/ui/command";
import { navigate } from "@/lib/router";
import { useAuth } from "@/lib/auth-context";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { money, toFa } from "@/lib/format";

type CmdItem = { href: string; label: string; icon: React.ComponentType<{ className?: string }>; shortcut?: string };

const NAV_ITEMS: CmdItem[] = [
  { href: "/", label: "خانه", icon: Home, shortcut: "G H" },
  { href: "/services", label: "خدمات ساختمانی", icon: Hammer, shortcut: "G S" },
  { href: "/materials", label: "مرکز مصالح", icon: Package, shortcut: "G M" },
  { href: "/market", label: "بازار مصالح", icon: Store, shortcut: "G B" },
  { href: "/pros", label: "متخصصان", icon: HardHat, shortcut: "G P" },
  { href: "/projects", label: "نمونه‌کارها", icon: FolderKanban, shortcut: "G K" },
  { href: "/blog", label: "بلاگ و راهنما", icon: Newspaper, shortcut: "G L" },
  { href: "/calculators", label: "ماشین‌حساب‌ها", icon: Calculator, shortcut: "G C" },
  { href: "/estimator", label: "برآورد هزینه ساخت", icon: Wallet },
];

const ACTION_ITEMS: CmdItem[] = [
  { href: "/request", label: "ثبت درخواست تماس", icon: ClipboardList, shortcut: "R" },
  { href: "/register-pro", label: "ثبت‌نام متخصص", icon: UserPlus },
  { href: "/cart", label: "سبد خرید مصالح", icon: ShoppingBasket },
];

const INTERNAL_ITEMS: CmdItem[] = [
  { href: "/design-system", label: "طراحی‌نما (داخلی)", icon: SwatchBook },
];

function Row({ item, onSelect }: { item: CmdItem; onSelect: (item: CmdItem) => void }) {
  return (
    <CommandItem onSelect={() => onSelect(item)} value={`${item.label} ${item.href}`}>
      <item.icon className="h-4 w-4 text-muted-foreground" aria-hidden />
      <span>{item.label}</span>
      {item.shortcut && <CommandShortcut className="text-muted-foreground" dir="ltr">{item.shortcut}</CommandShortcut>}
    </CommandItem>
  );
}

// --- live-search hits --------------------------------------------------------

type ProductHit = { id: number; slug: string; title: string; price: number; cityName: string; categoryName: string };
type ProHit = { id: number; slug: string; title: string; cityName: string; categoryName: string; ratingAvg: number };
type PostHit = { slug: string; title: string; category: string };

type SearchState = {
  products: ProductHit[];
  pros: ProHit[];
  posts: PostHit[];
  productsTotal: number;
  prosTotal: number;
  postsTotal: number;
};

const EMPTY_SEARCH: SearchState = {
  products: [], pros: [], posts: [],
  productsTotal: 0, prosTotal: 0, postsTotal: 0,
};

function HitRow({
  value, icon: Icon, title, meta, trailing, onSelect,
}: {
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  meta?: string;
  trailing?: string;
  onSelect: () => void;
}) {
  return (
    <CommandItem value={value} onSelect={onSelect} className="gap-2">
      <Icon className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
      <span className="truncate">{title}</span>
      {meta && <span className="hidden truncate text-xs text-muted-foreground sm:inline">{meta}</span>}
      {trailing && <span className="ms-auto shrink-0 text-xs font-bold text-muted-foreground">{trailing}</span>}
    </CommandItem>
  );
}

function SeeAllRow({ href, label, total, onSelect }: { href: string; label: string; total: number; onSelect: (href: string) => void }) {
  return (
    <CommandItem value={`all:${href}`} onSelect={() => onSelect(href)} className="gap-2">
      <ArrowLeft className="h-4 w-4 shrink-0 text-primary" aria-hidden />
      <span>{label}</span>
      <span className="ms-auto shrink-0 rounded-full bg-secondary px-1.5 py-0.5 text-[10px] font-bold text-secondary-foreground">
        {toFa(total)} نتیجه
      </span>
    </CommandItem>
  );
}

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const { profile } = useAuth();

  // Live search: debounce the raw query, then fire one parallel round of
  // fetches. >= 2 chars triggers search; below that the palette stays in
  // navigation mode. `searching` is DERIVED (loaded-tag mismatch), not stored:
  // no synchronous setState in the effect, so a keystroke immediately flips
  // the surface back to the loading state and stale results never render.
  const debouncedQuery = useDebouncedValue(query.trim(), 250);
  const searchActive = debouncedQuery.length >= 2;
  const [loaded, setLoaded] = useState<{ q: string; results: SearchState } | null>(null);
  const searching = searchActive && (loaded === null || loaded.q !== debouncedQuery);
  const results = loaded?.q === debouncedQuery ? loaded.results : EMPTY_SEARCH;

  const run = useCallback((href: string) => {
    setOpen(false);
    setQuery("");
    navigate(href);
  }, []);

  const runItem = useCallback((item: CmdItem) => run(item.href), [run]);

  // Global shortcuts: Ctrl+K / Cmd+K (also Ctrl+/) toggle the palette; the
  // header trigger button and the mobile-sheet entry open it via the
  // "hs-cmdk-toggle" custom event (Wave 2 tranche 1 wiring, kept intact).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === "/" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    const onToggle = () => setOpen((o) => !o);
    window.addEventListener("keydown", onKey);
    window.addEventListener("hs-cmdk-toggle", onToggle);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("hs-cmdk-toggle", onToggle);
    };
  }, []);

  useEffect(() => {
    if (!open || !searchActive) return; // nav mode — nothing to fetch
    const ctrl = new AbortController();
    const q = encodeURIComponent(debouncedQuery);
    Promise.allSettled([
      fetch(`/api/products?pageSize=4&q=${q}`, { signal: ctrl.signal }).then((r) => (r.ok ? r.json() : { items: [], total: 0 })),
      fetch(`/api/pros?q=${q}`, { signal: ctrl.signal }).then((r) => (r.ok ? r.json() : { items: [], total: 0 })),
      fetch(`/api/posts?q=${q}`, { signal: ctrl.signal }).then((r) => (r.ok ? r.json() : { items: [] })),
    ]).then(([p, pr, po]) => {
      if (ctrl.signal.aborted) return;
      setLoaded({
        q: debouncedQuery,
        results: {
          products: p.status === "fulfilled" ? (p.value.items as ProductHit[]).slice(0, 4) : [],
          productsTotal: p.status === "fulfilled" ? (p.value.total as number) : 0,
          pros: pr.status === "fulfilled" ? (pr.value.items as ProHit[]).slice(0, 4) : [],
          prosTotal: pr.status === "fulfilled" ? (pr.value.total as number) : 0,
          posts: po.status === "fulfilled" ? (po.value.items as PostHit[]).slice(0, 4) : [],
          postsTotal: po.status === "fulfilled" ? (po.value.items as PostHit[]).length : 0,
        },
      });
    });
    return () => ctrl.abort();
  }, [open, searchActive, debouncedQuery]);

  const hasResults = results.products.length + results.pros.length + results.posts.length > 0;

  const panelHref =
    profile?.role === "admin" ? "/admin"
      : profile?.role === "pro" ? "/dashboard/pro"
        : "/dashboard";
  const panelLabel =
    profile?.role === "admin" ? "پنل مدیریت"
      : profile?.role === "pro" ? "پنل متخصص"
        : "پنل من";

  return (
    <CommandDialog
      open={open}
      onOpenChange={(o) => { setOpen(o); if (!o) setQuery(""); }}
      commandProps={{ shouldFilter: false }}
    >
      <CommandInput
        value={query}
        onValueChange={setQuery}
        placeholder="جستجوی محصول، متخصص، مقاله یا صفحه… (Ctrl+K)"
        aria-label="پالت فرمان"
      />
      <CommandList>
        {searchActive ? (
          searching ? (
            <div className="flex items-center gap-2 px-3 py-6 text-sm text-muted-foreground" role="status" aria-live="polite">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              در حال جستجو…
            </div>
          ) : hasResults ? (
            <>
              {results.products.length > 0 && (
                <CommandGroup heading="محصولات بازار">
                  {results.products.map((p) => (
                    <HitRow
                      key={p.slug}
                      value={`p:${p.slug}`}
                      icon={Package}
                      title={p.title}
                      meta={`${p.categoryName} · ${p.cityName}`}
                      trailing={money(p.price)}
                      onSelect={() => run(`/market/product/${p.slug}`)}
                    />
                  ))}
                </CommandGroup>
              )}
              {results.pros.length > 0 && (
                <CommandGroup heading="متخصصان">
                  {results.pros.map((pr) => (
                    <HitRow
                      key={pr.slug}
                      value={`pro:${pr.slug}`}
                      icon={HardHat}
                      title={pr.title}
                      meta={`${pr.categoryName} · ${pr.cityName}`}
                      trailing={`★ ${toFa(pr.ratingAvg.toFixed(1))}`}
                      onSelect={() => run(`/pros/${pr.slug}`)}
                    />
                  ))}
                </CommandGroup>
              )}
              {results.posts.length > 0 && (
                <CommandGroup heading="مقالات">
                  {results.posts.map((po) => (
                    <HitRow
                      key={po.slug}
                      value={`post:${po.slug}`}
                      icon={Newspaper}
                      title={po.title}
                      meta={po.category}
                      onSelect={() => run(`/blog/${po.slug}`)}
                    />
                  ))}
                </CommandGroup>
              )}
              <CommandSeparator />
              <CommandGroup heading="همه نتایج">
                {results.productsTotal > 0 && (
                  <SeeAllRow href={`/market?q=${encodeURIComponent(debouncedQuery)}`} label="در بازار مصالح" total={results.productsTotal} onSelect={run} />
                )}
                {results.prosTotal > 0 && (
                  <SeeAllRow href={`/pros?q=${encodeURIComponent(debouncedQuery)}`} label="در فهرست متخصصان" total={results.prosTotal} onSelect={run} />
                )}
                {results.postsTotal > 0 && (
                  <SeeAllRow href={`/blog?q=${encodeURIComponent(debouncedQuery)}`} label="در بلاگ" total={results.postsTotal} onSelect={run} />
                )}
              </CommandGroup>
            </>
          ) : (
            <div className="flex flex-col items-center gap-2 px-3 py-8 text-sm text-muted-foreground">
              <SearchX className="h-5 w-5" aria-hidden />
              <span>
                نتیجه‌ای برای «{debouncedQuery}» یافت نشد.
              </span>
            </div>
          )
        ) : (
          <>
            <CommandEmpty>نتیجه‌ای یافت نشد.</CommandEmpty>
            <CommandGroup heading="ناوبری">
              {NAV_ITEMS.map((item) => <Row key={item.href} item={item} onSelect={runItem} />)}
            </CommandGroup>
            <CommandGroup heading="اقدامات">
              {ACTION_ITEMS.map((item) => <Row key={item.href} item={item} onSelect={runItem} />)}
            </CommandGroup>
            <CommandGroup heading="حساب">
              {profile ? (
                <Row item={{ href: panelHref, label: panelLabel, icon: LayoutDashboard }} onSelect={runItem} />
              ) : (
                <Row item={{ href: "/login", label: "ورود به حساب", icon: LogIn }} onSelect={runItem} />
              )}
            </CommandGroup>
            <CommandGroup heading="داخلی">
              {INTERNAL_ITEMS.map((item) => <Row key={item.href} item={item} onSelect={runItem} />)}
            </CommandGroup>
          </>
        )}
      </CommandList>
    </CommandDialog>
  );
}

// Hint chip rendered beside the desktop search affordance (Wave 2 tranche 2:
// the palette now carries live search over products/pros/posts — the chip
// stays as the discoverability affordance).
export function CommandHint() {
  return (
    <span className="hidden items-center gap-1 rounded-md border bg-muted px-1.5 py-0.5 text-[10px] font-bold text-muted-foreground lg:inline-flex" dir="ltr">
      <Search className="h-3 w-3" aria-hidden />
      Ctrl+K
    </span>
  );
}
