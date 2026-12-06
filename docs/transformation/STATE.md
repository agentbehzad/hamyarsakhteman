# OMEGA ∞ v2 — Transformation STATE

> Persistent session state. Read this file at the start of every session.
> Communication with the owner is Persian; engineering artifacts are English.

## Current position

- **Phase**: BUILD (OMEGA ∞ v2 Transformation Master Prompt)
- **Wave**: 1 (Brand «تراز/TARAZ», tokens, fonts, global shell, design-system route)
- **Branch**: `transform/omega-v2` (created from `main`)
- **Base commit SHA**: `ca409917dda87e8adc691c82c2e464f531ccd97a`
- **Latest commit SHA on branch**: see `git log transform/omega-v2 -1` (updated per wave)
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

## In progress

- Wave 1: TARAZ palette migration through the existing audited token system
  (`src/design/tokens.ts` + `src/app/globals.css` + contrast gate), brand
  assets (Datum Point symbol + wordmark), favicon/manifest (current gap:
  none), `#/design-system` internal showcase view.

## Blocked

- **Production build** (`next build`): not runnable in this sandbox by
  environment policy (auto dev server on :3000 only). Pre-existing
  environment constraint — documented, not a code failure. Gates used
  instead: `tsc --noEmit`, `eslint .`, contrast gate, dev-server runtime
  checks, agent-browser verification.

## Decisions

See `docs/DESIGN_DECISIONS.md` (D-001 … D-006). Highlights:
- MCP-only pushing (no git credentials in sandbox; never force-push).
- Rebrand through the existing AA-audited token system — palette values
  change, the audit contract (44 pairs, 4.5:1 / 3:1) stays the gate.
- bun.lock and `.zscripts/dev.pid` are never pushed via MCP (regenerated /
  runtime-local).

## Pending approvals

- None open. (Future gates that will require owner approval: production
  deploy, merge to `main`, paid services / new third-party providers, auth
  provider replacement.)

## Known failures

- Pre-existing: production build not runnable in sandbox (see Blocked).
- New (introduced by this transformation): none as of Wave 0.

## Next three actions

1. Wave 1 implementation: TARAZ token values → globals.css + tokens.ts →
   `bun run check:contrast` must stay 0-fail; brand SVGs; favicon/manifest;
   `#/design-system` view (noindex).
2. Wave 1 gate: tsc + eslint + contrast + agent-browser check (RTL, 375/1440).
3. Commit (small, grouped), push via MCP, update this file, Persian report
   ≤25 lines; then Wave 2 (component families: navigation, search, filters).
