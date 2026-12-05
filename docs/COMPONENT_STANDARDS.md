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
