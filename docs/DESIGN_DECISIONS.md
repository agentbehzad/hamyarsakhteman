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
