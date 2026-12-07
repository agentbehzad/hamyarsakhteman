# Evidence Ledger — Wave 3 (tranche 1)

Date: 2026-12-07 · Branch: `transform/omega-v2`
Scope: homepage rebuild (DISCOVER stage, fate matrix: **home = Rebuild**) —
editorial TARAZ hero + 8-stage journey map + drawing title-block stats +
numbered datum sections. Plus: a 6-viewport overflow sweep added to the
per-tranche gate; pre-existing header overflow at 1024–1279 caught & fixed.

## Gates (actual output)

- `bunx tsc --noEmit` → 0 errors, exit 0 (run twice: after the home rebuild
  and again after the header fix — both clean).
- `bun run lint` (`eslint .`) → clean, exit 0.
- `bun run check:contrast` → `Summary: 44 pass · 0 warn (non-text) · 0 fail ·
  sync failures: 0 — GATE PASSED` (tokens untouched; home consumes token
  utilities only — zero brand hex introduced).
- Dev server: `GET / 200 in 0.04s`, `GET /api/bootstrap 200 in 0.01s`.

## Implementation

- **`src/components/site/views/home.tsx` (rebuild)**:
  - Photo hero (`/images/hero.jpg` + teal overlay + `amber-300` text accents)
    replaced by an **editorial paper hero**: `bg-datum-grid` surface, eyebrow
    with `datum-point` amber mark, `font-black` H1 (`text-4xl md:text-6xl`) —
    the H1 is now the LCP element (no priority image, no hero fetch).
    Hero-title highlight token-corrected `text-amber-400` → `text-primary`.
  - **8-stage journey map** (master prompt §3): DISCOVER · PLAN · FIND ·
    COMPARE · REQUEST · CONNECT · MANAGE · COMPLETE as an editorial index
    table — Persian stage name + EN annotation + live/soon chip + CTA link.
    COMPARE honestly rendered «به‌زودی» (Tier 2 foundations), all other
    stages map to live routes (`/services`, `/calculators`, `/pros`,
    `/request`, `/dashboard`). Replaces the 3-step «چطور کار می‌کند» cards.
  - **Drawing title-block** (کادر مشخصات): stats (pros/requests/cities via
    animated `StatCounter`) + spec rows (5-level taxonomy, verification,
    6-digit tracking code, free request) + `bg-brand-deep` datum-grid footer
    strip with `TarazPlate`. Replaces the floating stats strip.
  - **`DatumSection`** numbered editorial headers (amber index plate + hairline
    rule per D-007) across all home sections; continuous editorial numbering
    computed from conditional sections (no gaps when materials/projects/posts
    are absent).
  - Final CTA restyled `bg-primary` + blur blobs → `bg-brand-deep` +
    `bg-datum-grid-dark`; signal CTA stays `bg-accent` + Ink text (8.45:1).
  - Removed `next/image` hero import → `/images/hero.jpg` remains referenced
    only by the admin cover-image placeholder hint (asset kept).
- **`src/components/site/header.tsx`**: incident fix, see incident log.

## Browser verification (agent-browser, dev server :3000)

- `#/` renders: `dir=rtl lang=fa`, H1 «ساختن، با همیار مطمئن» (teal highlight),
  title-block visible, 8 journey rows, exactly 1 «به‌زودی» chip (COMPARE only),
  no console errors/warnings.
- Golden path 1: journey CTA «شروع جستجو» click → `#/services` ✓ → back → `#/` ✓.
- Golden path 2: hero cascader «ابنیه و ساخت‌وساز» + «جستجو در ۵ سطح» →
  `#/services/abnie?city=takab` ✓ (level-2 combobox appeared after pick —
  auto-collapse working).
- Footer: bottom edge vs document height = 0 (sticky, `mt-auto` intact) ✓.
- Dark mode: `html.dark` toggled — layout holds, no overflow, screenshot ✓.
- Keyboard: Tab walk reaches journey CTAs (native anchors, DOM order) ✓.
- **6-viewport overflow sweep** (new per-tranche gate step):
  375 → 0 · 430 → 0 · 768 → 0 · 1024 → **224 (caught)** → 1440 → 0 ·
  1920 → 0. After fix: 375/430/768/1024/**1280**/1440/1920 all → **0**.

## Incident log

- **Pre-existing header overflow at lg (1024–1279)**: full desktop nav
  (2 mega + 7 flat links, 657px) + actions row (411px) + logo (149px) vs a
  992px container → 224px horizontal overflow. Never caught before: previous
  waves swept only 375/1440. Fix (measured, not guessed): secondary links
  (بلاگ/کمیسیون/درباره ما) + support phone render from `xl` up (`xlOnly`
  flag on `FLAT_NAV`; phone `md:flex` → `xl:flex`); below xl they remain
  reachable via the mobile sheet, command palette and footer. Re-sweep at 7
  viewports including the 1280 boundary → all 0.
- Diagnostic echo: sandbox terminal output intermittently drops
  `[m`-prefixed sequences (known wave-2 issue). `header.tsx`
  `const [mega, setMega]` appeared mangled in terminal echo;
  `git hash-object` + hexdump verified the file bytes were always correct.
  Blob-SHA probes remain the truth source. No action needed.

## Remote convergence (blob-SHA probes, 2026-12-07)

Commit `95821dd7042e4bf1d7b3cc8c662441db210aa4d8` — 2/2 code files
byte-identical local ↔ remote:

| File | Blob SHA (local git hash-object = remote) |
|---|---|
| `src/components/site/views/home.tsx` | `7a4e90c4ca6a4213ab02d10d43887eaf1a4f404f` |
| `src/components/site/header.tsx` | `f8ae7b0a4c474c8c09162cac13fafbfca660532a` |

## Explicitly NOT done (truth ledger, t1)

- Production build (`next build`) — sandbox constraint, unchanged.
- Lighthouse metrics (LCP/CLS/INP) — headless probe scheduled for the
  Wave 3 closeout (after services hub + explore land) so the numbers
  reflect the whole wave.
- Screenshots: local-only PNG binaries (D-009): `wave3-home-1440.png`,
  `wave3-home-375.png`, `wave3-home-1440-dark.png`.
- COMPARE journey stage intentionally unlinked («به‌زودی») — Tier 2 scope.
