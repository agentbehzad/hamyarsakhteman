# Evidence Ledger — Wave 0

All commands executed in `/home/z/my-project` on 2026-12-06. No claim below
is made without the command that produced it.

## Repository access & branch

- `get_me` (GitHub MCP) → authenticated user `agentbehzad`.
- `list_branches` → `main @ ca409917dda87e8adc691c82c2e464f531ccd97a`
  (default), pre-existing `omega9/p0-security`.
- `create_branch transform/omega-v2 from main` →
  `refs/heads/transform/omega-v2` at `ca40991`.
- Direct `git push` attempted:
  `git ls-remote https://github.com/agentbehzad/hamyarsakhteman.git HEAD`
  → `fatal: could not read Username ... No such device or address`
  ⇒ **no git credentials in sandbox; all pushes go through GitHub MCP
  (push_files)**. Decision D-002.

## Local ↔ remote convergence (no sync push needed)

- Local working tree had 11 dirty files; `git diff --summary` showed
  **mode changes only** (100644→100755, sandbox artifact), 0 insertions /
  0 deletions → restored via `git restore`; `git status --porcelain | wc -l` = 0.
- Blob-SHA probes, local `git rev-parse HEAD:<path>` vs remote
  `get_file_contents(...).sha` on `refs/heads/main`:
  - `src/design/tokens.ts` 4a07e04 = 4a07e04 ✓
  - `src/components/site/views/admin.tsx` 130452d = 130452d ✓
  - `src/components/site/views/pro-profile.tsx` 2d0224b = 2d0224b ✓
  - `docs/` listing 11/11 SHAs identical ✓
  - `src/lib/` listing 18/18 SHAs identical ✓
  ⇒ local HEAD tree == `transform/omega-v2` tree. **Zero delta.**

## Baseline gates (actual output)

- `bunx tsc --noEmit` → no output, `TSC_EXIT=0`.
- `bun run lint` (`eslint .`) → no findings, exit 0.
- `bun run check:contrast` →
  `Summary: 44 pass · 0 warn (non-text) · 0 fail · sync failures: 0`
  `GATE PASSED`, `CONTRAST_EXIT=0`.
- `curl -s -o /dev/null -w "%{http_code} %{time_total}s" http://localhost:3000/`
  → `HTTP 200 in 0.065s`; `dev.log` tail shows steady `GET / 200`.

## Size statistics

- `git ls-tree -r HEAD --name-only | wc -l` → 189 files.
- `git ls-files 'src/**/*.ts' 'src/**/*.tsx' | xargs wc -l | tail -1` →
  21,233 LOC.
- `src/components/ui/*` = 46 files; `src/components/site/**` = 28; `src/app/**` = 20.
- `db/custom.db` = 217,088 bytes (SQLite, 14 models per `prisma/schema.prisma`).

## Explicitly NOT done (truth ledger)

- `next build` (production build) — **not run**; forbidden in this sandbox
  (auto dev server :3000 only). Logged as pre-existing environment
  constraint in STATE.md.
- Lighthouse scores / screenshots — not captured in Wave 0; agent-browser
  verification scheduled for the Wave 1 gate.
