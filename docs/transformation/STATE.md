# OMEGA ∞ v2 — Transformation STATE

> Persistent session state. Read this file at the start of every session.
> Communication with the owner is Persian; engineering artifacts are English.

## Current position

- **Phase**: BUILD (OMEGA ∞ v2 Transformation Master Prompt)
- **Wave**: 2 complete (2026-12-07) — Wave 3 next (homepage rebuild, services, explore)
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

## In progress

- None (Wave 2 fully closed). Wave 3 planning next: homepage rebuild
  (DISCOVER), services hub rebuild, explore/category pages — per the
  transformation plan's fate matrix (home = Rebuild editorial hero).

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
- New (introduced by this transformation): none as of Wave 0.

## Next three actions

1. Wave 3 tranche 1: homepage rebuild (DISCOVER stage) — editorial hero on
   TARAZ tokens, services preview, stats, journey CTAs; per the fate matrix
   (home = Rebuild).
2. Wave 3 gate: tsc + eslint + contrast + agent-browser (375/1440, keyboard,
   overflow 0) per tranche.
3. Commit, push via MCP, probe SHAs, update this file, Persian report; then
   Wave 3 tranche 2 (services hub + explore/category pages).
