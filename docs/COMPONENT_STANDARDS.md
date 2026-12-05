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
| RTL | در فاز ۵ دست‌نخورده — مهاجرت physical→logical properties (`right-*`→`end-*`) محدودهٔ اعلام‌شدهٔ فاز ۸ است |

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
