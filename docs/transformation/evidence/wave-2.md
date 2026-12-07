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
