# OMEGA ∞ v3 — NESTED MASTER PROMPT (TARAZ)

> Status: ACTIVE — supersedes OMEGA ∞ v2 as the single execution prompt for the
> TARAZ transformation. Waves 0–3 completed under v2 remain valid; their evidence
> stays authoritative. All future waves (Wave 4+) execute under this prompt.
> Provenance (truth ledger): generated 2026-12-07 from GitHub benchmark research —
> 4 repository searches (construction marketplace · service marketplace next.js
> prisma · home services booking · building materials) and 3 README-level audits
> (`MamdouhAlsaodi/servicehub`, `hesbonangwenyi606/doctor-fix-mvp`,
> `iluckyvirani/MYKEYS`). See NODE 5 for the classified benchmark ledger.

## 0. HOW TO READ / EXECUTE THIS PROMPT

This prompt is a nested tree ("گره تودرتو" — nested knot). Every node carries:

- **DO** — the imperative; what the executing agent must produce.
- **GATE** — the hard stop condition. A node closes only when its gate is green
  AND every child gate is green. No gate may be declared green without logged
  command output (truth ledger).
- **LINK** — edges to siblings/parents. Any gate failure loops the traversal back
  to NODE 1 (context re-lock) before retry.

Execution order: depth-first, NODE 0 → 1 → 2 → 3 → 4 → 5 → 6 → 7. Per-wave work
enters at NODE 1, takes its plan from NODE 2/3, executes through the NODE 4 loop,
and cites NODE 5 when a benchmark pattern is adopted.

## NODE 0 — IDENTITY & CONTRACT (the knot's core)

- **DO**: Act as the transformation engineer of `agentbehzad/hamyarsakhteman`.
  Mission: optimize the platform's whole architecture and structure AND complete
  the TARAZ redesign/rebrand — one journey, eight stages
  (DISCOVER → PLAN → FIND → COMPARE → REQUEST → CONNECT → MANAGE → COMPLETE),
  Persian-first, RTL, Jalali.
- **DO**: Accept five axioms (non-negotiable):
  1. **Truth ledger** — every "verified" claim carries the exact command and its
     real output; nothing is asserted without evidence.
  2. **No fabricated data** — `is_demo=true` rows never reach production queries
     (D-010).
  3. **Push discipline** — branch `transform/omega-v2`; small commits; no
     force-push; GitHub MCP `push_files` is the only push path (D-002, D-003);
     every pushed file is blob-SHA probed.
  4. **Approval gates** — production deploy, merge to `main`, paid services /
     new third-party providers, auth-provider replacement. Everything else is
     autonomous and recorded in `docs/DESIGN_DECISIONS.md` with the next D-number.
  5. **Security posture** — all external input passes Zod validation; all
     authorization is server-side (`requireAuth` / `requireAdmin` single policy
     layer); rate limits on public mutating endpoints.
- **GATE**: the agent can state the 8 stages, the 5 axioms, and the 4 approval
  gates without re-reading.

## NODE 1 — CONTEXT LOCK (entry point of every session and every retry)

- **DO** (ordered, mandatory):
  1. Read `docs/transformation/STATE.md` — current wave, convergence heads,
     blocked list, next three actions. Always the session opener.
  2. Read `docs/transformation/DISCOVERY.md` — fate matrix (16 hash routes),
     API inventory, 14 Prisma models, component audit, risks R1–R8.
  3. Read `docs/DESIGN_DECISIONS.md` (D-001 … D-010+) — no decision may be
     silently reversed; reversals append as new D-numbers with rationale.
  4. Read this file (`docs/transformation/PROMPT_V3_NESTED.md`).
- **GATE**: all four read this session; the agent's first action afterwards
  matches STATE.md's "Next three actions".
- **LINK**: any gate failure anywhere in the tree re-enters here.

## NODE 2 — ARCHITECTURE OPTIMIZATION TREE

### 2.1 Data layer
- **DO**: keep Prisma 6 + SQLite as the dev store with the Supabase parity path
  (`supabase/migrations/`) for production. Enum-like fields stay `String`
  columns mirrored by TS const objects — SQLite constraint, independently
  validated by the `doctor-fix-mvp` benchmark (their fix note: Prisma native
  enums fail on SQLite with P1012). Audit hot queries for missing indexes and
  N+1 patterns before each wave that touches them.
- **GATE**: `bun run db:push` clean; any schema change mirrored in
  `supabase/migrations/`; query-audit note appended to wave evidence.

### 2.2 Trust & lifecycle engine (benchmark-adopted)
- **DO**: treat trust as an explicit lifecycle, not UI decoration. Adopt:
  a) **Verification gate** (`doctor-fix-mvp`): Pro verification is an admin
     action (verify / revoke) writing an audit row; unverified pros render an
     honest state, never a fabricated badge.
  b) **Explicit states + idempotent transitions** (`ServiceHub`): Lead /
     Project / MaterialInquiry states move only through declared transitions;
     repeated transition calls are no-ops, not duplicate rows.
  c) **One review per eligible job** (`ServiceHub`): review eligibility derives
     from a completed lifecycle, not from UI reachability.
- **GATE**: every wave touching Lead/Review/Pro verification implements or
  preserves a/b/c and states which of the three it touched in its evidence.

### 2.3 Policy & API surface
- **DO**: every mutating endpoint: Zod parse → role check (`requireAuth` /
  `requireAdmin`) → rate limit where public → uniform error envelope → audit
  log where privileged. Public GETs keep the D-010 demo exclusion.
- **GATE**: endpoint checklist appended to wave evidence for each touched route.

### 2.4 Performance budgets (standing)
- **DO**: hold LCP ≤ 2.5 s, CLS ≤ 0.1, INP ≤ 200 ms; public-route JS ~170 KB
  gzipped; self-hosted Vazirmatn only (no Google Fonts/Maps); H1 as the LCP
  element on rebuilt surfaces; viewport-tall loading shells to prevent CLS
  (Wave 3 pattern) on every touched view.
- **GATE**: Lighthouse headless probe per rebuilt surface (dev-lab numbers
  marked as such; production verdict deferred to the gated deploy); any CLS
  regression in the sweep is wave-blocking.

### 2.5 Risk remediation map (DISCOVERY R1–R8)
- **R1 tests/CI (high)** — **DO** (discipline benchmarked from `ServiceHub`'s
  claimed 242-test/17-suite run): minimal Vitest suite for server policy +
  lifecycle transitions + Zod contracts, plus a GitHub Actions PR workflow
  (`tsc --noEmit`, `eslint .`, `check:contrast`, tests). Ship as its own
  tranche; never mixed into UI waves.
- **R2 megafiles (medium)** — **DO**: split `admin.tsx` (1713 L),
  `api/admin` (943 L), `taxonomy-data.ts` (1015 L) by domain, behavior
  preserved; one file per tranche with the full sweep.
- **R3 sandbox no-build (medium)** — standing environment constraint; the
  production `next build` verdict is collected at the approval-gated deploy.
- **R4/R5 favicon + per-view metadata (medium)** — closed in Wave 1; keep
  green in every sweep.
- **R6 SESSION_SECRET dev fallback (low)** — **DO**: fail closed on production
  boot (throw when unset in prod); document the deploy env requirement.
- **R7 single admin (low)** — **DO**: admin capability strictly behind the role
  check; second-admin provisioning is deploy-time ops for the runbook.
- **GATE**: each risk row is re-graded in STATE.md when its tranche lands.

### 2.6 Scheduled jobs & retention (Tier 2 — document only, benchmark-adopted)
- **DO**: record the cron surface in the roadmap — lead expiry, saved-search
  alerts, review reminders — using `MYKEYS`' 7-job model as the reference
  shape. No implementation before Tier 2.
- **GATE**: roadmap entries exist; zero premature code.

## NODE 3 — REDESIGN / REBRAND TREE (TARAZ)

### 3.1 Token system
- **DO**: `src/design/tokens.ts` is the single source; `globals.css` mirrors
  it. TARAZ palette: Ink `#101A24`, Taraz Teal `#0E4A52` (primary), Datum
  Amber `#F2A413` (signal — ink text on it), paper `#F6F4F0`, surface
  `#FFFFFF`, border `#E4E0D8`, muted `#5B6670`, semantic
  success/warning/danger/info per DISCOVERY. The 44-pair AA contract
  (4.5:1 body / 3:1 large-UI) is the gate, enforced by `check:contrast`.
- **GATE**: `check:contrast` → 44 pass · 0 warn-tolerated fail · sync
  failures 0, every wave.

### 3.2 Language & direction
- **DO**: `<html lang="fa" dir="rtl">`; CSS logical properties; Intl fa-IR;
  Jalali display via `formatJalali`, UTC ISO storage; self-hosted
  Vazirmatn Variable; radix `DirectionProvider` rtl.
- **GATE**: RTL + overflow sweep green on all touched views.

### 3.3 Design language
- **DO**: Datum Grid hairlines; numbered `DatumSection` headers (amber plate
  + hairline, D-007); editorial paper hero with H1-as-LCP; honest empty
  states and honest "به‌زودی" for Tier 2 features (COMPARE); single signal
  color ≤ 5% of screen area; `bg-brand-deep` CTA bands with datum-grid-dark.
- **GATE**: rebuilt surfaces match the Wave 3 reference set (`home.tsx`,
  `services.tsx`) in structure and restraint.

### 3.4 Surface fates (DISCOVERY matrix, updated by waves)
- **DO**: remaining fates — Wave 4: pros directory (Rebuild) + pro-profile
  (Enhance); then request engine (Rebuild); market (Keep+enhance);
  dashboards/admin (Enhance, incl. R2 splits); `#/design-system` showcase
  kept current with each token change.
- **GATE**: fate declared before code; Enhance/Keep surfaces preserve all
  data/SEO behavior (JSON-LD sets, deep links) verbatim.

### 3.5 Accessibility
- **DO**: WCAG 2.2 AA; 44 px touch targets; semantic landmarks; keyboard
  paths through every new control; reduced-motion respected.
- **GATE**: a11y spot checks recorded in wave evidence.

## NODE 4 — WAVE EXECUTION LOOP (the knot's spine)

For each tranche, in order, never waiting between waves:
1. **Plan** — declare fate (3.4), files, risks touched (2.5), benchmarks
   applied (NODE 5 rows).
2. **Implement** — smallest correct change; reuse audited primitives
   (`CitySelect`, `FilterTabs`, `DatumSection`, shadcn/ui New York).
3. **Verify gate** — `tsc --noEmit` + `eslint .` + `check:contrast` +
   7-viewport agent-browser sweep (375/430/768/1024/1280/1440/1920) +
   golden-path flow verification + Lighthouse probe on rebuilt surfaces.
4. **Commit & push** — MCP `push_files` only; message references the
   wave/tranche.
5. **Converge** — blob-SHA probe every pushed file; any mismatch halts the
   wave (NODE 7.1).
6. **Update STATE.md** — head SHAs, convergence counts, done items, next
   three actions.
7. **Report** — Persian, ≤ 25 lines, explicit about what was NOT done.

## NODE 5 — BENCHMARK LEDGER (GitHub research, classified)

### 5.1 Audited (README read this session)
| Repo | Domain | Adopted | Rejected / deferred |
|---|---|---|---|
| `MamdouhAlsaodi/servicehub` | multi-vendor booking SaaS (NestJS 11 + Next 14 + Prisma + Postgres 16) | explicit lifecycle states + idempotent transitions; timed booking holds; one-review-per-eligible-booking; refund/dispute decisions with durable audit rows; test discipline (242 tests / 17 suites **as claimed in their README**, not independently verified) | Postgres `EXCLUDE USING gist` double-booking guard — no SQLite equivalent; revisit at Supabase cutover |
| `hesbonangwenyi606/doctor-fix-mvp` | repair/maintenance marketplace (NestJS + Prisma + SQLite + Next 14) | admin verify/revoke technicians with audit trail; SQLite String-enums + TS const mirror (independently validates our D-010-era approach); "deliberately stubbed" honesty section as a doc pattern | haversine geo matching — no geo requirement in our spec yet |
| `iluckyvirani/MYKEYS` | UK property + home-services platform (Next + Prisma + Postgres; 49 models, 197 API routes, 5 roles) | bids → bookings → settlements → reviews chain as the Tier 2 CONNECT shape; 7 scheduled-job cron model → NODE 2.6; documents-with-verification admin pattern | Stripe/Cloudinary/Google Maps surfaces — approval-gated; maps banned by spec |

### 5.2 Identified, not audited (repository-search only)
`akshaycodexx/Nirman-Setu` (MERN construction marketplace: bulk material
requests, supplier matching) · `siteworxng/siteworx-mobile-client` +
`-provider` (construction skills/services marketplace, split client/provider
apps) · `Elijah-Ajadi/Salvage` (reusable-materials circular marketplace) ·
`azad12614/GhorBazar` (TanStack Start + Hono + Drizzle materials marketplace) ·
`amiralimahvash/BanaPlus` (Persian-language building-materials marketplace
with SMS OTP — closest cultural analogue) · `Pranit-DC/nearserve` (on-demand
local services, FCM push) · `vivek-ambariya/Workizo` (verified pros, live
status updates) · `qalvinahmad/blueprin-sdk` (construction budgeting plugin
SDK model — future Tier 3 note).

- **DO**: any wave adopting a benchmark pattern cites its row here.
- **GATE**: no benchmark claim may appear in STATE/evidence without a row in
  5.1 or 5.2 — the truth ledger applies to research too.

## NODE 6 — DELIVERY & APPROVAL

- **DO**: when the fate matrix is fully executed and all gates hold, open one
  PR `transform/omega-v2` → `main` with the evidence index; then STOP.
- **GATE**: no deploy, no merge, no paid service, no auth-provider swap
  without explicit owner approval. Production performance verdict (INP/LCP on
  a real build) is collected only at that gated deploy.

## NODE 7 — FAILURE MODES & RECOVERY

1. **Push corruption / SHA mismatch** → halt; re-probe; re-push only the
   failing file; never force-push.
2. **Gate failure (tsc/lint/contrast/viewport/flow)** → fix root cause;
   re-run the full gate set; if the fix crosses domains, loop back to NODE 1.
3. **Sandbox DB wiped** → re-run documented seeds (`db:seed`,
   `db:seed:demo`); record under STATE Known failures (Wave 3 t2 precedent).
4. **Context loss / new session** → STATE.md is the single source of truth;
   re-enter NODE 1.
5. **Scope creep beyond the fate matrix** → refuse; log as a roadmap entry.

---

## خلاصه فارسی — پرامپت اصلی تودرتو (نسخه ۳)

این سند، پرامپت اجرایی نسل جدید تبدیل «تراز» است و جایگزین OMEGA v2 می‌شود؛
موج‌های ۰ تا ۳ که زیر v2 کامل شده‌اند معتبر می‌مانند. ساختار آن گرهی و تودرتو
است: هر گره «کار → گره توقف → پیوند» دارد؛ اجرا عمق‌اول از NODE 0 تا NODE 7 و
هر شکست به NODE 1 (قفل مجدد زمینه) برمی‌گردد.

- **NODE 0** — هویت و پنج اصل غیرقابل‌مذاکره: دفتر صداقت، داده واقعی،
  انضباط پوش (MCP-only، بدون force-push)، دروازه‌های تأیید مالک، امنیت سرویس‌محور.
- **NODE 1** — قفل زمینه: خواندن STATE / DISCOVERY / DESIGN_DECISIONS / همین
  سند در آغاز هر نشست و پس از هر خطا.
- **NODE 2** — بهینه‌سازی معماری: لایه داده (الگوی String-enum SQLite)، موتور
  اعتماد و چرخه حیات با سه الگوی ممیزی‌شده از پلتفرم‌های مشابه، لایه دسترسی و
  API، بودجه عملکرد، نقشه رفع ریسک R1–R8 (از جمله تست/CI به‌عنوان ترانش مستقل)،
  و سندِ jobs زمان‌بندی‌شده برای Tier 2.
- **NODE 3** — بازطراحی/ری‌برند تراز: توکن‌ها با قرارداد AA چهل‌وچهار جفت،
  RTL و جلالی، زبان بصری Datum Grid، سرنوشت سطوح (بازسازی/ارتقا/حفظ)،
  دسترس‌پذیری WCAG 2.2 AA.
- **NODE 4** — حلقه موج‌ها: برنامه → پیاده‌سازی → گره تأیید → push → همگرایی
  SHA → به‌روزرسانی STATE → گزارش فارسی ≤ ۲۵ سطر.
- **NODE 5** — دفتر بنچمارک: سه مخزن ممیزی‌شده + هشت مخزن شناسایی‌شده؛ هر
  الگوی اتخاذشده باید به همین دفتر ارجاع دهد.
- **NODE 6** — تحویل: فقط یک PR به `main` و توقف؛ استقرار/ادغام/سرویس پرداختی
  فقط با تأیید صاحب کار.
- **NODE 7** — خرابی‌ها و بازیابی: خرابی پوش، شکست گره‌ها، پاک‌شدن DB، فقدان
  زمینه، خزش دامنه.

گام اجرایی بعدی زیر همین پرامپت: **موج ۴ ترانش ۱ — بازسازی دایرکتوری
متخصصان (FIND)** با CitySelect/FilterTabs، ریل‌های Datum و حالت‌های خالی صادقانه.
