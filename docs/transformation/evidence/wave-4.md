# Wave 4 — Evidence (tranche 1, 2026-12-07)

Executed under OMEGA ∞ v3 (`PROMPT_V3_NESTED.md`). Session opener = STATE.md
read (NODE 1 satisfied: STATE + PROMPT_V3 + DESIGN_DECISIONS referenced;
DISCOVERY fate matrix quoted from STATE/V3).

## Scope & fates (declared before code, v3 NODE 3.4)

| Surface | Fate | File |
|---|---|---|
| Pros directory (FIND stage) | **Rebuild** | `src/components/site/views/pros.tsx` |
| Pro profile | **Enhance** | `src/components/site/views/pro-profile.tsx` |
| Market product-detail loading shell | Align (CLS pattern) | `src/components/site/views/market.tsx` |
| Pro dashboard loading shell | Align | `src/components/site/views/dashboard-pro.tsx` |
| User dashboard loading shell | Align | `src/components/site/views/dashboard-user.tsx` |

Enhance/Keep promise honored: pro-profile keeps the JSON-LD set
(breadcrumb + Store/LocalBusiness + Service), breadcrumbs, request deep link
(`#/request?pro=…`), WhatsApp link and masked phone verbatim; pros keeps the
URL-param sync, `/api/pros` query shape, pagination logic, memoized
content-visibility grid and the breadcrumb JSON-LD.

## Truth ledger — gate outputs (commands + real output)

- `bunx tsc --noEmit` → exit 0, no output.
- `bun run lint` (`eslint .`) → exit 0, no findings.
- `bun run check:contrast` → `Summary: 44 pass · 0 warn (non-text) · 0 fail ·
  sync failures: 0` / `GATE PASSED`.
- Dev server pre-check → `HTTP 200 in 0.044882s` (`curl -o /dev/null
  http://localhost:3000/`).

## 7-viewport overflow sweep (375/430/768/1024/1280/1440/1920)

Routes: `#/pros`, `#/pros?city=takab`, `#/pros/demo-material-hamyar`,
`#/market`, `#/dashboard` — metric `scrollWidth − clientWidth` via agent-browser
`eval`.

**35/35 cells = 0 px horizontal overflow.**

## Golden-path flows (agent-browser)

- Hero: `datum-point` eyebrow «مرحلهٔ ۰۳ سفر هشت‌مرحله‌ای — FIND · یافتن»;
  H1 (level=1) «متخصصان و فروشندگان ساختمان» (static → LCP); journey rail
  present (aria «سفر هشت‌مرحله‌ای ساختمان — ایستگاه فعلی: یافتن»); stat chips
  render after load.
- Type tabs: خدمات → «۲ نتیجه یافت شد · cards=2»; مصالح → 2; همه → 4.
- City filter تکاب → count «۲ نتیجه یافت شد», results heading «نتایج — تکاب».
- Deep link `#/pros?city=takab` → title «نتایج — تکاب», count 2 (param sync).
- Search «بازسازی» → 2 results.
- Honest empty state: search `zzz-nonexistent-xyz` → «۰ نتیجه یافت شد»,
  EmptyState «نتیجه‌ای یافت نشد» + «پاک کردن فیلترها» + request CTA; clear
  filters → «۴ نتیجه یافت شد» restored.
- Footer sticky on `#/pros`: `footerBottom == docH == 2835`, `stuck=true`;
  docH > vh → pushed naturally, no floating gap.
- Console clean (only React-DevTools hint + HMR log); page errors: none.
- Dark mode on `#/pros`: h1 `rgb(233,230,223)` on body `rgb(12,19,25)` —
  token-driven, no brand hex.
- Pro-profile (material demo): sections «درباره …» + «نظرات کاربران» numbered
  ۱/۲ (bio present, no projects → no-gap numbering); deep link + JSON-LD
  present; bio card carries `accent-top`. Service demo (بازسازی کریمی):
  «درباره»/«نمونه‌کارها»/«نظرات کاربران» = ۱/۲/۳.
- Market product page `#/market/product/demo-izugam-2laye` renders (h1
  «ایزوگام دو لایه ۴ میلی») with the new viewport-tall loading shell in code.

## Lighthouse probe (`#/pros`, headless, dev-lab)

- Cold first run: LCP 13.4 s — **dev-server cold-compile artifact** (first
  request to the route compiles dev bundles); recorded for honesty, not
  representative.
- Warm re-run (page pre-warmed via agent-browser + networkidle + 3 s):
  **LCP 1.2 s** ✓ (≤ 2.5 s), **CLS 0** ✓, TBT 1,470 ms — dev-mode-lab only;
  production verdict deferred to the approval-gated deploy (standing
  constraint, v3 NODE 2.4).

## Trust & lifecycle (v3 NODE 2.2 gate statement)

- **(a) Verification gate**: pros page copy now describes the verification
  *process* («بازبینی هویت و مدارک پیش از انتشار»); the per-row
  `VerifiedBadge` remains the only per-pro verified claim — no fabricated
  badges; pro-profile `VerifiedBadge` preserved.
- **(b) Explicit states + idempotent transitions**: untouched (server-side
  Lead transitions unchanged this tranche).
- **(c) One review per eligible job**: untouched (server-side eligibility
  unchanged this tranche).

## Convergence (MCP `push_files` → blob-SHA probes)

Before-SHAs (remote before the wave): `pros.tsx c9a8e239…`,
`pro-profile.tsx 2d0224bd…`, `market.tsx 79d98485…`,
`dashboard-pro.tsx d7c19cc1…`, `dashboard-user.tsx f993cfd6…`.
Local git diff pre-image hashes matched the before-SHAs exactly (proof the
local base was byte-identical to remote before editing).

After push — remote head `685b6c2d9de0f9389a9515d63a5b062854d24f58`:

| File | Local `git hash-object` | Remote probe | Match |
|---|---|---|---|
| pros.tsx | `c52528cb9674307b1e749e1c754606d9bed23821` | `c52528cb…` | ✓ |
| pro-profile.tsx | `3bfb34563218d197a8be193d28d8af5e6991b5b9` | `3bfb3456…` | ✓ |
| market.tsx | `adea78561ebfe1b768930426fa2e12d0e33eac07` | `adea7856…` | ✓ |
| dashboard-pro.tsx | `247435a08a7be6cb4b8d973ca34783a51a4d9a7f` | `247435a0…` | ✓ |
| dashboard-user.tsx | `7140e7cc95ee018fa3ada4baa5fd17fb80a48ef5` | `7140e7cc…` | ✓ |

**5/5 blob-converged.** Local commit: `4d44b52` (feat(omega-v3): Wave 4 t1).

## Process notes (truth ledger)

- MultiEdit batch on `pro-profile.tsx` failed mid-way on the first attempt
  (tool reported failure; two edits had applied non-atomically, temporarily
  dropping `"use client"`). Caught immediately by re-reading the file;
  repaired in the next batch; final state verified by gates + browser +
  blob convergence. No repo impact (nothing pushed mid-repair).
- Pagination nav branch (`totalPages > 1`) not exercisable in-browser: seed
  has 4 pros at pageSize 12 → single page. Pagination code unchanged from
  the Wave 2-verified version.
- Lighthouse cold-run artifact documented above rather than hidden.

## Honest not-done

- Production LCP/INP verdict — awaiting the approval-gated deploy (standing).
- Dashboard loading shells verified at code level + route render; the
  logged-in dashboard flow was not exercised (auth-walled).
- R2 megafile splits (`admin.tsx` 1713 L, `api/admin` 943 L,
  `taxonomy-data.ts` 1015 L) — out of Wave 4 scope, scheduled per v3 NODE 2.5
  as their own tranches.
- R1 test/CI suite — own tranche per v3 NODE 2.5; not started.
