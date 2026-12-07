"use client";

// ---------------------------------------------------------------------------
// Global command palette (Cmd+K / Ctrl+K) — Wave 2 tranche 1.
// Navigation-first palette over the hash-router; consumes TARAZ tokens only.
// Keyboard shortcut: Ctrl+K (Windows/Linux) / Cmd+K (macOS); also Ctrl+/.
// ---------------------------------------------------------------------------

import { useEffect, useState, useCallback } from "react";
import {
  Home, Hammer, Package, Store, HardHat, FolderKanban, Newspaper,
  Calculator, Wallet, ClipboardList, UserPlus, ShoppingBasket,
  LayoutDashboard, LogIn, SwatchBook, Search,
} from "lucide-react";
import {
  CommandDialog, CommandInput, CommandList, CommandEmpty,
  CommandGroup, CommandItem, CommandShortcut,
} from "@/components/ui/command";
import { navigate } from "@/lib/router";
import { useAuth } from "@/lib/auth-context";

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

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const { profile } = useAuth();

  const run = useCallback((item: CmdItem) => {
    setOpen(false);
    navigate(item.href);
  }, []);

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
    // Header trigger (and any future surface) opens the palette via this event.
    const onToggle = () => setOpen((o) => !o);
    window.addEventListener("keydown", onKey);
    window.addEventListener("hs-cmdk-toggle", onToggle);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("hs-cmdk-toggle", onToggle);
    };
  }, []);

  const panelHref =
    profile?.role === "admin" ? "/admin"
      : profile?.role === "pro" ? "/dashboard/pro"
        : "/dashboard";
  const panelLabel =
    profile?.role === "admin" ? "پنل مدیریت"
      : profile?.role === "pro" ? "پنل متخصص"
        : "پنل من";

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="جستجوی صفحه یا اقدام… (Ctrl+K)" aria-label="پالت فرمان" />
      <CommandList>
        <CommandEmpty>نتیجه‌ای یافت نشد.</CommandEmpty>
        <CommandGroup heading="ناوبری">
          {NAV_ITEMS.map((item) => <Row key={item.href} item={item} onSelect={run} />)}
        </CommandGroup>
        <CommandGroup heading="اقدامات">
          {ACTION_ITEMS.map((item) => <Row key={item.href} item={item} onSelect={run} />)}
        </CommandGroup>
        <CommandGroup heading="حساب">
          {profile ? (
            <Row item={{ href: panelHref, label: panelLabel, icon: LayoutDashboard }} onSelect={run} />
          ) : (
            <Row item={{ href: "/login", label: "ورود به حساب", icon: LogIn }} onSelect={run} />
          )}
        </CommandGroup>
        <CommandGroup heading="داخلی">
          {INTERNAL_ITEMS.map((item) => <Row key={item.href} item={item} onSelect={run} />)}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}

// Hint chip rendered beside the desktop search affordance (Wave 2 tranche 1:
// navigation-only palette; search/suggestions join the same dialog in tranche 2).
export function CommandHint() {
  return (
    <span className="hidden items-center gap-1 rounded-md border bg-muted px-1.5 py-0.5 text-[10px] font-bold text-muted-foreground lg:inline-flex" dir="ltr">
      <Search className="h-3 w-3" aria-hidden />
      Ctrl+K
    </span>
  );
}
