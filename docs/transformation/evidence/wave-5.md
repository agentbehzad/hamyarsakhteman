# Wave 5 — Evidence

> OMEGA ∞ v3 (`PROMPT_V3_NESTED.md`) · branch `transform/omega-v2` · truth ledger:
> every claim below carries the command and its real output. Dev-environment
> incidents are recorded under "Environment notes" — none are code failures.

## Tranche 1 (2026-12-07): REQUEST ENGINE REBUILD

Fate matrix: `request` = **Rebuild** (REQUEST stage surface, v3 NODE 3.4).
Files: `src/components/site/views/static.tsx` (1/1 code file).

### Plan (NODE 4 step 1)

- Fate: Rebuild the REQUEST surface on the Waves 3–4 editorial language:
  paper hero on the Datum Grid with the static H1 as the LCP element, compact
  8-stage journey rail (REQUEST carries the single amber datum), numbered
  `DatumSection`s (۰۱ کارفرما · ۰۲ خدمت و شهر · ۰۳ توضیح و ثبت), tracking-code
  issuance moment as an amber datum plate with honest CONNECT-stage
  expectations, viewport-tall `CardSkeletonGrid` loading shell (CLS pattern,
  Wave 3 closeout).
- Preserved verbatim (data/SEO/behavior): `#/request?pro=…` (profile CTA),
  `#/request?category=…&city=…` (category pages), `/api/leads` payload shape,
  six-digit tracking code, `/dashboard/leads` handoff, breadcrumb labels,
  form ids (`req-name/req-phone/req-city/req-desc/req-budget`), native
  `required` validation, submit disabled states.
- v3 NODE 2.2 (trust lifecycle): touched only the **Lead creation UI**;
  preserved (b) explicit states (`status: "new"` unchanged) and idempotent
  server transitions; did NOT touch (a) verification gate or (c) review
  eligibility.
- v3 NODE 2.3 endpoint checklist for `/api/leads`: **preserved verbatim, not
  modified** — Zod parse → role handling (`getAuthUser` optional) → rate
  limit (10/h/IP) → uniform error envelope. No demo-seed change.
- Benchmarks applied: none new this tranche (no NODE 5 row added).

### Implementation (NODE 4 step 2)

- New hero: `bg-datum-grid opacity-60` paper band, `datum-point` label
  «مرحلهٔ ۰۵ سفر هشت‌مرحله‌ای — REQUEST · درخواست», static H1 «ثبت درخواست تماس»
  (LCP), honest chips (رایگان / کد پیگیری شش‌رقمی / کمیسیون فقط از متخصص),
  journey rail with REQUEST as the amber datum (`REQUEST_STAGE = 4`).
- Success surface: hero «REQUEST · ثبت شد» + H1 «درخواست شما ثبت شد», amber
  tracking plate (`bg-accent` carries `text-accent-foreground` ink per
  D-005/contrast gate), three honest CONNECT steps (تماس متخصص / بازدید و قیمت
  / ثبت نظر با کد), kept masked-phone + keep-the-code notes, kept
  `#/dashboard/leads` + `#/` actions.
- Form: three numbered DatumSections; pro prefill card preserved in section
  ۰۲ (avatar, title, category · city · rating, masked phone).
- **Deep-link fix (pre-existing defect caught by this tranche's gate)**:
  direct loads of `#/request?category=…&city=…` lost their prefill. Root
  cause: on full page loads the hydration render resolves `useRoute()` with
  the server snapshot (`path: "/"`, empty query), so the mirrored
  `useState(categoryParam)` captured `null`; SPA navigation worked because
  the route client snapshot was already populated. Fix: replaced the mirror
  with **derived state** — `categorySlug = pickedCategory ?? categoryParam ?? ""`
  (URL is the single source of truth; explicit user picks override via
  `picked*` until a new deep link arrives) and hardened the cascader/city
  handlers with `slug || null` so a spontaneous empty `onChange` can no
  longer wipe a URL-derived selection.

### Verification gate (NODE 4 step 3) — all green

Static gates (final run after probe cleanup):

- `bunx tsc --noEmit` → exit 0 (`TSC:0`).
- `bun run lint` → `$ eslint .` clean, exit 0 (`LINT:0`).
- `bun run check:contrast` → `44 pass · 0 warn (non-text) · 0 fail ·
  sync failures: 0 — GATE PASSED` (44-pair AA contract intact with the
  TARAZ palette).

Browser verification (agent-browser, dev server :3000):

- Overflow sweep ×7 viewports (375/430/768/1024/1280/1440/1920) on
  `#/request` → `OK` at every width, 0 px overflow. Footer flush at document
  bottom (`footerBottomGap: 0`).
- Console: 0 errors / 0 warnings.
- Flow — client guard: filled form without category → toast
  «دسته خدمت را انتخاب کنید», hash unchanged; empty submit → native
  `required` validation blocks (preserved pre-existing behavior).
- Flow — category deep link `#/request?category=abnie&city=takab` (fresh
  load): prefill applied — `CategoryPathSummary` renders «انتخاب شما:
  ابنیه و ساخت‌وساز»; submit → tracking screen with plate «۶۱۰۷۸۴»,
  computed `bg-accent = rgb(242,164,19)` (Datum Amber #F2A413) carrying
  ink text `rgb(16,26,36)` (Ink #101A24), steps ۱/۲/۳, chips «خدمت: ابنیه و
  ساخت‌وساز / شهر: تکاب / برای کارفرما رایگان», actions `#/dashboard/leads`
  + `#/`.
- Flow — pro deep link `#/request?pro=demo-service-karimi` (fresh load):
  section ۰۲ renders «متخصص انتخاب‌شده» prefill card (title, category · city ·
  rating, masked phone); cascader/city fields correctly absent; submit →
  tracking plate «۵۴۶۸۳۱», pro «بازسازی کریمی (نمونه)» named on the success
  surface.
- Flow — palette: Ctrl+K → «ثبت درخواست تماس» entry → hash `#/request`.
- Dark tokens: `.dark` class → `--background: #0c1319`, H1 flips light —
  token-driven dark mode intact on the rebuilt surface.
- Motion: `MotionSection` (framer-motion, `whileInView` + `once`) unchanged;
  no remount churn from the redesign (remount investigation below was a dev
  tooling artifact, not app behavior).

### Commit, push, converge (NODE 4 steps 4–5)

- Local commit `d47a585` — `feat(omega-v3): Wave 5 tranche 1 — request engine
  rebuild (REQUEST stage) + deep-link derived-state fix`
  (1 file changed, 355 insertions(+), 149 deletions(-)).
- Push: GitHub MCP `push_files` → branch head
  `a2db91d0ece3290d7f16f40d66f59570ee6fadb8`.
- Blob-SHA probe: remote `src/components/site/views/static.tsx` =
  `fd45a4540efadc42add703a6d7069082015023ac` == local
  `git hash-object` = `fd45a4540efadc42add703a6d7069082015023ac` →
  **1/1 blob-converged, byte-identical**.

### Findings recorded (honest notes)

1. **Deep-link prefill defect was pre-existing** (mirrored `useState` +
   hydration server snapshot). SPA-navigated deep links worked (Wave 3's
   verification path); full-page loads silently lost prefill. Fixed in this
   tranche; all deep-link modes now verified on fresh loads.
2. **Radix Select can fire `onValueChange` spontaneously** (stack captured:
   `onValueChange → selectAt → onChange("")`) which under the old mirror
   wiped the selection; under derived state it is now harmless
   (`slug || null`). The radix-internal root cause is NOT patched — out of
   scope for this tranche (NODE 7.5 scope discipline); our guard neutralizes
   its effect.
3. **Cosmetic (pre-existing, shared component)**: with a URL-derived
   selection the radix trigger label can show the placeholder
   («همه بخش‌ها») while `CategoryPathSummary` correctly shows «انتخاب شما:
   ابنیه و ساخت‌وساز». Recorded as an observation; not changed this tranche.
4. **Dev-only lead rows**: 2 leads created during flow verification
   (tracking ۶۱۰۷۸۴ / ۵۴۶۸۳۱). Rate limit respected (2 POSTs of the 10/h
   budget). These are runtime form submissions (real rows by design), not
   D-010 demo seeds; dev DB only.

### Environment notes (not code failures)

- **Turbopack stale module endpoint**: during debugging, the browser
  sometimes executed a STALE build of `static.tsx` — the dev server served
  the old module for the chunk request that carries the `?id=` module query,
  while the bare URL served the fresh build (verified by comparing a
  stack-trace probe against `curl` of the same chunk). Diagnosed via an
  in-page `new Error().stack` probe; resolved by restarting the dev server
  (`bun run dev`), after which the fresh build served consistently. All
  final gate runs above are from the restarted server.
- **Dev server died once mid-session** (no error in `dev.log`; process
  gone). Restarted cleanly; no data impact (DB intact, seeds intact).
- **BFCache in browser automation**: `agent-browser open` to a same-origin
  URL can restore the previous SPA state from the back/forward cache (we
  observed the previous session's success screen). Fresh-load testing must
  use a cache-buster query (`?t=…`) — done for the deep-link verifications
  above.
- Temporary `W5PROBE` instrumentation (DOM data-attributes, effect traces,
  stack probe) was fully removed before the final gate runs; `rg W5PROBE src/`
  → 0 matches; the final tsc/eslint/contrast/browser numbers above are from
  the probe-free build.

### Not done (explicit)

- Lighthouse probe on the rebuilt request surface — deferred to the Wave 5
  closeout tranche (same pattern as Wave 3 closeout; the STATE gate list for
  t1 does not include it).
- Production `next build` — standing sandbox constraint (Blocked in STATE).
- No changes to `/api/leads`, `category-cascader.tsx` logic, or any other
  file (1/1 files in scope).
