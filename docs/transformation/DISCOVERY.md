# OMEGA ∞ v2 — Wave 0: Total Discovery

Date: 2026-12-06 · Branch: `transform/omega-v2` · Base: `ca40991`
Method: local clone at `/home/z/my-project` verified byte-identical to remote
`transform/omega-v2` via blob-SHA probes (docs 11/11, src/lib 18/18, tokens.ts,
admin.tsx, pro-profile.tsx). Findings below are file-level facts, not assumptions.

## 1. Stack snapshot

| Layer | Fact |
|---|---|
| Framework | Next.js **16.5.0** (App Router; CVE-2026-94483 closed), React 19, TS 5 strict |
| Router model | **Hash-router SPA**: single `/` page → `src/components/app-shell.tsx` dispatches views; `src/proxy.ts` rewrites canonical paths to the shell; `adoptDeepPath` adopts deep links (`src/lib/router.tsx`) |
| Styling | Tailwind 4 + shadcn/ui (New York) — **46 ui primitives**, all present under `src/components/ui/` |
| Tokens | `src/design/tokens.ts` (single source) + `src/app/globals.css` `:root/.dark`; sync + AA gate `bun run check:contrast` (44 pairs, 4.5:1 text / 3.0 non-text) — currently **GATE PASSED, 0 fail, 0 warn** |
| DB | Prisma 6 + **SQLite** (`db/custom.db`, 217 KB, 14 models). Production path: `supabase/migrations/001_init.sql` + `supabase/seed.sql` |
| Auth | Email OTP → iron-session **HttpOnly cookie** (`hs_session`), rate-limited; roles `user | pro | admin`; `Session` table kept for revocation |
| State | Zustand (`cart-store`, persisted) + contexts (`auth-context`, `bootstrap-context`) + `useFetch` |
| Fonts | `@fontsource-variable/vazirmatn` woff2 subsets, `font-display: swap`; `lang="fa" dir="rtl"` on `<html>`; `DirectionProvider dir="rtl"`; Toaster rtl |
| Dates | `date-fns-jalali` via `src/lib/jalali.ts formatJalali`; `react-day-picker/persian` v9 calendar |
| Env var names | `NODE_ENV`, `SESSION_SECRET`, `DATABASE_URL` (used); `.env.example` also declares `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (names only) |

## 2. Route table (hash SPA) — fate

| Path | View | Data source | Auth | Indexed (sitemap) | Fate |
|---|---|---|---|---|---|
| `#/` | home | `/api/bootstrap` | public | yes | **Rebuild** (editorial hero, intent search, real-data trust) |
| `#/services`, `#/materials`, `/:…seg` | services.tsx (tree) | bootstrap + `/api/content` | public | yes (5-level × city) | **Keep + enhance** (category-specific filters) |
| `#/market`, `#/market/product/:slug` | market | `/api/products` | public | yes | **Keep + enhance** (specs-first, inquiry flow) |
| `#/cart` | cart | zustand | public | no | **Keep** (per-seller inquiry, no checkout) |
| `#/pros`, `#/pros/:slug` | pros / pro-profile | `/api/pros` | public | yes | **Rebuild** (premium business identity) |
| `#/projects(/:id)` | projects | `/api/projects` | public | yes | Keep |
| `#/blog(/category/:cat)(/:slug)` | blog | `/api/posts` | public | yes | Keep + editorial typography |
| `#/request` | static.tsx | POST `/api/leads` | public | no | **Rebuild** (multi-step, resumable request engine) |
| `#/calculators`, `#/estimator` | calc/estimator | client `lib/calc.ts` | public | yes | Keep |
| `#/about\|contact\|pricing` | static | — | public | yes | Keep + copy pass |
| `#/register-pro` | register-pro | POST `/api/register-pro` | public | no | Keep + onboarding upgrade |
| `#/login` | login | `/api/auth` OTP | public | no | Keep (OTP pattern preserved) |
| `#/dashboard(/:sub)` | dashboard-user | `/api/panel` | user/pro/admin | no (robots) | **Enhance** (requests timeline, responses compare) |
| `#/dashboard/pro(/:sub)` | dashboard-pro | `/api/panel` | pro | no (robots) | **Enhance** (lead inbox, response workflow) |
| `#/admin(/:sub)` | admin | `/api/admin` | admin | no (robots) | Enhance (already command-center pattern) |
| `#/design-system` | **new (Wave 1)** | tokens | internal, noindex | no | New |

API handlers: `/api` health, `/api/auth` (OTP, cookie, rate-limited),
`/api/register-pro` (rate-limited), `/api/bootstrap`, `/api/panel`
(requireAuth + zod), `/api/admin` (requireAdmin + zod, audit-logged),
`/api/content`, `/api/leads` + `/api/inquiries` (rate-limited),
`/api/products(/[slug])`, `/api/pros(/[slug])`, `/api/posts`, `/api/projects`.

## 3. Schema map (14 Prisma models)

City(6f) · Category(11f, 5-level tree, service\|material, commissionRate) ·
Profile(8f, roles) · Pro(19f, verification/portfolio/service areas) ·
Lead(15f, 6-digit tracking, commission) · Review(8f, verified-purchase) ·
Project(11f, before/after) · Post(13f, markdown+SEO) · MaterialProduct(16f) ·
MaterialInquiry(13f, M-code, per-seller) · CityCategoryContent(5f, SEO) ·
Setting(2f) · AuditLog(7f) · Session(4f).

**Authorization map**: SQLite has no RLS. Enforcement is one server-side
policy layer — `requireAuth` / `requireAdmin` in `src/lib/server-utils.ts` on
every protected handler; client role checks are cosmetic only. Production
Supabase path ships `supabase/migrations/001_init.sql`; RLS parity is a
Wave 10 security-audit item.

## 4. Component audit — fate

- `src/components/ui/*` (46): keep; already primitive-adopted (phases 5–7).
- `src/components/site/*` (7 shell/shared): keep; recolor via tokens (Wave 1).
- `src/components/site/views/*` (16): per route-table fate above.
- `src/components/site/dashboard/*` (5): keep + extend (Waves 8–9).
- Gaps to build: comparison tools, filter builder, verification/trust family,
  command palette, status timeline, notifications center, design-system view.

## 5. Risk register

| ID | Risk | Sev | Mitigation |
|---|---|---|---|
| R1 | No automated tests, no CI | high | P3: Vitest + Playwright + axe; add per-wave, never delete tests to go green |
| R2 | `admin.tsx` 1713 L, `api/admin` 943 L, `taxonomy-data.ts` 1015 L | med | Strangler split per wave, visual-preserving |
| R3 | Production build unrunnable in sandbox | med | tsc+lint+contrast+runtime gates; build verified by owner env |
| R4 | No favicon/manifest/app icons | med | Wave 1 adds `icon.svg`/`manifest.ts` |
| R5 | Root metadata only; no per-view metadata pipeline | med | hash-SPA constraint — keep canonical paths + JSON-LD; document SEO policy |
| R6 | SESSION_SECRET dev fallback | low | fail-closed in production already; keep |
| R7 | Single admin assumption in monetization flows | low | entitlements model documented before any payment work (Tier 3) |
| R8 | MCP push corruption risk (history: 1 incident) | low | byte-exact blobs, convergence probes after each push |

## 6. Baseline metrics (2026-12-06)

| Gate | Command | Result |
|---|---|---|
| Typecheck | `bunx tsc --noEmit` | exit 0, 0 errors |
| Lint | `bun run lint` | clean, 0 errors |
| Contrast | `bun run check:contrast` | 44 pass · 0 warn · 0 fail — GATE PASSED |
| Runtime | `curl localhost:3000` | HTTP 200 (~40–113 ms) |
| Size | `wc -l` src TS/TSX | 21,233 LOC · 189 tracked files |
| Prod build | `next build` | **not run** — sandbox policy forbids; pre-existing env constraint |
| Lighthouse / screenshots | agent-browser | available in-sandbox; baseline capture deferred to Wave 1 gate |

## 7. Wave-plan reconciliation

Discovery confirms the master wave plan fits with one reorder: brand/token
work (Wave 1) must precede component families (Wave 2) so every rebuilt
surface consumes TARAZ tokens from day one. Tier assignments: services/
profiles/request engine/materials/knowledge/auth/dashboards/admin = Tier 1;
comparison tools, favorites, saved searches = Tier 2 (schema+flags first);
payments, PM, AI assistants = Tier 3 (documented in `docs/AI_OPPORTUNITIES.md`
— to be created in Wave 10 alongside monetization docs).
