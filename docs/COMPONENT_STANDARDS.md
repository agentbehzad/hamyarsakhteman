# استاندارد کامپوننت‌ها (COMPONENT STANDARDS)

> فاز ۵ مأموریت OMEGA · تاریخ سیستم: 2026-12-05 · baseline پس از فاز ۴: `cf57821`

این سند «قرارداد» لایهٔ primitives (`src/components/ui`) و رابطهٔ آن با لایهٔ اپلیکیشن (`src/components/site`) را تعریف می‌کند. هدف: یکنواختی، دسترس‌پذیری و جلوگیری از پیاده‌سازی موازی.

## ۱. قرارداد لایهٔ primitives

| قاعده | شرح |
|---|---|
| منبع الگو | shadcn/ui سبک New York + Radix — هیچ رفتار Radix بازنویسی یا حذف نمی‌شود |
| سیستم فوکوس | همهٔ ورودی‌های متنی/انتخابی: `focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]` + الگوی `aria-invalid:ring-destructive/20` |
| استثناهای مجاز | الگوی خودِ shadcn برای کنترل‌های خاص: Slider (hover/focus ring-4 روی thumb)، InputOTP (فقط `data-[active=true]` — چون input واقعی نامرئی است) |
| رنگ‌ها | فقط توکن‌های سمنتیک (`bg-primary`, `text-muted-foreground`, …)؛ hex هاردکد ممنوع (استثنای واحد: selectorهای داخلی recharts در chart.tsx) |
| data-slot | همهٔ اجزای primitive باید `data-slot` داشته باشند (سازگار با devtools و تست) |
| RTL | logical properties الزامی است (`start/end`، `ms/me`، `ps/pe`، `border-s/e`، `rounded-s/e`، `text-start/end`) — مهاجرت در فاز ۸ انجام شد (سجل §۸)؛ استثناهای فیزیکی ثبت‌شده در §۸ باقی‌اند |

## ۲. برچسب‌های صفحه‌خوان — فارسی

برچسب‌های فقط-صفحه‌خوان (sr-only و aria-label) باید فارسی باشند (زبان سند `fa`):

| کامپوننت | برچسب |
|---|---|
| dialog / sheet | «بستن» |
| pagination | «صفحه‌های بیشتر» · «رفتن به صفحهٔ قبل/بعد» · «قبلی/بعدی» |
| breadcrumb | «بیشتر» |
| carousel | «اسلاید قبلی» / «اسلاید بعدی» (`aria-roledescription` طبق الگوی WAI-ARIA انگلیسی می‌ماند) |
| sidebar | «باز و بسته کردن نوار کناری» · عنوان sr-only «نوار کناری» |
| command | «پنل فرمان» / «جست‌وجوی فرمان برای اجرا…» |

## ۳. ممنوعیت پیاده‌سازی موازی در لایهٔ اپلیکیشن

اگر ui/ یک primitive دارد، لایهٔ اپ اجازهٔ ساخت نسخهٔ دستی ندارد:

- مودال → `Dialog/DialogContent` (نه `fixed inset-0` دستی). باگ a11y نسخهٔ دستی: بدون Escape، بدون focus-trap، بدون scroll-lock.
- **مهاجرت‌شده در فاز ۵:** zoom-dialog نمونه‌کار (`views/projects.tsx`) → استاندارد Dialog + `overlayClassName="bg-black/80"` (prop افزایشی جدید؛ پیش‌فرض بدون تغییر برای مصرف‌کنندگان قبلی) + `DialogTitle` sr-only.
- هر primitive جدید لازم → اول به ui/ اضافه شود (با الگوی همین سند)، بعد در اپ مصرف شود.

## ۴. فهرست مصرف واقعی (فاز ۵)

| وضعیت | کامپوننت‌ها |
|---|---|
| مصرف فعال | button، input، select، textarea، table، dialog، sheet، alert-dialog، switch، label، progress، skeleton، separator، tooltip، accordion، dropdown-menu، sonner |
| کتابخانه‌ای (بدون مصرف فعلی) | card، tabs، checkbox، radio-group، slider، input-otp، avatar، badge، breadcrumb، pagination، popover، alert، command، carousel، sidebar، بقیه |

کامپوننت‌های «کتابخانه‌ای» حذف نمی‌شوند (هزینهٔ نگهداری نزدیک صفر، آمادهٔ مصرف فاز ۶/۷)، اما هر تغییر در آن‌ها هم باید همین قرارداد را رعایت کند.

## ۵. گیت‌های پذیرش فاز ۵

- [x] `bun run lint` صفر · `bunx tsc --noEmit` صفر
- [x] هیچ رفتار Radix تغییر نکرده (فقط prop افزایشی `overlayClassName`)
- [x] sr-only همه فارسی شد (۹ رشته در ۷ فایل)
- [x] مودال دستی واحد → Dialog استاندارد (Escape + focus-trap + scroll-lock به دست آمد)
- [x] راستی‌آزمایی مرورگر (گزارش فاز)

## ۶. سجل مهاجرت فاز ۶ — صفحات عمومی

هدف: حذف پیاده‌سازی‌های موازی در صفحات عمومی با «مهاجرت حفظ-تصویر» (هر کلاس سفارشی با className عبور داده می‌شود؛ صفر تغییر رفتار).

### مصرف‌گیری‌شده در فاز ۶

| primitive | جای مهاجرت | یادداشت |
|---|---|---|
| `ui/breadcrumb` | `shared.tsx` Breadcrumbs | ساختار nav/ol/li از primitive؛ جداکنندهٔ RTL با `ChevronLeft` فرزند؛ `aria-label="مسیر صفحه"` فارسی حفظ شد؛ `BreadcrumbPage` قرارداد role=link را آورد |
| `ui/skeleton` | `shared.tsx` CardSkeletonGrid | حفظ `bg-muted` با override — تصویر بایت‌به‌بایت یکسان |
| `ui/badge` | `shared.tsx` VerifiedBadge | `rounded-full` + رنگ‌های emerald با override؛ آیکن با `[&>svg]:size-3.5` |
| `ui/card` | `cards.tsx` StatCard | override `gap-0 py-0` برای خنثی‌کردن پیش‌فرض‌های Card |
| `ui/table` | `views/static.tsx` PricingView | `text-start`/`whitespace-normal` برای RTL و wrap؛ `divide-y` حذف شد (معادل رفتاری: border-b هر ردیف + حذف آخرین) |
| `ui/button` | دکمهٔ hero خانه، CTAهای services/pro-profile/static/header | الگوی override: `h-auto` + `has-[>svg]:px-*` + آیکن با کلاس `size-*` (قرارداد پایهٔ Button) |

### قواعد Button asChild

- فرزند خام `<a>` → همهٔ props و `data-slot="button"` منتقل می‌شود.
- فرزند کامپوننتی (`<Link>`) → className ادغام می‌شود ولی `data-slot` حذف می‌شود (محدودیت Radix Slot با فرزند کامپوننتی) — صرفاً نشانهٔ devtools، بی‌اثر بر رفتار/دسترس‌پذیری.

### استثناهای ثبت‌شدهٔ فاز ۶ (عمداً مهاجرت‌نشده)

1. کارت‌های `<article>` سمنتیک (ProCard/CategoryCard/PostCard/ProjectCard + بخش‌های sector) — `Card` یک div سبک است؛ تبدیل، معناشناسی article را تنزل می‌دهد. Card کتابخانه‌ای باقی می‌ماند.
2. pagination حالت‌مند `views/pros.tsx` — ui/pagination لنگر-محور است؛ نسخهٔ فعلی Button + aria فارسی دارد.
3. chipهای تزئینی inline (trust chips، hero chips، LEVEL_CHIP در view) — ترکیب استایل‌اند نه کامپوننت موازی.
4. بخش‌های یک‌باره (ارزش‌های درباره‌ما، سه‌گام تعرفه، کارت‌های تماس، 404) — layout اختصاصی، نه primitive.
5. تریگر mega menu با ساختار وضعیت‌دار اختصاصی — فقط خودِ Button جایگزین شد؛ پنل دست‌نخورده (الگوی ثبت‌شدهٔ فازهای پیشین).

### گیت‌های پذیرش فاز ۶

- [x] `bun run lint` صفر · `bunx tsc --noEmit` صفر
- [x] E2E مرورگر: /، /services (+درخت)، /pros، /pros/{slug}، /projects (+Dialog رگرسیون Escape/overlay)، /request، /pricing، 404 — همه سبز
- [x] mega menu: hover باز می‌کند، click وضعیت را toggle می‌کند (با Button جدید)
- [x] موبایل: Sheet باز، toggle زیرمجموعه، CTA ورود (asChild + Link) ناوبری درست
- [x] صفر خطای کنسول · بدون اسکرول افقی · footer در overflow طبیعی پایین می‌رود

## ۷. سجل مهاجرت فاز ۷ — داشبورد و ادمین (Workspace + Control Room)

هدف: حذف پیاده‌سازی‌های موازی در سه پنل (کارفرما / متخصص / مدیریت) با «مهاجرت حفظ-تصویر»؛ منطق کسب‌وکار و authz دست‌نخورده (همان endpointها، همان payloadها، همان dispatchهای `hs-admin-mutate`).

### مصرف‌گیری‌شده در فاز ۷

| primitive | جای مهاجرت | یادداشت |
|---|---|---|
| `ui/card` | kit `KpiCard` | الگوی فاز ۶: `gap-0 rounded-2xl py-4` + CardContent `px-4` — همهٔ KPIهای سه پنل |
| `ui/button` asChild | kit `QuickActions` (جدید) | سه کپی دستی tile یکسان در user/pro/admin → یک پیاده‌سازی واحد در dashboard-kit؛ آیکن با `size-*` |
| `ui/button` | فیلترهای قرصی «لیدها» و «مرکز تسویه کمیسیون» | active=`default` / inactive=`outline` + overrideهای حفظ-تصویر (`rounded-full h-auto shadow-none`)؛ قبلاً بدون focus-ring بودند |
| `ui/button` | دکمه‌های گردش وضعیت لید + «یادداشت پاسخ» در پنل متخصص | همان الگوی variant/override |
| `ui/button` ghost | ستاره‌های امتیازدهی (ReviewDialog) | آیکن با `size-8` طبق قرارداد `[&_svg]`؛ hover زمینه خنثی شد (رفتار قبلی: بدون hover-bg) |
| `ui/button` link | دکمهٔ متنی «ویرایش/افزودن یادداشت» جدول متخصصان ادمین | `underline-offset-0` برای حفظ ظاهر قبلی |

### تکمیل‌های a11y (بدون تغییر ساختار)

- focus-visible ring قراردادی روی تب‌های پنل (user/pro) و لینک‌های نوار کناری ادمین — ساختار Link حفظ شد (بند استثناها)
- `DialogDescription` sr-only فارسی برای ReviewDialog (رفع هشدار Radix)

### حذف پیاده‌سازی موازی

- `EmptyProBlock` در `construction-dashboard.tsx` — کپی دقیق kit `EmptyBlock`؛ حذف و جایگزینی با import

### استثناهای ثبت‌شدهٔ فاز ۷ (عمداً مهاجرت‌نشده)

1. تب‌های پنل (user/pro) و نوار کناری ادمین — ناوبری href-محور با hash-router؛ Radix Tabs مدل value-محور دارد و تبدیل، مسیریابی SPA را می‌شکند. focus ring اضافه شد، ساختار ماند.
2. نوارهای «قیف تبدیل لید» — رنگ اختصاصی هر مرحله + حداقل-پهنای ۱٪ برای مرحلهٔ خالی؛ `ui/progress` مبتنی بر transform است و کف ۱٪ را بدون aria-valuenow نادرست نمی‌دهد. الگوی aria صادق قبلی حفظ شد.
3. پنل‌های دادهٔ `<section>` (ChartCard، جدول‌ها، feed فعالیت، TopProsBoard، ActionQueue) — معناشناسی section/ol/ul حفظ می‌شود؛ Card یک div است و تبدیل، تنزل معنایی می‌دهد (همان منطق استثنای ۱ فاز ۶).
4. chipهای وضعیت inline (STATUS_COLORS/MI_STATUS_COLORS، منتشرشده/پیش‌نویس، خرید تأییدشده) — استثنای ۳ فاز ۶.

### گیت‌های پذیرش فاز ۷

- [x] `bun run lint` صفر · `bunx tsc --noEmit` صفر
- [x] E2E مرورگر: /admin (داشبورد، لیدها + جزئیات/Escape، کمیسیون‌ها + Switch/AlertDialog، متخصصان) · /dashboard کارفرما (نمای کلی، ثبت نظر: ستاره ۴ + متن + ثبت با شاهد DB) · /dashboard/pro (نمای کلی، تغییر وضعیت لید، یادداشت پاسخ) — همه سبز
- [x] موبایل ۳۷۵: بدون سرریز افقی؛ KPIها دو ستونه
- [x] صفر خطای کنسول · footer در overflow طبیعی پایین می‌رود (gap=0)
- [x] منطق کسب‌وکار و authz دست‌نخورده: endpointها/payloadها/audit log همان قبلی

## ۸. سجل مهاجرت فاز ۸ — موشن/RTL/a11y

هدف: مهاجرت physical→logical properties برای درستی RTL، هم‌ترازی موشن با مشخصات اعلام‌شده و بستن backlog کنتراست non-text (WCAG 1.4.11 ≥3.0).

### مهاجرت RTL (حفظ موقعیت در RTL: start≡راست، end≡چپ)

| دسته | تبدیل | محدوده |
|---|---|---|
| متن | `text-left/right` → `text-start/end` | dialog، alert-dialog، drawer، table، accordion، sidebar، services |
| فاصله | `ml-/mr-` → `ms-/me-` · `pl-/pr-` → `ps-/pe-` | dropdown/context/menubar (`ps-8` تورفتگی نشانگر، `pe-2` میان‌بر، `me-auto` شورتکات/شِورون)، select (`ps-8 pe-2`)، sidebar (`pe-8`، `ms-0/2` inset)، navigation-menu (`ms-1`) |
| جایگاه معنایی | `left-/right-` → `start-/end-` | دکمهٔ بستن dialog/sheet (`end-4`)، نشانگر آیتم منوها (`start-2`)، action/badge سایدبار (`end-1/3`)، group-action (`end-3`)، chipهای قبل/بعد کارت‌ها و پروژه‌ها، روبان «ویژه» (`start-3`)، viewport محتوای ناوبری (`start-0`) |
| حاشیه/گوشه | `border-l/r` → `border-s/e` · `rounded-l/r` → `rounded-s/e` | scroll-area، input-otp (`border-e` + caps)، toggle-group (`first:rounded-s-md`، `first:border-s`)، sidebar menu-sub (`border-s`)، calendar (بازه‌ها و `[&:first-child]`)، carousel (`ps-4`) |

### تکمیل‌های a11y

- تریگرهای بزرگ‌نمایی نمونه‌کار (`div onClick` بدون کیبورد) → `<button type="button">` با `aria-label` فارسی و `block w-full` (وگرنه button با aspect-ratio فرومی‌ریزد) — شاهد مرورگر: فوکوس+Enter باز کردن Dialog، Escape بستن
- `DialogDescription` sr-only فارسی برای zoom-dialog نمونه‌کار (رفع هشدار Radix «Missing Description»)
- کنتراست non-text AA بسته شد: روشن `border #7c929d` · `input #708b96` · `mat-border #a5713c`؛ تاریک `border #5e7079` · `input #62737c` · `mat-border #a3764f`؛ `sidebar-border` هر دو تم mirror border — گیت: ۴۴ pass · ۰ warn · ۰ fail · sync صفر

### موشن

- `MotionSection` روی مشخصات اعلام‌شده: reveal **12px/400ms** با ease برند `[0.22,1,0.36,1]`
- پوشش reduced-motion: `useReducedMotion` در MotionSection (رندر ثابت) و StatCounter (مدت صفر) + kill-switch سراسری `prefers-reduced-motion` در globals.css (فاز ۳، همهٔ انیمیشن/ترنزیشن‌های CSS)

### استثناهای ثبت‌شدهٔ فاز ۸ (عمداً فیزیکی می‌مانند)

1. ماشین‌ری side محور Radix/vaul: انیمیشن‌های `slide-in-from-left/right` و nudgeهای `data-[side=…]`، جهت‌های فیزیکی drawer (`data-[vaul-drawer-direction=*]` با `right-0/left-0` و `border-l/r`)
2. ماشین‌ری `side` prop سایدبار: `left-0/right-0` کانتینر + offcanvas، `border-r/l` وابسته به side، ریل (`-right-4`/`left-0`) — چون خودِ side فیزیکی است
3. الگوهای مرکز‌سازی متقارن: `left-1/2 -translate-x-1/2` (نقطهٔ رادیو، دستگیرهٔ resizable، دکمه‌های carousel، `after:left-1/2` ریل)
4. آیکن‌های جهت‌دار فیزیکی: `ArrowLeft` به‌مثابه «جلو» در RTL + transformهای hover، `translate-x-px` منوی سایدبار
5. زمینه‌های LTR عمدی: ورودی‌های `dir="ltr"` با `text-left` (تلفن/ایمیل/URL/عدد) + helper `.ltr-digits`؛ شرط `f.ltr` ادمین؛ `aria-roledescription` انگلیسی طبق WAI-ARIA
6. Calendar: نگاشت Chevron `orientation` left/right به API خود react-day-picker (کتابخانه‌ای، بدون مصرف فعلی)

### گیت‌های پذیرش فاز ۸

- [x] `bun run lint` صفر · `bunx tsc --noEmit` صفر · گیت کنتراست ۴۴ pass · ۰ warn · ۰ fail · sync صفر
- [x] E2E مرورگر ۱۲۸۰: خانه/کارت‌ها سالم؛ رنگ border محاسبه‌شده = توکن جدید (`rgb(124,146,157)`)؛ جزئیات نمونه‌کار: کیبورد کامل (Tab/Enter/Escape) + بدون هشدار Radix
- [x] موبایل ۳۷۵: منوی Sheet از سمت start باز و بستن در end؛ بدون overflow افقی؛ footer در overflow طبیعی
