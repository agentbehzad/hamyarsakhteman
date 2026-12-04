# گزارش امنیت (SECURITY AUDIT) — همیارساختمان

> فاز ۱ OMEGA · سندباکس: Prisma/SQLite + auth سفارشی · تولید: Supabase (RLS + Auth)

## ۱. احراز هویت (AuthN)

| موضوع | وضعیت فعلی | ارزیابی |
|---|---|---|
| OTP | `api/auth` → کد ۶رقمی، TTL ۱۰ دقیقه، store درون‌حافظه‌ای global | دمو OK |
| افشای کد | **کد OTP در پاسخ API برگردانده می‌شود** (`return NextResponse.json({ ok, code, demo: true })`) | 🔴 C1 — در تولید باید Supabase Auth جایگزین شود |
| Rate limit | روی `request-code` هیچ محدودیتی نیست | 🔴 C1 — بردار سوءاستفاده (SMS-bombing در تولید) |
| نشست | token ۴۸-hex یکتا، ذخیره در DB (`Session`)، TTL ۳۰ روز، حذف در logout | قابل قبول برای دمو |
| محل توکن | `localStorage` (`hs_token`) — در معرض XSS | 🔴 C2 — تولید: کوکی HttpOnly / Supabase session |
| ورودی | email با zod؛ کد با trim/string | OK |

## ۲. مجوزدهی (AuthZ) — سمت سرور

- لایه کمکی `src/lib/server-utils.ts`: `getAuthUser` (Bearer→Session→Profile) · `requireAuth` · `requireAdmin` (خطای FORBIDDEN) · `logAudit`
- `api/admin`: **همه هندلرها** `await requireAdmin(req)` — تأیید شد (۳ نقطه فراخوانی)
- `api/panel`: تفکیک role pro/admin در هندلرها — تأیید شد
- `api/leads`, `api/inquiries`, `api/register-pro`: نوشتن عمومی با zod (۷/۸/۱۰ قانون) — مسیرهای عمومی عمداً باز برای guest lead
- `api/products*`: فقط GET عمومی (نوشتن محصولات از مسیر ادمین) — تأیید شد
- ⚠️ admin/bootstrap/posts/content/pros/products فاقد zod هستند — اکثراً read-only؛ اعتبارسنجی ورودی POSTهای ادمین در فاز ۹ بازبینی می‌شود

## ۳. ماتریس RLS تولید (migrations/001_init.sql)

RLS روی ۱۱ جدول فعال + ۲۹ policy (شامل ۴ storage):

| جدول | select | insert | update/delete |
|---|---|---|---|
| cities / categories | عمومی (is_active) / ادمین همه | — | ادمین (settings_admin_write) |
| profiles | خود + ادمین | — | خود + ادمین |
| pros | عمومی (verified+active) + مالک + ادمین | مالک | مالک/ادمین + **تریگر guard** |
| leads | ادمین/کاربر/مالک pro | authenticated + anon (user_id null) | pro مالک / ادمین |
| reviews | عمومی (is_approved) | فقط کاربر خودش | ادمین |
| projects | عمومی (published+pro فعال) | مالک | مالک/ادمین |
| posts | عمومی (published) | — | ادمین |
| city_category_content | عمومی | — | ادمین |
| audit_logs | فقط ادمین | — | — |

**مکانیزم‌های حفاظتی ممتاز:**
1. **حریم تلفن**: `revoke select on pros from anon` + view `public_pros` با `security_invoker` و ستون `phone_masked` (ترجمه به ارقام فارسی: ۰۹۱۴***۳۲۱۴) — شماره خام هرگز برای anon نمی‌آید
2. **ضد self-verify**: تریگر `guard_pro_admin_fields` روی pros — متخصص نمی‌تواند `verified`/`plan` خودش را ست کند
3. **امتیاز خودکار**: تریگر `recalc_pro_rating` پس از هر تغییر review
4. **Storage**: `verification-docs` خصوصی (فقط آپلود خود + خواندن ادمین) · `portfolio` عمومی-خواندنی
5. FTS index برای pros/posts (جست‌وجوی متنی)

## ۴. یافته‌های امنیتی

| # | شدت | یافته | اقدام |
|---|---|---|---|
| C1 | بحرانی* | OTP demo در پاسخ API + بدون rate limit | فاز ۹: Supabase Auth + rate limit |
| C2 | بحرانی* | توکن در localStorage | فاز ۹: کوکی HttpOnly / Supabase |
| C3 | بالا | `typescript.ignoreBuildErrors: true` | فاز ۴: حذف فلگ |
| H5 | بالا | **مهاجرت تولید جداول `material_products`/`material_inquiries` را نمی‌سازد** (تنها ۲ اشاره در check constraints؛ در حالی که `seed.sql` به آن‌ها وابسته است — اجرای seed روی DB تولید تازه شکست می‌خورد) و RLS برای بازار مصالح وجود ندارد | فاز ۹ (یا زودتر): مهاجرت 002 + RLS کامل بازار |
| M5 | متوسط | کد OTP ثابت ۶رقمی Math.random (crypto.randomInt پیشنهاد می‌شود در تولید) | فاز ۹ |

\* بحرانی برای انتشار عملیاتی؛ در دموی سندباکس قابل قبول.

## ۵. جمع‌بندی

هسته امنیتی سمت سرور (requireAdmin + AuditLog + RLS + حریم تلفن + ضد self-verify) **بالاتر از میانگین MVPهاست** و باید دست‌نخورده بماند. شکاف اصلی در «پل سندباکس↔تولید» است: مهاجرت جداول بازار + جایگزینی auth دمو + rate limit — همه در فاز ۹ با معیار پذیرش صریح.
