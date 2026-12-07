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

---

# Evidence Ledger — Wave 3 tranche 2 (2026-12-07)

Scope: **services hub REBUILD** (`ServicesHub`, fate matrix: Rebuild) +
**category tree page ENHANCE** (`CategoryTreePage`, fate matrix: Enhance) +
`DatumSection` promoted from home.tsx to `site/shared` as a shared editorial
primitive.

## Implementation

- **`src/components/site/views/services.tsx`**:
  - Hub: gradient `PageHero` removed → editorial paper hero on `bg-datum-grid`
    (border-b hairline band), `datum-point` eyebrow, H1 = LCP
    (`text-3xl md:text-5xl font-black`), 5-level **LevelRail** (numbered plates;
    current level carries the single amber datum), meta chips (N بخش / N شهر).
  - Hub: sector cards in a numbered `DatumSection` (۰۱) with icon plate,
    description, شاخه/متخصص chips, up to 6 child chips + «+N شاخه دیگر».
  - Hub: final CTA band on `bg-brand-deep` + `bg-datum-grid-dark` — dual
    actions: amber primary (`#/request`; materials variant «ثبت استعلام») +
    white-outline secondary (`#/pros` / `#/market`).
  - Hub SEO: added `ItemList` JSON-LD of sector roots (was absent).
  - Category page: full-bleed teal hero band (`bg-primary` /
    `bg-materials-header`) with amber level plate (Ink icon), level eyebrow
    `«بخش» · سطح N از ۵`, dark-tone rail, request CTA preserved; the old
    duplicated chip strip above the hero is gone (info consolidated into hero).
  - Category page: sections renumbered per-page (`children`|`cities` → `pros`
    → `guide` → `faq`) via shared `DatumSection`; sibling nav stays a quiet
    hairline rail. ALL data/SEO behavior preserved unchanged: strict tree walk
    + legacy fallback, JSON-LD set (Service/Product/ItemList/FAQ/Breadcrumb),
    request deep link, pros fetch + see-all.
- **`src/components/site/shared.tsx`**: `DatumSection` exported (moved from
  home.tsx; same JSX, same D-007 contract).
- **`src/components/site/views/home.tsx`**: imports `DatumSection` from
  shared (local definition removed); behavior identical.

## Gates (actual output)

- `bunx tsc --noEmit` → exit 0.
- `bun run lint` → clean.
- `bun run check:contrast` → `44 pass · 0 warn · 0 fail · sync failures: 0 —
  GATE PASSED`.
- Dev server reseeded this session (sandbox DB had been wiped): real config
  seed 8 cities / 249 taxonomy nodes / 4 settings + guarded isDemo seed
  (4 pros, 10 products, 4 posts, 2 projects, 1 review) per D-010 — dev-only
  refresher of the documented Wave 2 t2 infrastructure.

## Browser verification (agent-browser, dev server :3000)

- Hub `#/services`: H1 + rail (۱ بخش amber) + 5 sector cards + CTA band +
  footer sticky; `#/materials`: 3 material sectors, CTA variants correct.
- Flow: hub sector «ابنیه و ساخت‌وساز» click → `#/services/abnie` (level-1
  band, ۴ child cards, eyebrow «بخش · سطح ۱ از ۵») → child click →
  `#/services/abnie/sakhtesaz` («شاخه · سطح ۲ از ۵») → leaf
  `#/services/bazsazi-maghaze` («دسته · سطح ۳ از ۵», ۰۱ شهرها / ۰۲ متخصصان /
  ۰۳ راهنما / ۰۴ پرسش‌های متداول, 8+ city chips) → leaf+city
  `#/services/bazsazi?city=takab` (pros grid renders).
- Request deep link: `#/request?category=abnie` opens prefilled form (picker
  present).
- **7-viewport overflow sweep** (375/430/768/1024/1280/1440/1920 × 5 routes:
  hub-svc, hub-mat, category-1, leaf, home) → overflow **0 everywhere**.
- Dark mode (`html.dark`): hub cards/CTA band render on dark tokens; no
  layout break; screenshot taken.
- Console: no errors/warnings on home + hubs + category pages.
- Home regression after DatumSection move: all numbered sections render.

## Remote convergence (blob-SHA probes, 2026-12-07)

Commit `1ddf328001159ab67cdf42f3147904b8b3b60653` — 3/3 code files
byte-identical local ↔ remote:

| File | Blob SHA (local git hash-object = remote) |
|---|---|
| `src/components/site/shared.tsx` | `1d73ae3d54e344f637ef9e5f1fe1974db41d9212` |
| `src/components/site/views/home.tsx` | `733200c0a43334dd40428e8457d106fbaf8c308a` |
| `src/components/site/views/services.tsx` | `5addaa7cfe7d3fd93ca7715c197db2268c0cad95` |

## Explicitly NOT done (truth ledger, t2)

- Production build (`next build`) — sandbox constraint, unchanged.
- Lighthouse headless probe (LCP/CLS/INP) — Wave 3 closeout task, next.
- Screenshots: local-only PNG binaries (D-009): `wave3-t2-hub-services-1440.png`,
  `wave3-t2-hub-services-375.png`, `wave3-t2-hub-materials-1440.png`,
  `wave3-t2-category-1440.png`, `wave3-t2-category-375.png`,
  `wave3-t2-hub-1440-dark.png`.
- Full-page screenshots with `whileInView` sections show pre-reveal
  `opacity-0` areas — measurement of flows done via DOM/eval, not screenshot.
- Keyboard walk was spot-checked (native anchors, Radix accordion) — a full
  axe audit remains a later-wave task.

---

# Wave 3 closeout — Lighthouse headless probe (2026-12-07)

Method: `bunx lighthouse` 13.7.0, `--only-categories=performance`,
Playwright chromium (`CHROME_PATH`), headless, against the dev server (:3000).
**Environment caveat (truth ledger):** the sandbox cannot run `next build`
(see STATE Blocked) — all numbers are **dev-mode lab numbers**. LCP/CLS are
directionally meaningful (layout/timing, not bundle-size bound); **TBT is
strongly inflated by dev bundles** (unminified, on-demand compile, React dev
warnings) — it is the lab proxy for INP; the production INP/LCP verdict must
wait for the approval-gated deploy.

| Route | LCP (≤2.5s) | CLS (≤0.1) | TBT (lab, dev-inflated) | Perf score |
|---|---|---|---|---|
| `#/` (home rebuild) | **1.1 s** ✓ | **0.042** ✓ | 3,650 ms ✗* | 0.70 |
| `#/services` (hub rebuild) | **1.8 s** ✓ | **0** ✓ | 1,880 ms ✗* | 0.70 |
| `#/materials` (hub rebuild) | **1.7 s** ✓ | **0** ✓ | 1,710 ms ✗* | 0.71 |
| `#/services/abnie` (category) | 1.3 s ✓ | **1.453 ✗ → caught** | 2,870 ms ✗* | 0.44 |

(\*) TBT dev-mode inflation documented; not a release verdict.

## CLS incident caught & fixed (closeout gate did its job)

- `layout-shifts` audit: both big shifts (0.727 × 2) on `footer.mt-auto` —
  the category page's bare-`Spinner` loading early-return rendered a very
  short document, footer sat **in view**, then the Spinner→content swap
  dragged the footer down; the later pros-skeleton→grid shrink pulled it
  back up through the viewport.
- **Fix** (`services.tsx`): loading shell is now viewport-tall
  (`min-h-screen` wrapper with `aria-busy="true"` around `Spinner`), so the
  footer never starts in view. Re-probe: **CLS 1.453 → 0**, score 0.44 →
  0.69, LCP 1.7 s ✓.
- Gates re-run after fix: tsc 0 errors, eslint clean, contrast 44/0/0 GATE
  PASSED; browser: category + materials render, overflow 0 at 1440/375,
  console clean.
- Note: the same bare-`Spinner` early-return pattern exists in other views
  (market/pros/dashboard) — to be aligned in their own waves; only the Wave 3
  surfaces were in this tranche's scope.

## Wave 3 final numbers (recorded)

- LCP: all rebuilt surfaces ≤ 1.8 s (target ≤ 2.5 s) ✓
- CLS: home 0.042, hubs 0, category 0 after fix ✓
- TBT/INP: dev-lab only — production measurement deferred to the
  approval-gated deploy (honest deferral, not a pass).
- Raw JSON kept locally: `tool-results/lighthouse/{home,services-hub,
  materials-hub,category,category-fixed}.json` (not pushed — dev-server
  artifacts, machine noise on every reseed).

## Closeout convergence (blob-SHA probes, 2026-12-07)

Commit `4322c3ceb19a39c460e9d246192db98e6a688bbf` — 1/1 closeout code file
byte-identical local ↔ remote (the CLS fix re-pushed `services.tsx`):

| File | Blob SHA (local git hash-object = remote) |
|---|---|
| `src/components/site/views/services.tsx` | `2e0887d28abfabd584c0ab3c5a1ff21d6338b089` |
