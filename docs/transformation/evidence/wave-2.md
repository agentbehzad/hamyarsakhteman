# Evidence Ledger — Wave 2 (tranche 1)

Date: 2026-12-07 · Branch: `transform/omega-v2`
Scope: core component families, tranche 1 — **global command palette (Ctrl+K)**
+ header trigger + mobile-sheet entry + mega-menu Escape a11y.

## Gates (actual output)

- `bunx tsc --noEmit` → 0 errors, exit 0 (after 2 caught-and-fixed issues:
  `Swatchbook` → `SwatchBook` lucide name; react-compiler rule "Cannot create
  components during render" → `Row` hoisted to module scope).
- `bun run lint` (`eslint .`) → clean, exit 0.
- `bun run check:contrast` → `44 pass · 0 warn · 0 fail — GATE PASSED`
  (TARAZ tokens untouched; palette consumes tokens only).

## Implementation

- **NEW `src/components/site/command-palette.tsx`**: CommandDialog over the
  hash-router (`navigate()`), groups: ناوبری (9 routes) / اقدامات (request,
  register-pro, cart) / حساب (role-aware panel or ورود) / داخلی
  (#/design-system). Shortcuts: `Ctrl+K`, `Cmd+K`, `Ctrl+/`; plus a
  `hs-cmdk-toggle` window event for trigger buttons. Zero brand hex —
  tokens/classes only.
- **`app-shell.tsx`**: `<CommandPalette />` mounted once inside
  BootstrapProvider (dialog portals; no per-view wiring).
- **`header.tsx`**: desktop ghost trigger (`Search` icon,
  `aria-label="جستجو و ناوبری (Ctrl+K)"`, dispatches the toggle event,
  `hidden sm:inline-flex`); mobile-sheet button «جستجو و ناوبری» (closes the
  sheet, then toggles); mega-menu containers handle `Escape` to close the
  open panel (keyboard/AT parity with hover).

## Browser verification (agent-browser, dev server :3000)

- `Ctrl+K` on `#/` → `[cmdk-root]` present (`PALETTE_OPEN`), a11y tree lists
  options with shortcuts (خانه G H, خدمات ساختمانی G S, …).
- Option click «بازار مصالح G B» → `location.hash === "#/market"` ✓
  (dialog closes, navigation fires).
- Header trigger click → `TRIGGER_OK` (palette reopens); Escape closes.
- Regression caught & fixed: after adding the trigger, `#/` @375 showed
  **overflowX = 35** (header row exceeded viewport; decoration blur circle
  ruled out — clipped by `overflow-hidden` parent). Fix: trigger
  `hidden sm:inline-flex` + mobile-sheet entry → 375 and 1440 both
  **overflowX = 0**, trigger visible ≥sm only.
- Screenshots (local-only PNGs, D-009): `wave2-cmdk-open.png`,
  `wave2-home-375.png`, `wave2-header-1440.png`.

## Incident log

- Push `e29dba2` was malformed: a placeholder second entry created a junk
  `__IGNORE__` file at the repo root. Deleted in `ee10b8b`
  («chore(wave2): drop accidental __IGNORE__ placeholder»). Lesson: one
  real file per push_files entry — no placeholders, ever.
- Shell/header push `c8be914` converged **first-try** (pre-flight habit from
  the Wave 1 RCA held).

## Remote convergence (blob-SHA probes, 2026-12-07)

3/3 Wave 2 t1 files byte-identical local ↔ remote:

| File | Blob SHA |
|---|---|
| `src/components/site/command-palette.tsx` | `7b6a8c1e4851b90a0ee7d51fec80dd7efa44aba2` |
| `src/components/app-shell.tsx` | `cb8705867a7a1914f65338b38a88a95c5eff3e22` |
| `src/components/site/header.tsx` | `7117d2f0e4306a4560b35b0094b62a98b53d8e7d` |

## Explicitly NOT done (truth ledger)

- Production build (`next build`) — sandbox constraint, unchanged.
- Search/suggestions inside the palette (tranche 2), filter builder,
  sorting, location selector, breadcrumbs/tabs patterns — Wave 2 scope,
  not in tranche 1.
- Screenshots: local-only PNG binaries (D-009).

---

# Wave 2 — tranche 2 (2026-12-07)

Scope: palette-integrated live search (products/pros/posts), shared
CitySelect + FilterTabs patterns, blog `?q` deep-link filter, seed
infrastructure (D-010).

## Gates (actual output)

- `bunx tsc --noEmit` → 0 errors, exit 0.
- `bun run lint` → clean, exit 0 (one react-hooks/set-state-in-effect error
  caught and FIXED by deriving `searching` from a loaded-tag mismatch instead
  of synchronous setState in the palette effect).
- `bun run check:contrast` → `44 pass · 0 warn · 0 fail · sync failures: 0`
  `GATE PASSED` (tokens untouched).

## Implementation

- **`command-palette.tsx` v2**: ≥2 chars → debounced (250ms) parallel fetch
  round to `/api/products?pageSize=4&q=`, `/api/pros?q=`, `/api/posts?q=`
  (AbortController; `Promise.allSettled`; loading spinner; empty state with
  the raw query). Groups: محصولات بازار (price + category/city meta),
  متخصصان (★ rating meta), مقالات (category meta), then «همه نتایج» rows
  with counts → `/market?q=`, `/pros?q=`, `/blog?q=`. Deep links:
  `/market/product/:slug`, `/pros/:slug`, `/blog/:slug`. cmdk
  `shouldFilter=false` (server already filtered; client filter would wrongly
  hide bio/category matches) — `CommandDialog` gained a `commandProps`
  passthrough for this. `searching` is DERIVED, stale results never render.
- **NEW `src/hooks/use-debounced-value.ts`** — shared debounce hook.
- **NEW `src/components/site/city-select.tsx`** (CitySelect pattern):
  bootstrap-fed, labeled, RTL-safe; `includeAll=false` = required single
  choice. Adopted in market (filter), pros (filter), request flow
  (`#req-city`, no «همه» option).
- **NEW `src/components/site/filter-tabs.tsx`** (FilterTabs pattern): Radix
  Tabs segmented control; adopted on pros (type: همه/خدمات/مصالح replaces
  the hidden-in-dropdown Select).
- **`blog.tsx`**: `?q` filter + results banner («نتایج جستجو برای «q»» +
  پاک کردن) + query-aware empty state.
- **APIs**: `/api/posts` gained `q` (title/excerpt/category contains);
  D-010 demo exclusion on products/pros/posts/bootstrap.

## Seed infrastructure (D-010)

- `prisma/seed.ts` — 8 cities, **249-node taxonomy** (service 156, material
  93; two-pass create-then-link by slug), 4 settings. Output: `DONE —
  cities=8, categories=249`.
- `prisma/seed-demo.ts` — 4 demo pros (2 material, 2 service), 10 products
  (real taxonomy slugs: seman-tip-2, gach-sefidkari, milgard-a3, …), 4
  posts, 2 projects, 1 review; production run REFUSED. Output: `DONE —
  products=10, pros=4, posts=4, projects=2`.

## Browser verification (agent-browser, dev server :3000)

- Palette live search: «سیمان» → 2 product hits with prices (۱۴۸٬۰۰۰ /
  ۹۲٬۰۰۰ تومان), 1 pro hit (bio match), 1 post hit, 3 see-all rows
  (۲/۱/۱ نتیجه) — network log shows the 3 parallel API calls (200).
- Deep link: click «سیمان تیپ ۲…» → `#/market/product/demo-cement-tip2-50kg`,
  h1 renders the product title.
- `/pros?q=سیمان` → 3 FilterTabs (همه/خدمات/مصالح) + «۱ نتیجه یافت شد».
- `/blog?q=سیمان` → banner + clear button.
- `/request` → CitySelect present (تکاب default).
- Overflow: home/pros/market/request/blog at 375 → `scrollWidth=375=client`;
  pros at 1440 → OK.
- Footer reaches document end exactly (11714/11714 — no gap).
- Mobile (375): sheet → «جستجو و ناوبری» → palette opens; Escape closes.
- Console: no errors/warnings. Screenshots (local-only PNGs, D-009):
  `wave2-t2-*.png`.

## Incident log (t2)

- package.json push carried a typo (`react-label ^1.2.7` instead of
  `^2.1.7`) — caught by the blob-SHA probe, fixed `44152c9`. Lesson held:
  probe every push.
- seed scripts missing from the first infra push (only schema+package made
  it) — caught by directory-SHA probe, added `982a542`.
- wave-2.md itself was missed in the first docs closeout push (2 of 3 docs
  pushed) — same failure class as the seed scripts; added in the follow-up
  commit. Rule reinforced: after every multi-file push, re-check the pushed
  file list against the local commit's changed-file list before declaring
  done.
- Diagnostic note: sandbox terminal output intermittently drops `[h`
  sequences (display-only; e.g. `[hidden]` renders as `idden])`). Blob-SHA
  probes are the source of truth, not terminal echo. A suspected
  `:not(idden])` selector corruption was verified FALSE via
  `git hash-object` stability + hexdump — the file always held the correct
  selector.

## Remote convergence (blob-SHA probes, 2026-12-07)

17/17 Wave 2 t2 files byte-identical local ↔ remote:

| File | Blob SHA |
|---|---|
| `package.json` | `abf5afe6898d45bdb98001dc510c229b585f1a7e` |
| `prisma/schema.prisma` | `f332c1d25b82cd2aa34ded70e253002a575ed1cb` |
| `prisma/seed.ts` | `7f90a9e730b67b53f1edd0c61d569fd000448375` |
| `prisma/seed-demo.ts` | `2d913961935f725701a68847bd9a7035ea159722` |
| `src/hooks/use-debounced-value.ts` | `749253515ba9c0ee4d17f890c06ec2dfb40f29a2` |
| `src/components/ui/command.tsx` | `0c3b1e93aaf55774ea7ce3cd9bf3cde783656c56` |
| `src/components/site/command-palette.tsx` | `0220cbe9375aa116d644008a1ae68617634ae83d` |
| `src/app/api/products/route.ts` | `2b8b97cf6100ed73bf8cdfa0a31ee9ddf9540e16` |
| `src/app/api/pros/route.ts` | `7d560d69a49527945652a3bcec1b0ee31f01c40d` |
| `src/app/api/posts/route.ts` | `5850cbb3e30a4c2bf4e8f43093ad59da40184e26` |
| `src/app/api/bootstrap/route.ts` | `c2040a62222041b51953596e18dcc9f63e007968` |
| `src/components/site/city-select.tsx` | `02dc1a0a5dc353e0b9626a1cfd0c590aff402ee1` |
| `src/components/site/filter-tabs.tsx` | `5d64329a702f115b5e82000915790296f925f50b` |
| `src/components/site/views/pros.tsx` | `c9a8e23941cf69b78f01fb337f138b642b43dc5d` |
| `src/components/site/views/blog.tsx` | `c0e55018a3778abf98ccb1223bf93c44e0569950` |
| `src/components/site/views/market.tsx` | `79d98485cd12144a2766a56a68427db003823afc` |
| `src/components/site/views/static.tsx` | `13d235c403d42aa0493ad261398f622e0613dc55` |

## Explicitly NOT done (truth ledger, t2)

- Production build (`next build`) — sandbox constraint, unchanged.
- Palette `G H`-style sequences (chorded nav shortcuts) — t1 nav rows show
  static hint chips; chord dispatch is a t3 candidate.
- Breadcrumbs on all listing deep pages — shared `Breadcrumbs` exists and is
  used by pros/blog/static; market uses its own category-path nav (Wave 6).
- Screenshots: local-only PNG binaries (D-009).
