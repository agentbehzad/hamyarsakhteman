/**
 * HamyarSakhteman — Design Tokens (single source of truth)
 * ========================================================
 * Phase 3 of the OMEGA upgrade. Architecture pattern adopted from the
 * Kashi design system (MIT, © 2026 Kashi contributors) — see
 * docs/PHASE2_DESIGN_RESEARCH.md. License compliance notes will live in
 * docs/THIRD_PARTY_NOTICES.md from the first vendored component onward.
 *
 * Contract:
 * 1. Every value in COLORS must match its CSS counterpart in
 *    src/app/globals.css (`:root` / `.dark`). The sync gate inside
 *    `bun run check:contrast` fails the build-check on any mismatch.
 * 2. Text contrast is enforced at WCAG AA (4.5:1 normal, 3:1 large).
 *    Non-text pairs (borders/inputs) are reported as warnings; the Phase 8
 *    a11y pass raised every pair to ≥3.0 (WCAG 1.4.11) — WARN remains as a
 *    regression guard.
 * 3. Components must not hardcode brand hex. Import tokens from this file
 *    (Phase 4 migrates the audited M2 offenders).
 *
 * Value policy: all values equal the audited baseline (commit 4ee27eb)
 * EXCEPT four gate-driven AA fixes made in Phase 3:
 *   - light `success`   #16a34a → #15803d  (white text 3.30 → 5.01)
 *   - light `warning`   #d97706 → #b45309  (white text 3.18 → 5.02)
 *   - dark  `destructive` #ef4444 → #dc2626 (white text 3.76 → 4.83)
 *   - dark  `primary`   #3f8ba3 → #4d9ab3  (teal text on dark card 4.11 → 4.98;
 *     mirrors into dark ring/sidebar-primary — buttons improve to 5.99)
 *
 * Phase 8 (a11y) non-text AA closure — every border/input pair ≥3.0:
 *   - light border #dde6ea → #7c929d (vs bg 3.08 / vs card 3.25) · sidebar-border mirrors
 *   - light input  #cfdde3 → #708b96 (vs card 3.61)
 *   - light mat-border #fed7aa → #a5713c (vs mat-surface 3.93)
 *   - dark border #24353e → #5e7079 (vs bg 3.43 / vs card 3.08) · sidebar-border mirrors
 *   - dark input  #2c3f4a → #62737c (vs card 3.23)
 *   - dark mat-border #4a3324 → #a3764f (vs mat-surface 3.98)
 */

export type ThemeMode = "light" | "dark";

/** Full palette mirror of src/app/globals.css (:root / .dark). Keys are CSS var names without the leading `--`. */
export const COLORS: Record<ThemeMode, Readonly<Record<string, string>>> = {
  light: {
    background: "#f7f9fa",
    foreground: "#1a2b32",
    card: "#ffffff",
    "card-foreground": "#1a2b32",
    popover: "#ffffff",
    "popover-foreground": "#1a2b32",
    primary: "#1e5f74",
    "primary-foreground": "#ffffff",
    secondary: "#e8f0f2",
    "secondary-foreground": "#163f4d",
    muted: "#eef2f4",
    "muted-foreground": "#5b6b73",
    accent: "#f59e0b",
    "accent-foreground": "#422f07",
    destructive: "#dc2626",
    "destructive-foreground": "#ffffff",
    "success": "#15803d", // Phase 3 AA fix (was #16a34a)
    "success-foreground": "#ffffff",
    "warning": "#b45309", // Phase 3 AA fix (was #d97706)
    "warning-foreground": "#ffffff",
    border: "#7c929d",
    input: "#708b96",
    ring: "#1e5f74",
    "mat-primary": "#9a3412",
    "mat-strong": "#c2410c",
    "mat-accent": "#ea580c",
    "mat-ink": "#7c2d12",
    "mat-surface": "#fff7ed",
    "mat-border": "#a5713c",
    "mat-muted": "#ffedd5",
    "chart-1": "#1e5f74",
    "chart-2": "#f59e0b",
    "chart-3": "#16a34a",
    "chart-4": "#7c3aed",
    "chart-5": "#0891b2",
    sidebar: "#ffffff",
    "sidebar-foreground": "#1a2b32",
    "sidebar-primary": "#1e5f74",
    "sidebar-primary-foreground": "#ffffff",
    "sidebar-accent": "#e8f0f2",
    "sidebar-accent-foreground": "#163f4d",
    "sidebar-border": "#7c929d",
    "sidebar-ring": "#1e5f74",
    "scrollbar-thumb": "#b9c9d1",
    "scrollbar-thumb-hover": "#8fa7b2",
    "scrollbar-slim": "#b9cbd3",
  },
  dark: {
    background: "#0f1a1f",
    foreground: "#e8f0f2",
    card: "#16242b",
    "card-foreground": "#e8f0f2",
    popover: "#16242b",
    "popover-foreground": "#e8f0f2",
    "primary": "#4d9ab3", // Phase 3 AA fix (was #3f8ba3): teal-on-dark-card 4.11 → 4.98
    "primary-foreground": "#081418",
    secondary: "#1d313a",
    "secondary-foreground": "#cfe0e6",
    muted: "#1d313a",
    "muted-foreground": "#93a7b0",
    accent: "#f59e0b",
    "accent-foreground": "#201403",
    "destructive": "#dc2626", // Phase 3 AA fix (was #ef4444)
    "destructive-foreground": "#ffffff",
    success: "#22c55e",
    "success-foreground": "#052e12",
    warning: "#f59e0b",
    "warning-foreground": "#201403",
    border: "#5e7079",
    input: "#62737c",
    ring: "#4d9ab3", // mirrors dark primary (Phase 3 AA fix)
    "mat-primary": "#e07b48",
    "mat-strong": "#ea8a55",
    "mat-accent": "#f09a6a",
    "mat-ink": "#ffd9bd",
    "mat-surface": "#2b2018",
    "mat-border": "#a3764f",
    "mat-muted": "#362417",
    sidebar: "#16242b",
    "sidebar-foreground": "#e8f0f2",
    "sidebar-primary": "#4d9ab3", // mirrors dark primary (Phase 3 AA fix)
    "sidebar-primary-foreground": "#081418",
    "sidebar-accent": "#1d313a",
    "sidebar-accent-foreground": "#cfe0e6",
    "sidebar-border": "#5e7079",
    "sidebar-ring": "#4d9ab3", // mirrors dark primary (Phase 3 AA fix)
  },
};

/** Brand anchors used by metadata (theme-color) and marketing surfaces.
 *  Phase 4 M2: each entry below is mirrored as a static `@theme` color in
 *  src/app/globals.css (`--color-brand-deep`, `--color-materials-header`,
 *  `--color-hero-from/via/to`) — components consume the Tailwind utilities,
 *  never raw hex literals. */
export const BRAND = {
  /** «سبز-آبی ساختمانی» — services identity */
  primary: COLORS.light.primary,
  /** amber accent */
  accent: COLORS.light.accent,
  /** dark teal used on hero overlays / footer — utility: `bg-brand-deep` */
  deep: "#0f2830",
  /** home hero gradient — utilities: `from-hero-from / via-hero-via / to-hero-to` */
  heroOverlay: { from: "#0c2f3b", via: "#134450", to: "#1e5f74" },
  /** materials hub header — utility: `bg-materials-header` */
  materialsHeader: "#12333f",
  themeColor: "#1e5f74",
} as const;

/** Chart palette for recharts (SVG fills — data series, not text). Synced with `chart-*` CSS vars. */
export const CHARTS = {
  series: {
    leads: "#1e5f74",
    won: "#16a34a", // legacy green-600; unify with success token in Phase 4 if desired
    contacted: "#f59e0b",
    lost: "#dc2626",
    violet: "#7c3aed",
    cyan: "#0891b2",
  },
  neutral: {
    grid: "#e5e7eb",
    axisLabel: "#64748b",
    cursor: "#94a3b8",
  },
} as const;

/** Typography tokens. Vazirmatn Variable (100–900, OFL 1.1) closes audit gap H4. */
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
  soft: "0 1px 2px rgba(18, 51, 63, 0.04), 0 4px 16px -2px rgba(18, 51, 63, 0.08)",
  softLg: "0 2px 4px rgba(18, 51, 63, 0.05), 0 16px 40px -12px rgba(18, 51, 63, 0.18)",
  cta: "0 1px 2px rgba(30, 95, 116, 0.24), 0 8px 20px -6px rgba(30, 95, 116, 0.35)",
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
