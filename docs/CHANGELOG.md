# CHANGELOG

فرمت: Keep a Changelog · نسخه‌گذاری بر اساس فازهای مأموریت OMEGA

## [Phase 8 — Motion / RTL / A11y] — 2026-12-06

### Changed
- مهاجرت physical→logical properties در ۲۳ فایل (۱۸ primitive + ۵ فایل اپ): `text-left/right→text-start/end`، `ml/mr→ms/me`، `pl/pr→ps/pe`، `left-/right-→start-/end-`، `border-l/r→border-s/e`، `rounded-l/r→rounded-s/e` (سجل کامل: COMPONENT_STANDARDS §۸) — در RTL موقعیت رندر حفظ و معناشناسی درست شد
- توکن‌های non-text به AA رسیدند (WCAG 1.4.11 ≥3.0): روشن border `#7c929d` · input `#708b96` · mat-border `#a5713c`؛ تاریک border `#5e7079` · input `#62737c` · mat-border `#a3764f` (+ mirror sidebar-border) — `tokens.ts` و `globals.css` همگام با گیت sync
- موشن: `MotionSection` روی مشخصات اعلام‌شده reveal **12px/400ms** (ease برند)؛ زنجیرهٔ reduced-motion (useReducedMotion + kill-switch CSS فاز ۳) حفظ شد

### Fixed
- تریگرهای بزرگ‌نمایی نمونه‌کار (`div onClick` بدون کیبورد) → `<button>` با `aria-label` فارسی و `block w-full` + `DialogDescription` sr-only — هشدار Radix بسته شد؛ شاهد مرورگر: Tab/Enter/Escape
- ۸ هشدار non-text backlog فاز ۳ بسته شد: گیت از «۳۶ pass · ۸ warn» به «۴۴ pass · ۰ warn · ۰ fail»

### Verification
- lint صفر · tsc صفر · گیت کنتراست ۴۴/۰/۰/sync۰ · E2E مرورگر ۱۲۸۰+۳۷۵ (Dialog کیبورد، Sheet موبایل از start، `getComputedStyle` توکن جدید `rgb(124,146,157)`) · footer در overflow طبیعی

### Known limitations
- استثناهای فیزیکی ثبت‌شدهٔ §۸: ماشین‌ری side محور Radix/vaul/sidebar، مرکزسازی‌های متقارن `left-1/2`، آیکن‌های جهت‌دار `ArrowLeft`، زمینه‌های LTR عمدی (`dir="ltr"` + `.ltr-digits`)
- نویز hydration فقط-Radix: `aria-controls="radix-*"` بین SSR/client متفاوت تولید می‌شود (ID خودکار Radix روی React 19) — بی‌اثر بر عملکرد؛ پیش از فاز ۸ موجود بود

## [Phase 7 — Dashboards & Admin (Workspace + Control Room)] — 2026-12-05

### Changed
- `dashboard-kit.tsx`: KpiCard → ui/card (الگوی حفظ-تصویر `gap-0 py-4 px-4`؛ مصرف در هر سه پنل) + کامپوننت جدید `QuickActions` با ui/button asChild — جایگزین سه کپی دستی tile در user/pro/admin
- فیلترهای قرصی ادمین (لیدها/مرکز تسویه)، دکمه‌های گردش وضعیت و «یادداشت پاسخ» پنل متخصص، ستاره‌های امتیازدهی ReviewDialog، دکمهٔ متنی یادداشت متخصصان ادمین → ui/button با overrideهای حفظ-تصویر؛ focus-visible ring قراردادی برای همگان
- `construction-dashboard.tsx`: حذف `EmptyProBlock` (کپی دستی kit `EmptyBlock` — نقض قرارداد بدون-پیاده‌سازی-موازی)
- تکمیل a11y: focus ring روی تب‌های پنل‌ها و نوار کناری ادمین + `DialogDescription` sr-only فارسی در ReviewDialog

### Verification
- lint صفر · tsc صفر · E2E سه پنل در Agent Browser (دسکتاپ ۱۲۸۰ + موبایل ۳۷۵) · صفر خطای کنسول · ثبت نظر و تغییر وضعیت لید با شاهد DB · footer در overflow طبیعی

### Known limitations
- استثناهای ثبت‌شدهٔ فاز ۷ در COMPONENT_STANDARDS §۷: تب‌های href-محور (Radix Tabs ناسازگار با hash-router)، نوارهای قیف تبدیل (کف ۱٪ + رنگ مرحله‌ای)، پنل‌های `<section>` داده، chipهای وضعیت inline

## [Phase 3 — Design Tokens] — 2026-12-04

### Added
- `src/design/tokens.ts` — منبع حقیقت واحد توکن‌ها (پالت کامل light/dark، برند، چارت، تایپوگرافی، motion، elevation) به الگوی کاشی
- `scripts/check-contrast.ts` + `bun run check:contrast` — گیت دوگانه: همگام‌سازی tokens↔globals.css + کنتراست WCAG AA (۴۵ جفت متنی/غیرمتنی؛ متنی سخت‌گیرانه، غیرمتنی هشدار)
- `scripts/export-tokens.ts` + `bun run tokens:export` — خروجی DTCG (استاندارد W3C) → `docs/design-tokens.dtcg.json` برای handoff فیگما
- `public/fonts/Vazirmatn-Variable.ttf` — فونت متغیر OFL (وزن ۱۰۰–۹۰۰، ۲۴۱KB)

### Fixed
- **H4 بسته شد:** سه فایل استاتیک woff2 (وزن‌های 400/500/700) با یک فایل متغیر جایگزین شد؛ `document.fonts.check('900 16px Vazirmatn') = true` در مرورگر تأیید شد
- چهار اصلاح AA گیت‌محور: روشنِ success `#16a34a→#15803d` (۵.۰۲)، روشنِ warning `#d97706→#b45309` (۵.۰۲)، تاریکِ destructive `#ef4444→#dc2626` (۴.۸۳)، تاریکِ primary/ring/sidebar `#3f8ba3→#4d9ab3` (متن روی کارت تاریک ۴.۱۱→۴.۹۸)

### Changed
- `globals.css`: حذف hex هاردکد درون CSS (اسکرول‌بار، article-content، الگوی نقطه‌ها) با `var()`/`color-mix` — value-neutral؛ اضافه‌شدن `--ease-brand` و توکن‌های اسکرول‌بار؛ `.card-lift` از توکن motion تغذیه می‌شود
- `tsconfig.json`: مسیر `scripts` از tsc مستثنا شد (اسکریپت‌های bun-specific)

### Verification
- گیت: ۳۶ pass · ۸ warn (non-text — backlog فاز ۸) · ۰ fail · sync صفر
- `bunx tsc --noEmit` صفر · `eslint` صفر · صفحه ۲۰۰ · کنسول صفر خطا · بدون سرریز افقی در 1280 و 375

### Known limitations
- ۸ هشدار non-text (کنتراست border/input ~1.2–1.45) ثبت شد؛ بهبود در فاز ۸
- hex هاردکد در ۸ فایل کامپوننت (M2) طبق نقشه در فاز ۴ به import توکن مهاجرت می‌کند

## [Phase 2 — Design System Research] — 2026-12-04

### Added
- `docs/PHASE2_DESIGN_RESEARCH.md` — راستی‌آزمایی ۱۵ مسیر GitHub (وجود/مالک/مجوز با شاهد SHA، فعالیت)، امتیازدهی ۵بعدی و تصمیم‌های پذیرش/رد

### Decisions
- **پذیرش:** Kashi / `Sepantapouya/Kashi` — MIT، 23/25 — مرجع الگو + وندورینگ گزینشی از رجیستری رسمی shadcn (`@kashi`)
- **حفظ شالوده:** shadcn/ui (21/25) و Radix Primitives (20/25)
- **فقط مرجع (بدون وابستگی):** React Aria (19)، DTCG (18)، jalaali-js (17)، style-dictionary (16)، open-props (16)
- **رد کد (بدون LICENSE):** `origin-space/ui-experiments`، `AysanZ/Nili-Design-System`، `MiladJoodi/FarsiUI-Examples` → فقط الهام بصری/مفهومی
- **رد:** `ali-master/persian-tools` (404 منسوخ)، `moment-jalaali` (moment legacy)

### Notes
- کشف H4-fix بالقوه: فونت متغیر کاشی (OFL 1.1، وزن ۱۰۰–۹۰۰) — تصمیم نهایی در فاز ۳ با مقایسهٔ بصری
- قانون صفر-کپی برای مخازن بدون LICENSE ثبت شد؛ THIRD_PARTY_NOTICES.md با اولین وندورینگ ساخته می‌شود
- ساخت مخزن راه‌دور با GitHub MCP همچنان رد می‌شود (دامنهٔ مجوز، نه شبکه) → ساخت دستی در GitHub Web لازم است

## [Phase 1 — Audit] — 2026-12-04

### Added
- `docs/PRODUCT_AUDIT.md` — فهرست ویژگی‌ها route-by-route، سفر ۴ پرسونا، backlog اولویت‌بندی‌شده (C1..L3)
- `docs/ARCHITECTURE.md` — معماری واقعی SPA+hash-router+proxy، مدل داده ۱۴ مدل، تفاوت سندباکس↔تولید
- `docs/SECURITY_AUDIT.md` — AuthN/AuthZ، ماتریس RLS ۱۱ جدول × ۲۹ خط‌مشی، حریم تلفن (public_pros)، یافته‌ها
- `docs/SEO_AUDIT.md` — پوشش sitemap/JSON-LD/robots + شکاف‌های per-route metadata و Product schema
- `docs/IMPLEMENTATION_ROADMAP.md` — نقشه ۱۰ فاز با معیار پذیرش
- `docs/QA_CHECKLIST.md` — رگرسیون اجباری با وضعیت پایه و شواهد

### Changed
- بهداشت مخزن: `db/custom.db` و `tool-results/` از git خارج و به `.gitignore` افزوده شدند (commit `b72f449`)
- Baseline بازار مصالح (market/cart/products/inquiries از اسپرینت قبلی) رسماً commit شد

### Security
- ممیزی RLS انجام شد؛ یافته H5: جداول `material_products`/`material_inquiries` در مهاجرت تولید ساخته نمی‌شوند اما `seed.sql` به آن‌ها وابسته است → مهاجرت 002 در فاز ۹

### Known limitations
- ساخت مخزن راه‌دور با GitHub MCP مجاز نیست (سcope مجوز) → ساخت دستی در GitHub Web لازم است
- `bun run build` در سندباکس ممنوع؛ جایگزین tsc/lint صفر
