# Design Decisions — OMEGA ∞ v2

Format: decision · alternatives considered · reason · date.

## D-001 — Branch `transform/omega-v2` created from `main`
- Alternatives: reuse stale `omega9/p0-security`; work on `main`.
- Reason: master prompt names the branch; stale branch lacks the final
  convergence commit; working directly on `main` is forbidden until the PR gate.
- Date: 2026-12-06.

## D-002 — GitHub MCP is the only push path (no force-push, ever)
- Alternatives: local `git push` (no credentials in sandbox — attempted,
  `ls-remote` fails); opening PRs from a fork (single-private-repo setup).
- Reason: MCP `push_files` is authenticated and auditable; pushes are
  small, grouped commits; history is never rewritten.
- Date: 2026-12-06.

## D-003 — `bun.lock` and `.zscripts/dev.pid` never pushed via MCP
- Alternatives: push lockfile for byte-parity.
- Reason: lockfile regenerates via `bun install`; dev.pid is runtime-local
  state. Avoids noisy diffs and accidental environment leakage.
- Date: 2026-12-06 (carried over from OMEGA 9 foundation commit note).

## D-004 — Keep iron-session (HttpOnly cookie) auth; no provider swap
- Alternatives: NextAuth v4, Supabase Auth.
- Reason: master prompt keeps the existing auth provider unless approved;
  OTP + cookie session is rate-limited and C1/C2-closed; replacement is an
  approval-gated item.
- Date: 2026-12-06.

## D-005 — TARAZ rebrand flows through the existing audited token system
- Alternatives: parallel palette layer; ad-hoc recolor per component.
- Reason: `src/design/tokens.ts` + `globals.css` + `check:contrast` already
  form a verified single source with 44 audited pairs. Changing values while
  keeping the gate is the lowest-risk path to a full-brand switch; every
  surface recolors automatically, and AA (4.5:1 / 3:1) remains provable.
- Date: 2026-12-06.

## D-006 — `#/design-system` as an internal hash view (noindex), not a URL route
- Alternatives: standalone Next route `/design-system`.
- Reason: app is a hash-router SPA (single `/` route); a hash view keeps the
  architecture intact, stays out of sitemap/robots, and is visible in the
  sandbox preview. Marked noindex via robots rules.
- Date: 2026-12-06.

## D-007 — Border/hairline token split (TARAZ seed conflict)
- Facts: seed border #E4E0D8 is 1.2:1 vs background — below the ≥3:1
  non-text rule the master prompt itself mandates for UI boundaries.
- Decision: seed value becomes decorative `--hairline` (datum grid, static
  separators); audited `--border` uses warm graphite #7A7568 (light) /
  #77746A (dark), holding 3.67–4.59 non-text.
- Alternatives: keep seed border and drop the non-text pairs (violates §2).
- Date: 2026-12-06.

## D-008 — Warning token darkened one AA step
- Facts: on seed #B36B00, neither white (4.18) nor Ink (4.20) reaches 4.5:1.
- Decision: light warning = #A55F00 (white 4.91). Ink-on-Datum-Amber remains
  the signal pattern via the accent pair (8.45); dark warning = amber #F2A413
  with Ink text.
- Date: 2026-12-06.

## D-009 — SVG-only brand/icon assets in repo; rasters at deploy time
- Facts: GitHub MCP `push_files` is a text pipeline; PNG binaries cannot be
  pushed reliably from this sandbox (no git credentials — D-002).
- Decision: all brand assets are SVG text (`design-system/assets/brand/`,
  deployed copies `public/brand/`, favicon `src/app/icon.svg`). PNG rasters
  (OG image, apple-touch-icon, store icons) are generated at deploy from
  `og-template.svg` / marks. `public/brand/*` must stay byte-identical to
  `assets/brand/*`.
- Date: 2026-12-06.

## D-010 — Demo seed flag (`isDemo`) + guarded demo seeding
- Facts: the dev database had zero content rows (no seed existed); search,
  filters, listings and dashboards could not be verified without data. The
  master prompt forbids fake data reaching production ("demo seed
  `is_demo=true` never enters production").
- Decision: `isDemo Boolean @default(false)` on Pro, MaterialProduct, Post,
  Project, Review. `prisma/seed.ts` seeds REAL configuration (cities,
  249-node 5-level taxonomy from `taxonomy-data.ts`, settings — unflagged,
  safe for production bootstrap). `prisma/seed-demo.ts` seeds demo content
  flagged `isDemo: true` and refuses to run when NODE_ENV=production.
  Public APIs (products/pros/posts/bootstrap) append `{ isDemo: false }` to
  every where-clause in production builds, so demo rows are excluded even if
  accidentally present in a production database.
- Alternatives: separate demo database (sandbox has one SQLite file);
  unflagged demo data (violates the truth-ledger rule).
- Date: 2026-12-07.
