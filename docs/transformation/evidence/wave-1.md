# Evidence Ledger — Wave 1

Date: 2026-12-06 · Branch: `transform/omega-v2`
Scope: brand «تراز/TARAZ» — palette migration, brand assets, favicon/manifest,
design-system showcase view, header/footer brand marks.

## Gates (actual output)

- `bunx tsc --noEmit` → no output, exit 0.
- `bun run lint` (`eslint .`) → no findings, exit 0.
- `bun run check:contrast` (with TARAZ values) →
  `Summary: 44 pass · 0 warn (non-text) · 0 fail · sync failures: 0`
  `GATE PASSED`, exit 0. The audit contract (44 pairs) held unchanged;
  only token VALUES migrated (D-005), plus two documented derivations
  (D-007 border/hairline split, D-008 warning AA step).

## Palette migration (seed → tokens)

- Seed applied: Ink #101A24 · Taraz Teal #0E4A52 · Datum Amber #F2A413 ·
  Background #F6F4F0 · Surface #FFFFFF · Muted #5B6670 ·
  Success #1F7A4D · Danger #B3261E · Info #1F5FA8.
- Key audited ratios (from the gate output): teal on white 9.91 ·
  ink on amber 8.45 · white on teal 9.91 · teal text on bg 9.02 ·
  dark-mode lightened teal 7.02 on card · border non-text 4.18/4.59 light,
  4.00/3.67 dark · input 5.40/4.29 · mat-border unchanged 3.93/3.98.
- Sub-brand `mat-*` (materials clay) carried over unchanged (Wave 6 revisit).

## Hardcoded-hex sweep

- `rg '#(1e5f74|f59e0b|12333f|0f2830|0c2f3b|134450|4d9ab3|15803d|b45309|16a34a)' src/`
  → **0 matches** (all surfaces consume tokens).
- `public/logo.svg` (sandbox placeholder, unreferenced — verified 0 refs in
  `src/`) → removed; replaced by `public/brand/taraz-*.svg`. BINARY_ASSETS.md
  note updated.

## Brand assets (SVG-only in repo — D-009)

- `design-system/assets/brand/`: `taraz-mark.svg`, `taraz-mark-mono.svg`,
  `taraz-mark-inverse.svg`, `og-template.svg` (1200×630), `README.md`
  (variants, clear space ≥25%, min 24px, amber-constant rules).
- `public/brand/`: deployed byte-identical copies (`taraz-mark.svg`,
  `taraz-mark-mono.svg`, `taraz-mark-inverse.svg`, `taraz-icon.svg`).
- `src/app/icon.svg` (Next.js favicon convention) · `src/app/manifest.ts`
  (theme/background pulled from tokens — no hardcoded hex).

## Components

- `shared.tsx`: `TarazMark` (inline SVG, color/inverse) + `TarazPlate`
  (amber point on teal plate) — values from `COLORS`, no hardcoded hex.
- `header.tsx` + `footer.tsx`: HardHat glyph replaced by `TarazPlate`
  (logo slot + mobile sheet).
- `views/design-system.tsx`: internal showcase at `#/design-system`
  (palette light+dark real-token preview, typography, radius/elevation/motion,
  components, datum grid & point, RTL/LTR toggle, usage rules).
- `app-shell.tsx`: `design-system` route wired (public view, noindex by
  design — not in sitemap/robots, hash-route only, D-006).

## Browser verification (agent-browser, dev server :3000)

- `#/design-system` @ 1440×900: renders (h1 «طراحی‌نما تراز»), overflowX = 0,
  4 brand `<img>` loaded, 43 swatches, console clean (no errors).
- `#/design-system` @ 375×812: overflowX = 0; a11y tree shows header links,
  h1, 7 regions with h2 headings.
- `#/` @ 1440 & 375: overflowX = 0; header TarazPlate SVG present;
  7 content h2 sections; screenshots captured.
- RTL toggle interaction: switch click flips `section#rtl div[dir]`
  rtl → ltr → verified `RTL_TOGGLE_OK`.
- Endpoints: `/icon.svg` 200 · `/manifest.webmanifest` 200 ·
  `/brand/taraz-mark.svg` 200.

## Explicitly NOT done (truth ledger)

- Production build (`next build`) — not runnable in this sandbox
  (pre-existing environment constraint; unchanged from Wave 0).
- Screenshots are PNG binaries: captured and stored locally under
  `docs/transformation/evidence/` (`wave1-design-system-1440.png`,
  `wave1-design-system-375.png`, `wave1-home-1440.png`,
  `wave1-home-375.png`) but NOT pushed to the remote branch — MCP
  `push_files` is a text pipeline (D-009). SHA probes below cover the
  pushed text files only.
- apple-touch-icon PNG and Play-Store 192/512 rasters: deferred to deploy
  step (SVG-only repo policy, D-009).

## Remote convergence (blob-SHA probes, 2026-12-06)

17/17 pushed files byte-identical local ↔ remote (`transform/omega-v2`):

| File | Blob SHA (short) |
|---|---|
| `src/design/tokens.ts` | 77a9692 |
| `src/app/globals.css` | afa1a9a |
| `src/app/icon.svg` | 2a6bf9f |
| `src/app/manifest.ts` | f3674a2 |
| `src/components/app-shell.tsx` | 5e79a3e |
| `src/components/site/shared.tsx` | 65417f0 |
| `src/components/site/header.tsx` | 7a1d86e |
| `src/components/site/footer.tsx` | 0a3bda3 |
| `src/components/site/views/design-system.tsx` | e91c204 |
| `design-system/assets/brand/` (5 files) | 91f8f75 · 6d27687 · 9df2094 · 8c3542f · 2b79560 |
| `public/brand/` (4 files) | b051465 · ab34789 · 0741989 · 9d5354a |
| `docs/BINARY_ASSETS.md` | 8a7e2f4 |
| `docs/DESIGN_DECISIONS.md` | b6d8ab8 |
| `docs/transformation/STATE.md` | f040e85 |
| `docs/transformation/DISCOVERY.md` | 2916d1d |
| `docs/transformation/evidence/wave-0.md` | 74f6275 |
| `docs/transformation/evidence/wave-1.md` | f6d0f8e |

Remote head after Wave 1: `824664c79f27ac129c64575f66507865188146cd`.

**Drift incident (resolved)**: `design-system.tsx` needed 3 pushes to
converge. Root cause — NOT ZWNJs (46 ZWNJs verified identical in both
versions; stripped-local hash `a14f3812` matched no remote SHA): my JSON
emission wrote the Palette section's box-drawing divider **4 characters
short** (47 vs 51 `─`, 12 bytes). Intermediate pushes: (1) original
47-dash → `a84e1c5f`; (2) literal `\u200c` text (JSON double-escape
mistake) → `e5d9ce25`; (3) real ZWNJs, still 47-dash → `a84e1c5f`;
(4) pre-flight hash + char-diff isolated the divider → exact 51-dash
push → `e91c2049` ✓. Lesson recorded: pre-flight
`git hash-object` on the intended payload before large MCP pushes.
