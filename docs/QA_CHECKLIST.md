# چک‌لیست QA (QA_CHECKLIST)

> چک‌لیست رگرسیون اجباری — هر آیتم فقط با شواهد واقعی تیک می‌خورد.

## وضعیت پایه (پس از فاز ۱ — SHA b72f449)

| # | آیتم | وضعیت | شواهد |
|---|---|---|---|
| 1 | بارگذاری صفحه اصلی | ✅ | curl `/` = 200؛ dev.log رندر 42–120ms |
| 2 | ناوبری | ✅ | app-shell Router + هدر/فوتر فعال |
| 3 | احراز هویت (OTP) | ✅* | api/auth `request-code`/`verify` + Session 30d (*دمو: کد در پاسخ — C1) |
| 4 | داشبورد کارفرما | ✅ | dashboard-user + api/panel — فاز ۷: بازبینی بصری + E2E (نمای کلی، ثبت نظر با شاهد DB، موبایل ۳۷۵) |
| 5 | داشبورد متخصص | ✅ | dashboard-pro: leads/commissions — فاز ۷: بازبینی بصری + E2E (تغییر وضعیت لید، یادداشت پاسخ، QuickActions) |
| 6 | ثبت‌نام متخصص | ✅ | api/register-pro با zod کامل (۱۰ قانون) |
| 7 | جریان تأیید | ✅ | admin pros verify + ActionQueue + hs-admin-mutate |
| 8 | جست‌وجو | ✅* | فیلتر شهر/دسته در pros/market (*تعامل در فاز ۶ سنجیده می‌شود) |
| 9 | فیلترها | ✅* | `?city=` + cascader |
| 10 | ساخت lead | ✅ | POST api/leads (zod، کد ۶رقمی یکتا، commission از درخت) |
| 11 | تحویل lead | ✅ | panel pro-view + وضعیت‌ها |
| 12 | تأیید ادمین | ✅ | api/admin با requireAdmin + logAudit |
| 13 | مرزهای دسترسی | ✅ | requireAuth/requireAdmin سراسری؛ RLS مهاجرت تولید |
| 14 | مسیرهای بلاگ | ✅ | `/blog`, `/blog/[slug]`, `/blog/category/[x]` |
| 15 | sitemap | ✅ | `/sitemap.xml` = 200؛ شامل تاکسونومی×شهر |
| 16 | metadata معتبر | ⚠️ | معتبر ولی سراسری — per-route در فاز ۶ |
| 17 | موبایل RTL | ✅ | فاز ۷: پنل‌ها در 375px بدون overflow · فاز ۸: مهاجرت logical properties + Sheet موبایل از start و بستن در end |
| 18 | صفر خطای کنسول بحرانی | ✅ | فاز ۷: سه پنل در Agent Browser — صفر خطا و صفر هشدار |
| 19 | build تولید | ➖ | ممنوع در سندباکس؛ جایگزین: tsc صفر + eslint صفر (تأیید شد) |
| 20 | کنتراست non-text (WCAG 1.4.11) | ✅ | فاز ۸: گیت ۴۴ pass · ۰ warn — border/input/mat-border هر دو تم ≥3.0؛ رنگ محاسبه‌شدهٔ مرورگر = توکن جدید |
| 21 | prefers-reduced-motion | ✅ | فاز ۸: kill-switch سراسری CSS + `useReducedMotion` در MotionSection/StatCounter؛ MotionSection روی reveal 12px/400ms |

## روال هر تسک (Part 8 مأموریت)

1. `bunx tsc --noEmit` → صفر
2. `bun run lint` → صفر
3. مسیرهای تغییر‌یافته → curl 200
4. Agent Browser: دسکتاپ 1280 + موبایل 375؛ کنسول صفر خطا؛ بدون overflow افقی
5. رگرسیون ثابت: آیتم‌های ۱،۲،۱۴،۱۵ در هر بار
6. `git diff` بازبینی + commit با پیام معنادار + گزارش SHA

## بازار مصالح (مکمل مأموریت قبلی)

- [ ] افزودن به سبد → تغییر qty → محدودیت stock/minOrder
- [ ] ثبت استعلام per-seller → کد `M######` → ظاهر در ادمین/Action Queue
- [ ] هویت بصری بازار (`--mat-*` + `.identity-materials`) در حالت روشن و تیره
