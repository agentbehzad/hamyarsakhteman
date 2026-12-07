# OMEGA ∞ v2 — Transformation STATE

> Persistent session state. Read this file at the start of every session.
> Communication with the owner is Persian; engineering artifacts are English.

## Current position

- **Phase**: BUILD (OMEGA ∞ v2 Transformation Master Prompt)
- **Wave**: 3 complete (2026-12-07) — t1 home rebuild, t2 services hub +
  category pages. Closeout next: Lighthouse headless probe (LCP/CLS/INP).
- **Branch**: `transform/omega-v2` (created from `main`)
- **Base commit SHA**: `ca409917dda87e8adc691c82c2e464f531ccd97a`
- **Remote head after Wave 1**: `824664c79f27ac129c64575f66507865188146cd`
  (2026-12-06) — 17/17 Wave 0+1 files blob-converged with local HEAD
  `28d3ba8` (see `evidence/wave-1.md` convergence table).
- **Remote head after Wave 2 t1**: `c8be914baae7dec5bb50a95cca832adb900eaa1c`
  (2026-12-07) — 3/3 t1 files blob-converged with local HEAD `52c5c5a`
  (see `evidence/wave-2.md`).
- **Remote head after Wave 2 t2**: `e4dad51d143ad5decc2bd8e389c5e7cfaf18fd05`
  (2026-12-07) — **17/17 t2 files blob-converged** with local HEAD
  `a5f10ba` (see `evidence/wave-2.md` t2 convergence table). Docs closeout
  commits follow this head (STATE/evidence/decisions).
- **Remote head after Wave 3 t1**: `95821dd7042e4bf1d7b3cc8c662441db210aa4d8`
  (2026-12-07) — **2/2 t1 code files blob-converged**
  (`home.tsx` `7a4e90c4`, `header.tsx` `f8ae7b0a` — see
  `evidence/wave-3.md` convergence table). Docs closeout commits follow.
- **Remote head after Wave 3 t2**: `1ddf328001159ab67cdf42f3147904b8b3b60653`
  (2026-12-07) — **3/3 t2 code files blob-converged**
  (`shared.tsx` `1d73ae3d`, `home.tsx` `733200c0`, `services.tsx`
  `5addaa7c` — see `evidence/wave-3.md` t2 convergence table). Local HEAD
  `36944d8`. Docs closeout commits follow.
- **Repo**: `agentbehzad/hamyarsakhteman` (private)
- **Local mirror**: `/home/z/my-project`, branch `main`, byte-converged with remote
  (verified 2026-12-06 via blob-SHA probes: `docs/` 11/11, `src/lib/` 18/18,
  `src/design/tokens.ts`, `admin.tsx`, `pro-profile.tsx` — all identical).

## Done

- OMEGA 9 phases: foundation (next 16.5.0 / CVE-2026-94483 closed, recharts 3,
  fontsource woff2, AI abstraction), P0 security (C1 OTP-leak closed, C2
  HttpOnly iron-session, rate limiting, zod on admin/panel POSTs), P1 Persian
  core (jalali dates everywhere, react-day-picker/persian v9, radix
  DirectionProvider rtl), perf passes, design phases 4–8 (token system,
  primitive adoption, motion/RTL/a11y logical properties, AA contrast gate).
- Wave 0 (this transformation): total discovery, baseline gates green
  (tsc 0 errors, eslint clean, contrast gate 44 pass/0 fail, dev server 200),
  STATE/DISCOVERY/DESIGN_DECISIONS/evidence written.
- Wave 1: TARAZ palette migrated through the audited token system
  (tokens.ts + globals.css; contrast gate re-passed 44/0/0 with new values);
  brand SVG assets + favicon + manifest (D-009 SVG-only); TarazPlate marks in
  header/footer; `#/design-system` showcase view wired; agent-browser checks
  green (0 overflow at 1440/375, RTL toggle verified, console clean).
  See `docs/transformation/evidence/wave-1.md`.
- Wave 2 tranche 1 (2026-12-07): global command palette (Ctrl+K/Cmd+K) over
  the hash-router — navigation/actions/account/internal groups, header
  trigger, mobile-sheet entry, mega-menu Escape a11y; 375px overflow
  regression caught by browser check and fixed; 3/3 files blob-converged.
  See `docs/transformation/evidence/wave-2.md`.
- Wave 2 tranche 2 (2026-12-07): palette LIVE SEARCH across
  products/pros/posts (debounced 250ms, abortable, deep links + see-all rows
  with counts); shared **CitySelect** + **FilterTabs** patterns adopted in
  market/pros/request flow; blog `?q` filter + banner; **seed
  infrastructure** (D-010): real config seed (8 cities, 249-node taxonomy,
  settings) + guarded isDemo seed (4 pros, 10 products, 4 posts, 2 projects,
  1 review) with production exclusion in public APIs; all gates green; all
  browser flows verified (live search, deep links, tabs, 375/1440 overflow
  0, footer, mobile palette entry); 17/17 files blob-converged.
  See `docs/transformation/evidence/wave-2.md` (t2 section).
- Wave 3 tranche 1 (2026-12-07): **homepage rebuild** (fate matrix: home =
  Rebuild) — editorial paper hero on the Datum Grid (photo removed, H1 = LCP
  element), 8-stage journey map (DISCOVER…COMPLETE; COMPARE honestly
  «به‌زودی» Tier 2) replacing the 3-step cards, stats moved into a drawing
  title-block (کادر مشخصات), numbered `DatumSection` headers (amber plate +
  hairline, D-007), final CTA on `bg-brand-deep` + datum-grid-dark. Gate
  upgraded to a 6-viewport sweep (375/430/768/1024/1280/1440/1920) → caught
  a pre-existing 224px header overflow at 1024–1279, fixed (secondary nav
  links + phone `xl`-only; still reachable via sheet/palette/footer). All
  gates green; flows verified (journey CTA, hero search →
  `#/services/abnie?city=takab`, footer sticky, dark mode, console clean);
  2/2 files blob-converged. See `docs/transformation/evidence/wave-3.md`.
- Wave 3 tranche 2 (2026-12-07): **services hub rebuild + category page
  enhance** (fate matrix: hub = Rebuild, category = Enhance) — hub got the
  editorial paper hero on the Datum Grid (H1 = LCP), 5-level LevelRail
  (amber = current level), numbered DatumSection (۰۱ sectors), ItemList
  JSON-LD for sector roots (new), final CTA band on bg-brand-deep with dual
  actions; category page moved to the same architecture: full-bleed teal
  hero band with amber level plate + dark rail, per-page numbered sections
  (children/cities → pros → guide → faq), duplicated chip strip removed; ALL
  data/SEO behavior preserved (strict walk + legacy fallback, JSON-LD set,
  request deep link). `DatumSection` promoted to `site/shared` (home imports
  it now). Gates green; 7-viewport overflow sweep 0 (375/430/768/1024/1280/
  1440/1920 × 5 routes); flows verified (hub→sector→level2→leaf→leaf+city,
  request deep link, dark mode, console clean); 3/3 files blob-converged.
  See `docs/transformation/evidence/wave-3.md` (t2 section).

## In progress

- Wave 3 closeout: Lighthouse headless probe (LCP/CLS/INP) for the rebuilt
  surfaces (home, hubs, category pages). Then Wave 4 planning per the
  transformation plan (pros directory rebuild is next on the fate matrix).

## Blocked

- **Production build** (`next build`): not runnable in this sandbox by
  environment policy (auto dev server on :3000 only). Pre-existing
  environment constraint — documented, not a code failure. Gates used
  instead: `tsc --noEmit`, `eslint .`, contrast gate, dev-server runtime
  checks, agent-browser verification.

## Decisions

See `docs/DESIGN_DECISIONS.md` (D-001 … D-010). Highlights:
- MCP-only pushing (no git credentials in sandbox; never force-push).
- Rebrand through the existing AA-audited token system — palette values
  change, the audit contract (44 pairs, 4.5:1 / 3:1) stays the gate.
- D-007 border/hairline split · D-008 warning AA step · D-009 SVG-only
  brand assets (rasters at deploy; PNG not pushable via MCP) ·
  D-010 isDemo seed flag + production query exclusion.

## Pending approvals

- None open. (Future gates that will require owner approval: production
  deploy, merge to `main`, paid services / new third-party providers, auth
  provider replacement.)

## Known failures

- Pre-existing: production build not runnable in sandbox (see Blocked).
- New (introduced by this transformation): none as of Wave 3 t2. Incident
  note: the sandbox dev DB was found wiped at t2 start (empty
  categories/cities) — restored by re-running the documented seeds
  (`db:seed` + `db:seed:demo`, D-010 guarded). No data loss beyond demo rows;
  real config is seed-defined and idempotent.

## Next three actions

1. Wave 3 closeout: Lighthouse headless probe (LCP/CLS/INP) for home + hubs
   + category pages; record numbers in evidence/wave-3.md closeout section.
2. Wave 4 planning: pros directory rebuild (FIND stage, fate matrix:
   pros = Rebuild) + pro-profile enhance — reuse CitySelect/FilterTabs,
   datum rail language.
3. Wave 4 gate: same per-tranche gates (tsc/lint/contrast/7-viewport sweep/
   flows), then commit → MCP push → probe SHAs → update STATE → Persian
   report.
