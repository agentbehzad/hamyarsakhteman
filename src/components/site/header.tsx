"use client";

import { useState, useMemo, useSyncExternalStore } from "react";
import { Menu, Phone, LayoutDashboard, LogOut, Shield, ChevronDown, ShoppingCart, Search } from "lucide-react";
import Link, { useRoute } from "@/lib/router";
import { useAuth } from "@/lib/auth-context";
import { useCart, cartCount } from "@/lib/cart-store";
import { useBootstrap } from "./bootstrap-context";
import {
  buildCategoryIndex,
  categoryHref,
  subtreeProCount,
  typeBase,
  typeBaseTitle,
  type CategoryIndex,
} from "@/lib/taxonomy";
import { toFa } from "@/lib/format";
import { CategoryIcon, TarazPlate } from "./shared";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

const PANELS = [
  { type: "service" as const, href: "/services", label: "خدمات" },
  { type: "material" as const, href: "/materials", label: "مصالح" },
];

// Wave 3 t1 incident: at lg (1024–1279) the full nav + actions overflowed the
// sticky bar by ~224px (caught by the new 6-viewport sweep). Secondary links
// (blog/pricing/about) and the support phone now show from xl up; below xl
// they remain reachable via the mobile sheet, command palette and footer.
const FLAT_NAV: { href: string; label: string; xlOnly?: boolean }[] = [
  { href: "/pros", label: "متخصصان" },
  { href: "/market", label: "بازار مصالح" },
  { href: "/projects", label: "نمونه‌کارها" },
  { href: "/calculators", label: "ابزارها" },
  { href: "/blog", label: "بلاگ", xlOnly: true },
  { href: "/pricing", label: "کمیسیون", xlOnly: true },
  { href: "/about", label: "درباره ما", xlOnly: true },
];

function MegaPanel({
  idx, type, counts, onNavigate,
}: {
  idx: CategoryIndex;
  type: "service" | "material";
  counts: Map<string, number>;
  onNavigate: () => void;
}) {
  return (
    <div>
      {/* Top strip */}
      <div className="flex items-center justify-between border-b bg-muted/50 px-6 py-3">
        <span className="text-sm font-bold text-foreground">{typeBaseTitle(type)} — ساختار ۵ سطحی</span>
        <div className="flex items-center gap-4">
          {type === "material" && (
            <Link
              href="/market"
              onClick={onNavigate}
              className="rounded-full bg-mat-primary px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-mat-strong"
            >
              ورود به بازار مصالح
            </Link>
          )}
          <Link
            href={typeBase(type)}
            onClick={onNavigate}
            className="text-xs text-primary hover:underline"
          >
            مشاهده همه
          </Link>
        </div>
      </div>

      {/* Body: sectors grid */}
      <div className="grid grid-cols-2 gap-x-6 gap-y-6 px-6 py-5 md:grid-cols-3">
        {idx.roots.map((root) => (
          <div key={root.id} className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                <CategoryIcon icon={root.icon} className="h-4 w-4" />
              </span>
              <Link
                href={categoryHref(root, { idx })}
                onClick={onNavigate}
                className="truncate text-sm font-bold text-foreground transition-colors hover:text-primary"
              >
                {root.name}
              </Link>
            </div>
            {root.description && (
              <p className="mt-1 line-clamp-1 text-[11px] leading-5 text-muted-foreground">
                {root.description}
              </p>
            )}
            <ul className="mt-2 space-y-1">
              {(idx.childrenOf.get(root.id) ?? []).map((ch) => {
                const count = subtreeProCount(idx, ch, counts);
                return (
                  <li key={ch.id}>
                    <Link
                      href={categoryHref(ch, { idx })}
                      onClick={onNavigate}
                      className="flex items-center justify-between gap-2 rounded-md px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-primary"
                    >
                      <span className="truncate">{ch.name}</span>
                      {count > 0 && (
                        <span
                          className="shrink-0 rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-bold text-primary"
                          aria-label={`${toFa(count)} متخصص`}
                        >
                          {toFa(count)}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      {/* Bottom strip */}
      <div className="flex items-center justify-between border-t bg-muted/30 px-6 py-3">
        <span className="text-xs text-muted-foreground">متخصص در تخصص دقیق خود ثبت‌نام کنید</span>
        <Link
          href="/register-pro"
          onClick={onNavigate}
          className="text-xs font-bold text-primary hover:underline"
        >
          ثبت‌نام متخصص
        </Link>
      </div>
    </div>
  );
}

function CartButton() {
  const items = useCart((s) => s.items);
  // hydration-safe mount detection (server snapshot false, client true)
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const count = mounted ? cartCount(items) : 0;
  return (
    <Link
      href="/cart"
      className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-mat-border bg-mat-surface text-mat-primary transition-colors hover:bg-mat-muted"
      ariaLabel={`سبد خرید مصالح${count > 0 ? `، ${toFa(count)} قلم` : ""}`}
    >
      <ShoppingCart className="h-4.5 w-4.5" aria-hidden />
      {count > 0 && (
        <span className="absolute -top-1.5 -end-1.5 flex min-w-5 items-center justify-center rounded-full bg-mat-primary px-1 py-0.5 text-[10px] font-extrabold text-white" aria-hidden>
          {toFa(count)}
        </span>
      )}
    </Link>
  );
}

export function Header() {
  const route = useRoute();
  const { profile, logout } = useAuth();
  const { data } = useBootstrap();
  const [open, setOpen] = useState(false);
  const [mega, setMega] = useState<"service" | "material" | null>(null);
  const [mobileExpand, setMobileExpand] = useState<"service" | "material" | null>(null);

  const isActive = (href: string) => route.path === href || route.path.startsWith(href + "/");

  const indexes = useMemo(() => {
    const out: Partial<Record<"service" | "material", CategoryIndex>> = {};
    if (data.categories.length) {
      out.service = buildCategoryIndex(data.categories.filter((c) => c.type === "service"));
      out.material = buildCategoryIndex(data.categories.filter((c) => c.type === "material"));
    }
    return out;
  }, [data.categories]);

  const countsMap = useMemo(
    () => new Map(data.categoryCounts.map((cc) => [cc.categoryId, cc.count])),
    [data.categoryCounts]
  );

  const panelHref = profile?.role === "admin" ? "/admin" : profile?.role === "pro" ? "/dashboard/pro" : "/dashboard";

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/70 bg-card/95 shadow-soft backdrop-blur supports-[backdrop-filter]:bg-card/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4">
        {/* Logo */}
        <Link href="/" className="group flex shrink-0 items-center gap-2" ariaLabel="همیارساختمان — صفحه اصلی">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary transition-transform group-hover:scale-105">
            <TarazPlate className="h-5 w-5" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-bold text-foreground">همیارساختمان</span>
            <span className="hidden text-[11px] text-muted-foreground sm:block">ساختن، با همیار مطمئن</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="ناوبری اصلی">
          {PANELS.map((p) => (
            <div
              key={p.href}
              className="relative"
              onMouseEnter={() => setMega(p.type)}
              onMouseLeave={() => setMega((m) => (m === p.type ? null : m))}
              onKeyDown={(e) => {
                // Wave 2 a11y: Escape closes the open mega panel from anywhere inside it.
                if (e.key === "Escape" && mega === p.type) setMega(null);
              }}
            >
              <Button
                type="button"
                variant="ghost"
                aria-expanded={mega === p.type}
                onClick={() => setMega((m) => (m === p.type ? null : p.type))}
                className={`h-9 gap-1 rounded-lg px-3 text-sm font-medium transition-colors ${
                  mega === p.type || isActive(p.href)
                    ? "bg-secondary text-secondary-foreground hover:bg-secondary/80 hover:text-secondary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {p.label}
                <ChevronDown className={`size-3.5 transition-transform ${mega === p.type ? "rotate-180" : ""}`} aria-hidden />
              </Button>
              {mega === p.type && indexes[p.type] && (
                <div className="absolute inset-x-0 top-full z-50 pt-2">
                  <div
                    className="w-[860px] max-w-[92vw] overflow-hidden rounded-2xl border bg-card p-0 shadow-soft-lg"
                    onMouseEnter={() => setMega(p.type)}
                    onMouseLeave={() => setMega(null)}
                  >
                    <MegaPanel
                      idx={indexes[p.type]!}
                      type={p.type}
                      counts={countsMap}
                      onNavigate={() => setMega(null)}
                    />
                  </div>
                </div>
              )}
            </div>
          ))}
          {FLAT_NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                n.xlOnly ? "hidden xl:inline-flex " : ""
              }${
                isActive(n.href) ? "bg-secondary text-secondary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Command palette trigger — opens the global ⌘K dialog (Wave 2).
              hidden below sm: the mobile sheet carries the same action. */}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="hidden h-9 w-9 text-muted-foreground hover:text-foreground sm:inline-flex"
            aria-label="جستجو و ناوبری (Ctrl+K)"
            onClick={() => window.dispatchEvent(new Event("hs-cmdk-toggle"))}
          >
            <Search className="h-4.5 w-4.5" aria-hidden />
          </Button>
          {/* Cart entry — copper marketplace identity, hydration-safe badge */}
          <CartButton />
          {data.settings?.site_phone && (
            <a
              href={`tel:${data.settings.site_phone}`}
              className="hidden items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium text-primary transition-colors hover:bg-secondary xl:flex"
              aria-label={`تماس با پشتیبانی ${data.settings.site_phone}`}
            >
              <Phone className="h-4 w-4" aria-hidden />
              <span dir="ltr">{data.settings.site_phone}</span>
            </a>
          )}
          <Button asChild className="bg-accent font-bold text-accent-foreground shadow-cta hover:bg-accent/90">
            <Link href="/request">ثبت درخواست</Link>
          </Button>

          {profile ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="hidden sm:inline-flex">
                  <LayoutDashboard className="me-1.5 h-4 w-4" aria-hidden />
                  {profile.fullName || "حساب من"}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuLabel className="text-xs text-muted-foreground" dir="ltr">
                  {profile.email}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href={panelHref}>
                    <LayoutDashboard className="me-2 h-4 w-4" aria-hidden />
                    {profile.role === "admin" ? "پنل مدیریت" : profile.role === "pro" ? "پنل متخصص" : "پنل من"}
                  </Link>
                </DropdownMenuItem>
                {profile.role === "pro" && !profile.proVerified && (
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard/pro/profile">
                      <Shield className="me-2 h-4 w-4" aria-hidden />
                      وضعیت تأیید
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => {
                    logout();
                    toast.success("از حساب خود خارج شدید");
                  }}
                >
                  <LogOut className="me-2 h-4 w-4" aria-hidden />
                  خروج
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button variant="outline" size="sm" asChild className="hidden sm:inline-flex">
              <Link href="/login">ورود</Link>
            </Button>
          )}

          {/* Mobile menu */}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="lg:hidden" aria-label="باز کردن منو">
                <Menu className="h-5 w-5" aria-hidden />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72 overflow-y-auto">
              <div>
                <SheetTitle className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                    <TarazPlate className="h-4 w-4" />
                  </span>
                  همیارساختمان
                </SheetTitle>
                <SheetDescription className="sr-only">منوی ناوبری موبایل همیارساختمان</SheetDescription>
                <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                  خدمات و مصالح ساختمانی در تکاب — ساختن، با همیار مطمئن
                </p>
              </div>
              <nav className="mt-1 flex flex-col gap-1" aria-label="منوی موبایل">
                {/* Wave 2: mobile entry to the command palette (trigger is hidden below sm) */}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => { setOpen(false); window.dispatchEvent(new Event("hs-cmdk-toggle")); }}
                  className="h-auto justify-start rounded-lg px-3 py-2.5 text-start text-sm font-medium text-foreground"
                >
                  <Search className="me-2 h-4 w-4" aria-hidden />
                  جستجو و ناوبری
                </Button>
                <p className="mt-1 px-3 text-[11px] font-bold text-muted-foreground">دسته‌بندی‌ها</p>
                {PANELS.map((p) => (
                  <div key={p.href}>
                    <div className="flex items-center justify-between">
                      <Link
                        href={p.href}
                        onClick={() => setOpen(false)}
                        className={`flex-1 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${isActive(p.href) ? "bg-secondary text-secondary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
                      >
                        {p.label}
                      </Link>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setMobileExpand((e) => (e === p.type ? null : p.type))}
                        aria-label={`بازکردن زیرمجموعه‌های ${p.label}`}
                        aria-expanded={mobileExpand === p.type}
                        className="rounded-lg px-2"
                      >
                        <ChevronDown className={`size-4 transition-transform ${mobileExpand === p.type ? "rotate-180" : ""}`} aria-hidden />
                      </Button>
                    </div>
                    {mobileExpand === p.type && indexes[p.type] && (
                      <div className="mt-1 me-4 border-e-2 border-secondary pe-2">
                        {indexes[p.type]!.roots.map((r) => (
                          <div key={r.id} className="py-1">
                            <Link
                              href={categoryHref(r, { idx: indexes[p.type]! })}
                              onClick={() => setOpen(false)}
                              className="block rounded-md px-2 py-1 text-sm font-bold text-foreground hover:bg-muted"
                            >
                              {r.name}
                            </Link>
                            {(indexes[p.type]!.childrenOf.get(r.id) ?? []).slice(0, 5).map((ch) => (
                              <Link
                                key={ch.id}
                                href={categoryHref(ch, { idx: indexes[p.type]! })}
                                onClick={() => setOpen(false)}
                                className="block truncate rounded-md px-4 py-1 text-xs text-muted-foreground hover:bg-muted"
                              >
                                {ch.name}
                              </Link>
                            ))}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                <p className="mt-2 px-3 text-[11px] font-bold text-muted-foreground">دسترسی سریع</p>
                {FLAT_NAV.map((n) => (
                  <Link
                    key={n.href}
                    href={n.href}
                    onClick={() => setOpen(false)}
                    className={`rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${isActive(n.href) ? "bg-secondary text-secondary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
                  >
                    {n.label}
                  </Link>
                ))}
                <div className="my-2 h-px bg-border" />
                <p className="px-3 text-[11px] font-bold text-muted-foreground">اقدامات</p>
                <Link href="/request" onClick={() => setOpen(false)} className="rounded-lg bg-accent px-3 py-2.5 text-sm font-bold text-accent-foreground">
                  ثبت درخواست تماس
                </Link>
                {profile ? (
                  <>
                    <Button
                      asChild
                      className="h-auto justify-start rounded-lg bg-secondary px-3 py-2.5 text-start text-sm font-bold text-secondary-foreground has-[>svg]:px-3"
                    >
                      <Link href={panelHref} onClick={() => setOpen(false)}>
                        {profile.role === "admin" ? "پنل مدیریت" : profile.role === "pro" ? "پنل متخصص" : "پنل من"}
                      </Link>
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => { logout(); setOpen(false); toast.success("از حساب خود خارج شدید"); }}
                      className="h-auto justify-start rounded-lg px-3 py-2.5 text-start text-sm font-medium text-destructive hover:text-destructive"
                    >
                      خروج از حساب
                    </Button>
                  </>
                ) : (
                  <Button asChild variant="outline" className="h-auto justify-start rounded-lg px-3 py-2.5 text-start text-sm font-bold dark:bg-transparent">
                    <Link href="/login" onClick={() => setOpen(false)}>
                      ورود / ثبت‌نام
                    </Link>
                  </Button>
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
