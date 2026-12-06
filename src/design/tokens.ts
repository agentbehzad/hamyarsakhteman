/**
 * TARAZ (تراز) — Design Tokens (single source of truth)
 * ========================================================
 * OMEGA ∞ v2 Wave 1: brand migration to the TARAZ identity. The token
 * architecture is unchanged (OMEGA 9 phases 3–8): this file mirrors
 * src/app/globals.css (`:root` / `.dark`) and feeds `bun run check:contrast`.
 *
 * Seed palette (transformation master prompt §6):
 *   Ink #101A24 · Taraz Teal #0E4A52 · Datum Amber #F2A413
 *   Background #F6F4F0 · Surface #FFFFFF · Border #E4E0D8 · Muted #5B6670
 *   Success #1F7A4D · Warning #B36B00 · Danger #B3261E · Info #1F5FA8
 *
 * Seed → token derivations (gate-driven, documented):
 *   - light warning #B36B00 → #A55F00: neither white (4.18) nor Ink (4.20)
 *     reaches 4.5:1 on the seed value; darkened one step (white 4.91).
 *     Ink-on-Datum-Amber remains the signal pattern via the accent pair (8.45).
 *   - --border is the interactive/UI-boundary token and must hold ≥3.0
 *     non-text (WCAG 1.4.11). The seed's #E4E0D8 is a 1.2:1 paper hairline,
 *     so it becomes the decorative `--hairline` token (datum grid + static
 *     separators) and `--border` uses warm graphite #7A7568.
 *   - Dark mode derives TARAZ tints (seed defines light only): primary is a
 *     lightened teal #6FB0B8; Datum Amber stays #F2A413 with Ink text.
 *
 * Contract:
 * 1. Every value in COLORS must match its CSS counterpart in
 *    src/app/globals.css (`:root` / `.dark`). The sync gate inside
 *    `bun run check:contrast` fails the build-check on any mismatch.
 * 2. Text contrast is enforced at WCAG AA (4.5:1 normal, 3:1 large).
 *    Non-text pairs (borders/inputs) are hard WARNs below 3.0 — Phase 8
 *    closure raised every pair to ≥3.0 and WARN remains a regression guard.
 * 3. Components must not hardcode brand hex. Import tokens from this file
 *    or consume the CSS variables / Tailwind utilities.
 *
 * Value policy: all values equal the TARAZ seed EXCEPT the two documented
 * derivations above. Sub-brand `mat-*` (بازار مصالح warm clay) is carried
 * over unchanged from the audited OMEGA 9 baseline; revisit at the Wave 6
 * materials rebuild.
 */

export type ThemeMode = "light" | "dark";

/** Full palette mirror of src/app/globals.css (:root / .dark). Keys are CSS var names without the leading `--`. */
export const COLORS: Record<ThemeMode, Readonly<Record<string, string>>> = {
  light: {
    background: "#f6f4f0",
    foreground: "#101a24",
    card: "#ffffff",
    "card-foreground": "#101a24",
    popover: "#ffffff",
    "popover-foreground": "#101a24",
    primary: "#0e4a52",
    "primary-foreground": "#ffffff",
    secondary: "#e8e3da",
    "secondary-foreground": "#0e4a52",
    muted: "#efebe3",
    "muted-foreground": "#5b6670",
    accent: "#f2a413",
    "accent-foreground": "#101a24",
    destructive: "#b3261e",
    "destructive-foreground": "#ffffff",
    success: "#1f7a4d",
    "success-foreground": "#ffffff",
    warning: "#a55f00", // seed #b36b00 darkened one step for AA (white 4.91)
    "warning-foreground": "#ffffff",
    info: "#1f5fa8",
    "info-foreground": "#ffffff",
    hairline: "#e4e0d8", // seed border value — decorative, NOT a UI boundary
    border: "#7a7568", // UI-boundary token — non-text ≥3.0
    input: "#6e695e",
    ring: "#0e4a52",
    "mat-primary": "#9a3412",
    "mat-strong": "#c2410c",
    "mat-accent": "#ea580c",
    "mat-ink": "#7c2d12",
    "mat-surface": "#fff7ed",
    "mat-border": "#a5713c",
    "mat-muted": "#ffedd5",
    "chart-1": "#0e4a52",
    "chart-2": "#f2a413",
    "chart-3": "#1f7a4d",
    "chart-4": "#1f5fa8",
    "chart-5": "#a5713c",
    sidebar: "#ffffff",
    "sidebar-foreground": "#101a24",
    "sidebar-primary": "#0e4a52",
    "sidebar-primary-foreground": "#ffffff",
    "sidebar-accent": "#e8e3da",
    "sidebar-accent-foreground": "#0e4a52",
    "sidebar-border": "#7a7568",
    "sidebar-ring": "#0e4a52",
    "scrollbar-thumb": "#c9c2b4",
    "scrollbar-thumb-hover": "#8a8578",
    "scrollbar-slim": "#c9c2b4",
  },
  dark: {
    background: "#0c1319",
    foreground: "#e9e6df",
    card: "#151c23",
    "card-foreground": "#e9e6df",
    popover: "#151c23",
    "popover-foreground": "#e9e6df",
    primary: "#6fb0b8", // lightened Taraz Teal — 7.02 on dark card
    "primary-foreground": "#0b1218",
    secondary: "#1b242c",
    "secondary-foreground": "#e2e1db",
    muted: "#1b242c",
    "muted-foreground": "#a8a296",
    accent: "#f2a413", // Datum Amber constant across modes — Ink text on top
    "accent-foreground": "#101a24",
    destructive: "#c6352c", // lightened danger for dark surfaces (white 5.32)
    "destructive-foreground": "#ffffff",
    success: "#3fa96f",
    "success-foreground": "#052e12",
    warning: "#f2a413",
    "warning-foreground": "#101a24",
    info: "#6b9bd2",
    "info-foreground": "#0b1218",
    hairline: "#262b31",
    border: "#77746a",
    input: "#837f73",
    ring: "#6fb0b8",
    "mat-primary": "#e07b48",
    "mat-strong": "#ea8a55",
    "mat-accent": "#f09a6a",
    "mat-ink": "#ffd9bd",
    "mat-surface": "#2b2018",
    "mat-border": "#a3764f",
    "mat-muted": "#362417",
    sidebar: "#151c23",
    "sidebar-foreground": "#e9e6df",
    "sidebar-primary": "#6fb0b8",
    "sidebar-primary-foreground": "#0b1218",
    "sidebar-accent": "#1b242c",
    "sidebar-accent-foreground": "#e2e1db",
    "sidebar-border": "#77746a",
    "sidebar-ring": "#6fb0b8",
    "scrollbar-thumb": "#3e434a",
    "scrollbar-thumb-hover": "#6b685e",
    "scrollbar-slim": "#3e434a",
  },
};

/** Brand anchors used by metadata (theme-color) and marketing surfaces.
 *  Each entry is mirrored as a static `@theme` color in src/app/globals.css
 *  (`--color-brand-deep`, `--color-materials-header`, `--color-hero-from/via/to`)
 *  — components consume the Tailwind utilities, never raw hex literals. */
export const BRAND = {
  /** Taraz Teal — «تراز» primary */
  primary: COLORS.light.primary,
  /** Datum Amber — the single signal color (≤5% of any screen, Ink text on top) */
  accent: COLORS.light.accent,
  /** deep teal for hero overlays / footer — utility: `bg-brand-deep` */
  deep: "#0b2f35",
  /** home hero gradient — utilities: `from-hero-from / via-hero-via / to-hero-to` */
  heroOverlay: { from: "#08272d", via: "#0b3a41", to: "#0e4a52" },
  /** materials hub header — utility: `bg-materials-header` */
  materialsHeader: "#0b3a41",
  themeColor: "#0e4a52",
} as const;

/** Chart palette for recharts (SVG fills — data series, not text). Synced with `chart-*` CSS vars. */
export const CHARTS = {
  series: {
    leads: "#0e4a52",
    won: "#1f7a4d",
    contacted: "#f2a413",
    lost: "#b3261e",
    violet: "#1f5fa8",
    cyan: "#a5713c",
  },
  neutral: {
    grid: "#e4e0d8",
    axisLabel: "#5b6670",
    cursor: "#a8a296",
  },
} as const;

/** Typography tokens. Vazirmatn Variable (100–900, OFL 1.1) — Persian type as architecture. */
export const TYPOGRAPHY = {
  fontSans: '"Vazirmatn", Tahoma, Arial, sans-serif',
  fontMono: '"Vazirmatn", Tahoma, monospace',
  weights: { regular: 400, medium: 500, bold: 700, black: 900 },
  lineHeight: { body: 1.8, heading: 1.5, article: 2.1 },
} as const;

/** Corner radius scale — single base, derived steps in globals.css `@theme`. */
export const RADIUS = { base: "0.75rem" } as const;

/** Motion tokens (consumed by .card-lift and future Framer Motion work). */
export const MOTION = {
  easing: {
    /** Signature ease — matches .card-lift / --ease-brand */
    outQuint: "cubic-bezier(0.22, 1, 0.36, 1)",
    standard: "cubic-bezier(0.4, 0, 0.2, 1)",
  },
  duration: { fast: "150ms", base: "250ms", slow: "400ms" },
} as const;

/** Layered elevation — mirrors .shadow-soft / .shadow-soft-lg / .shadow-cta utilities. */
export const ELEVATION = {
  soft: "0 1px 2px rgba(16, 26, 36, 0.04), 0 4px 16px -2px rgba(16, 26, 36, 0.08)",
  softLg: "0 2px 4px rgba(16, 26, 36, 0.05), 0 16px 40px -12px rgba(16, 26, 36, 0.18)",
  cta: "0 1px 2px rgba(14, 74, 82, 0.24), 0 8px 20px -6px rgba(14, 74, 82, 0.35)",
} as const;

// ─────────────────────────────────────────────────────────────────────────────
// WCAG contrast audit contract
// ─────────────────────────────────────────────────────────────────────────────

export type ContrastLevel = "AA-normal" | "AA-large" | "non-text";

export interface ContrastPair {
  /** foreground var name (without --) */
  fg: string;
  /** background var name (without --) */
  bg: string;
  mode: ThemeMode;
  level: ContrastLevel;
  /** where this pair appears in the product */
  where: string;
}

const TEXT_PAIRS: Array<[fg: string, bg: string, where: string]> = [
  ["foreground", "background", "body text"],
  ["card-foreground", "card", "card body"],
  ["popover-foreground", "popover", "menu/popover body"],
  ["primary-foreground", "primary", "primary button / CTA"],
  ["secondary-foreground", "secondary", "chips / soft badges"],
  ["muted-foreground", "background", "secondary copy on page"],
  ["muted-foreground", "card", "secondary copy on cards"],
  ["muted-foreground", "muted", "secondary copy on muted blocks"],
  ["accent-foreground", "accent", "amber highlight chips"],
  ["destructive-foreground", "destructive", "destructive button"],
  ["success-foreground", "success", "success badge"],
  ["warning-foreground", "warning", "warning badge"],
  ["primary", "background", "links / teal text on page"],
  ["primary", "card", "links / teal text on cards"],
  ["sidebar-foreground", "sidebar", "sidebar labels"],
  ["sidebar-accent-foreground", "sidebar-accent", "sidebar active item"],
  ["sidebar-primary-foreground", "sidebar-primary", "sidebar primary action"],
];

const TEXT_PAIRS_LIGHT_ONLY: Array<[fg: string, bg: string, where: string]> = [
  ["mat-ink", "mat-surface", "materials identity text on warm surface"],
  ["mat-ink", "mat-muted", "materials identity text on warm muted"],
];

const NON_TEXT_PAIRS: Array<[fg: string, bg: string, where: string]> = [
  ["border", "background", "page-level separators"],
  ["border", "card", "card borders"],
  ["input", "card", "input borders"],
  ["mat-border", "mat-surface", "materials card borders"],
];

function buildPairs(mode: ThemeMode): ContrastPair[] {
  const text: ContrastPair[] = TEXT_PAIRS.map(([fg, bg, where]) => ({
    fg,
    bg,
    where,
    mode,
    level: "AA-normal",
  }));
  const lightOnly = mode === "light" ? TEXT_PAIRS_LIGHT_ONLY : [];
  const extra: ContrastPair[] = lightOnly.map(([fg, bg, where]) => ({
    fg,
    bg,
    where,
    mode,
    level: "AA-normal",
  }));
  const nonText: ContrastPair[] = NON_TEXT_PAIRS.map(([fg, bg, where]) => ({
    fg,
    bg,
    where,
    mode,
    level: "non-text",
  }));
  return [...text, ...extra, ...nonText];
}

/** All audited pairs, light + dark. The gate (`bun run check:contrast`) iterates this. */
export const CONTRAST_PAIRS: ContrastPair[] = [
  ...buildPairs("light"),
  ...buildPairs("dark"),
];

/** Minimum ratios required per level. */
export const CONTRAST_REQUIREMENTS: Record<ContrastLevel, number> = {
  "AA-normal": 4.5,
  "AA-large": 3.0,
  "non-text": 3.0,
};
