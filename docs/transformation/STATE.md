# OMEGA ∞ v2 — Transformation STATE

> Persistent session state. Read this file at the start of every session.
> Communication with the owner is Persian; engineering artifacts are English.

## Current position

- **Phase**: BUILD (OMEGA ∞ v3 nested master prompt — supersedes v2; waves 0–3
  executed under v2 remain valid)
- **Wave**: 5 complete (2026-12-07) — t1 request engine rebuild (1/1
  blob-converged) + t2 closeout Lighthouse probe done (docs-only tranche: no
  source changes; CLS green everywhere, unthrottled LCP 624 ms ✓, trace-verified
  deep-link LCP architecture finding recorded as the D-011 candidate — see
  `evidence/wave-5.md` closeout). Next: Wave 6 (R1 test/CI), then the D-011
  deep-link-shell tranche as its own architecture wave.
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
- **Remote head after Wave 3 closeout**: `4322c3ceb19a39c460e9d246192db98e6a688bbf`
  (2026-12-07) — **1/1 closeout code file re-converged** (`services.tsx`
  `2e0887d2` — CLS fix; see `evidence/wave-3.md` closeout section). Local
  HEAD `581a35d`. Docs closeout commits follow.
- **Remote head after Wave 4 t1**: `685b6c2d9de0f9389a9515d63a5b062854d24f58`
  (2026-12-07) — **5/5 t1 code files blob-converged** (`pros.tsx`
  `c52528cb…`, `pro-profile.tsx` `3bfb3456…`, `market.tsx` `adea7856…`,
  `dashboard-pro.tsx` `247435a0…`, `dashboard-user.tsx` `7140e7cc…` — see
  `evidence/wave-4.md` convergence table). Local HEAD `4d44b52`. Docs
  closeout commits follow.
- **Remote head after Wave 5 t1**: `a2db91d0ece3290d7f16f40d66f59570ee6fadb8`
  (2026-12-07) — **1/1 t1 code file blob-converged** (`static.tsx`
  `fd45a454` — see `evidence/wave-5.md` convergence record). Local HEAD
  `d47a585`. Docs closeout commits follow.
- **Wave 5 t2 (closeout)**: docs-only — no code push, no head change;
  evidence + this file are the only artifacts (see `evidence/wave-5.md`
  closeout section).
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
- Wave 3 closeout (2026-12-07): Lighthouse headless probe on the 4 rebuilt
  surfaces — LCP 1.1–1.8 s (≤2.5 s) ✓, CLS 0.042/0/0 ✓, category page CLS
  1.453 **caught & fixed** (loading shell `min-h-screen`; 1.453 → 0,
  score 0.44 → 0.69); TBT is dev-mode-lab only (sandbox cannot run
  `next build`) — production INP/LCP verdict deferred to the approval-gated
  deploy. Gates re-run green after the fix; 1/1 file blob-converged.
  See `docs/transformation/evidence/wave-3.md` (closeout section).
- OMEGA ∞ v3 nested master prompt (2026-12-07): GitHub benchmark research —
  4 repository searches + 3 README audits (`servicehub`, `doctor-fix-mvp`,
  `MYKEYS`) — distilled into `docs/transformation/PROMPT_V3_NESTED.md`:
  nested-node prompt (identity/contract → context lock → architecture
  optimization incl. benchmark-adopted trust-lifecycle patterns and the R1
  test/CI plan → TARAZ redesign tree → wave loop → benchmark ledger →
  delivery gates → failure modes). Waves 4+ execute under v3.
- Wave 4 tranche 1 (2026-12-07): **pros directory rebuild** (fate matrix:
  pros = Rebuild) — editorial FIND surface on the Datum Grid (static H1 =
  LCP), compact 8-stage journey rail (FIND = amber datum), numbered
  DatumSections (۰۱ filters / ۰۲ results), CardSkeletonGrid results loading
  (CLS pattern), honest empty state with clear-filters + request actions,
  final CTA band on `bg-brand-deep`; trust copy describes the verification
  *process*, the per-row badge stays the only verified claim (v3 NODE 2.2a).
  All data behavior preserved (param sync, `/api/pros` shape, pagination,
  memoized content-visibility grid, breadcrumb JSON-LD). **pro-profile
  enhance**: viewport-tall loading shell + numbered DatumSections (per-page
  no-gap numbering); JSON-LD set, breadcrumbs, deep links verbatim.
  Loading shells aligned in `market.tsx` / `dashboard-pro.tsx` /
  `dashboard-user.tsx` (min-h-screen). Gates green (tsc, eslint, contrast
  44/0/0 sync 0, 35/35 overflow sweep 0 across 7 viewports × 5 routes, flows
  verified, warm Lighthouse LCP 1.2 s / CLS 0 — dev-lab); 5/5 files
  blob-converged. See `docs/transformation/evidence/wave-4.md`.
- Wave 5 tranche 1 (2026-12-07): **request engine rebuild** (fate matrix:
  request = Rebuild) — editorial REQUEST surface on the Datum Grid (static
  H1 = LCP), 8-stage journey rail (REQUEST = amber datum), numbered
  DatumSections (۰۱ کارفرما / ۰۲ خدمت و شهر / ۰۳ توضیح و ثبت), tracking-code
  issuance moment as an amber datum plate (ink text on #F2A413, D-005) with
  honest CONNECT-stage expectations (تماس متخصص / بازدید و قیمت / ثبت نظر با
  کد), viewport-tall CardSkeletonGrid loading shell. All data behavior
  preserved (`/api/leads` payload + Zod + rate limit untouched, tracking
  code, `/dashboard/leads` handoff, form ids, native validation).
  **Pre-existing deep-link defect caught & fixed**: direct loads of
  `#/request?category=…&city=…` lost prefill (hydration server snapshot +
  mirrored useState); replaced with derived state (`picked ?? route param`)
  + `slug || null` guards against the radix spontaneous `onChange("")`.
  Gates green (tsc, eslint, contrast 44/0/0 sync 0, overflow 0 × 7
  viewports, console 0, footer flush, dark tokens); flows verified (client
  guard toast, category+city deep link → tracking ۶۱۰۷۸۴, pro deep link →
  prefill card → tracking ۵۴۶۸۳۱, palette entry, dark mode); 1/1 file
  blob-converged. See `docs/transformation/evidence/wave-5.md`.
- Wave 5 tranche 2 closeout (2026-12-07): **Lighthouse headless probe on the
  rebuilt request surface** (form + success states, dev-lab). Success-state
  SPA transition probed with a Playwright PerformanceObserver harness
  (Lighthouse cannot reach a post-submit state by URL): LCP 624 ms with the
  hero H1 as the element, CLS whole-flow 0.0085 (0 notable shifts), console
  0, deep-link prefill re-verified. Form-state LH runs (simulate ×2 + live
  devtools) returned a reproducible ~13.2–13.9 s LCP, root-caused via saved
  trace: **hash-SPA deep links paint the home shell first; the home LCP
  element is removed from the DOM at the view swap, so the destination
  view's hero becomes the LCP at its post-hydration paint time** — an
  architecture pattern (scales with destination hydration weight), not a
  code regression; recorded as the **D-011 candidate (deep-link shell /
  route-level first paint)** for its own tranche. CLS: form 0, swap 0.0269,
  success 0.0085 — all ≤0.1 ✓. TBT/INP production verdicts stay deferred to
  the approval-gated deploy (standing policy). No source files changed;
  docs-only. See `evidence/wave-5.md` closeout section.

## In progress

- Wave 6 tranche 1 (R1, own tranche per NODE 2.5): minimal Vitest suite
  (server policy, lifecycle transitions, Zod contracts) + GitHub Actions PR
  workflow (`tsc --noEmit`, `eslint .`, `check:contrast`, tests); never
  mixed into UI waves.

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
- D-010 isDemo seed flag + production query exclusion.

## Pending approvals

- None open. (Future gates that will require owner approval: production
  deploy, merge to `main`, paid services / new third-party providers, auth
  provider replacement.)

## Known failures

- Pre-existing: production build not runnable in sandbox (see Blocked).
- New (introduced by this transformation): none as of Wave 5 t2. Incident
  notes: (a) sandbox dev DB wiped at Wave 3 t2 start — restored by the
  documented seeds (no data loss beyond demo rows); (b) Wave 5 t1 session:
  dev server died once without a logged error (restarted, DB intact) and a
  turbopack stale `?id=` module endpoint served old builds to the browser
  mid-debugging (diagnosed via stack probe; resolved by the restart) —
  environment tooling, not app code; details in `evidence/wave-5.md`.
  (c) Wave 5 t2: throttled dev-lab Lighthouse LCP on hash deep links is
  high (~13.8 s on `#/request`) — trace-verified root cause is the
  home-first-paint + swap architecture of the hash-SPA, not a surface
  regression (unthrottled LCP 624 ms; CLS green). Recorded as the D-011
  architecture candidate, not a code failure.

## Next three actions

1. Wave 6 tranche 1 (R1, own tranche per NODE 2.5): minimal Vitest suite
   (server policy, lifecycle transitions, Zod contracts) + GitHub Actions PR
   workflow (`tsc --noEmit`, `eslint .`, `check:contrast`, tests); never
   mixed into UI waves. Gate: tests green locally, CI workflow file
   reviewed; commit → MCP push → probe SHAs → update STATE → Persian
   report.
2. D-011 candidate (its own architecture tranche, not mixed into UI
   waves): deep-link shell / route-level first paint for hash routes —
   eliminate the home-first LCP transfer on deep links (trace evidence in
   `evidence/wave-5.md` closeout). Plan first (NODE 4 step 1), including a
   decision on whether the hash-router architecture itself changes.
3. Wave 7 (tier-2 readiness): COMPARE flag flip path + favorites/bidding
   foundations per `PROMPT_V3_NESTED.md` NODE 3.5 — only after Wave 6 and
   the D-011 tranche.
