# ممیزی محصول (PRODUCT AUDIT) — همیارساختمان

> فاز ۱ مأموریت OMEGA · روش: بازرسی مستقیم سورس + پرس‌وجوی واقعی DB + dev.log · تاریخ سیستم: 2026-12-04 · SHA baseline: b72f449

## ۱. فهرست ویژگی‌ها (route-by-route)

| مسیر | کاربر | عملکرد موجود | داده | هدف تبدیل | مشکل طراحی/ریسک |
|---|---|---|---|---|---|
| `/` | همه | Hero، trust bar (از bootstrap)، دسته‌ها، متخصصان منتخب، بلاگ/پروژه‌های اخیر، CTA متخصص | bootstrap API | درخواست تماس | بدون per-route title؛ شواهد کم (۳ پروژه) |
| `/services/**` | کارفرما | درخت ۵سطحی + لندینگ دسته×شهر (`?city=`) + اینترو/FAQ یکتا | Category, CityCategoryContent, Pros | lead | canonical per view ندارد |
| `/materials/**` | کارفرما | همان درخت برای شاخه مصالح | Category(type=material) | lead | همان بالا |
| `/market` | کاربردهنده | فهرست/فیلتر ۲۴ محصول (شهر/دسته/جست‌وجو) | MaterialProduct | استعلام | sitemap ندارد؛ Product schema ندارد |
| `/market/product/[slug]` | کاربردهنده | صفحه محصول + افزودن به سبد | MaterialProduct, Pro | استعلام | بدون schema، بدون رکورد در sitemap |
| `/cart` | کاربردهنده | سبد zustand-persist، گروه‌بندی per-seller، ثبت استعلام | MaterialInquiry | استعلام | h1×۳ در فایل (۳ view)؛ نیاز بازبینی مودال |
| `/pros` | کارفرما | فهرست متخصصان تأییدشده + breadcrumb JSON-LD | Pro | lead | — |
| `/pros/[slug]` | کارفرما | پروفایل: امتیاز، نظرات تأییدشده، نمونه‌کار، درخواست تماس | Pro, Review, Project, Lead | lead | تلفن ماسک‌شده در تولید از public_pros |
| `/projects/[id]` | همه | جزئیات پروژه قبل/بعد | Project | اعتماد | شواهد واقعی بسیار کم (۳) |
| `/blog/**` | همه | فهرست/مقاله/دسته + JSON-LD | Post | ترافیک | ۵ مقاله؛ بدون صفحه نویسنده |
| `/calculators` | همه | ۴ ماشین‌حساب ساختمانی | calc.ts (محلی) | تعامل | — |
| `/estimator` | کارفرما | برآورد هزینه + FAQ JSON-LD | calc.ts | lead | — |
| `/request` | کارفرما | فرم درخواست عمومی | Lead | lead | مسیر اتصال فرم به pros مرتبط باید شفاف شود |
| `/register-pro` | متخصص | ثبت‌نام + zod کامل | Pro (verified=false) | جذب عرضه | بدون آپلود مدارک (فقط یادداشت) |
| `/login` | همه | OTP ۶رقمی + حساب‌های نمونه | Session | احراز | کد در پاسخ API (دمو) |
| `/dashboard` | کارفرما | درخواست‌ها، کد پیگیری | Lead | حفظ | — |
| `/dashboard/pro/**` | متخصص | leads، وضعیت، کمیسیون، تحلیل | Lead, Commission | حفظ عرضه | بدون نوتیفیکیشن lead جدید |
| `/admin/**` | ادمین | Action queue، pros verify، reviews، leads، commissions، inquiries، audit | همه مدل‌ها | عملیات | بدون bulk action؛ UI کامل AuditLog ندارد |

## ۲. ممیزی سفر کاربر

### ۲.۱ کارفرما (Customer)
```
کشف (SEO/دسته/بازار) → فیلتر شهر (?city=) → کارت متخصص → پروفایل (امتیاز/نمونه‌کار/تلفن ماسک)
→ درخواست تماس (نام/موبایل/توضیح/بودجه) → کد پیگیری ۶رقمی → پیگیری در /dashboard
```
**اصطکاک:** ① عنوان مرورگر در همه مسیرها یکسان است (تشخیص تب/اشتراک‌گذاری ضعیف) ② بدون «متخصصان ذخیره‌شده» یا مقایسه ③ بدون کانال اطلاع‌رسانی (SMS/ایمیل) پس از ثبت lead — کاربر فقط کد را می‌بیند ④ شواهد (نمونه‌کار) اندک است.

### ۲.۲ متخصص (Pro)
```
ثبت‌نام (/register-pro) → pending → تأیید ادمین → /dashboard/pro: leadها → تماس با کد
→ به‌روزرسانی وضعیت (won/lost) → کمیسیون → تسویه توسط ادمین
```
**اصطکاک:** ① نوتیفیکیشن lead جدید وجود ندارد (فقط in-app) ② آپلود نمونه‌کار/مدارک API ندارد (داده نمونه با seed) ③ تریگر `guard_pro_admin_fields` مانع self-verify می‌شود — درست است، اما اصلاح اطلاعات متخصص وابسته به چرخه ادمین است.

### ۲.۳ ادمین (Admin)
```
OTP → /admin: KPI + Action Queue (pros/reviews/inquiries/commissions) → تأیید/رد → hs-admin-mutate → refresh
```
**اصطکاک:** ① بدون bulk action ② AuditLog در DB ثبت می‌شود ولی UI مشاهده کامل ندارد ③ مدیریت محتوای بلاگ از پنل دیده نشده (seed-based).

### ۲.۴ رشد (Growth)
- **قوت:** sitemap داینامیک (۲۴۹ دسته × ۵ شهر + pros + posts)، اینترو/FAQ مولد deterministic، JSON-LD در ۹ نما، robots سالم، deep-link proxy.
- **شکاف:** per-route metadata (H1)؛ بازار مصالح در sitemap (H2)؛ Product/Offer schema (H2b)؛ og:image (M1)؛ توسعه شهرها محدود به seed.

## ۳. Backlog اولویت‌بندی‌شده

| # | شدت | یافته | فاز OMEGA |
|---|---|---|---|
| C1 | بحرانی* | OTP demo: کد در پاسخ API + بدون rate limit | ۹ |
| C2 | بحرانی* | توکن نشست در localStorage (XSS) | ۹ |
| C3 | بالا | `typescript.ignoreBuildErrors: true` در next.config | ۴ |
| H1 | بالا | per-route `<title>`/canonical وجود ندارد | ۶ |
| H2 | بالا | sitemap بدون `/market` و محصولات؛ بدون Product schema | ۶ |
| H3 | بالا | `tailwind.config.ts` لگاسی و مغایر Tailwind 4 | ۴ |
| H4 | بالا | وزن فونت ۹۰۰ (Display) موجود نیست | ۳/۴ |
| H5 | بالا | مهاجرت تولید فاقد جداول market؛ seed.sql به آن‌ها وابسته است؛ RLS تعریف نشده | ۹ |
| H6 | بالا | آپلود نمونه‌کار/مدارک متخصص API ندارد (محدودیت محصولی) | تصمیم |
| M1 | متوسط | og:image ندارد | ۶ |
| M2 | متوسط | hex برند هاردکد در ۴ فایل | ۴ |
| M3 | متوسط | بدون کانال نوتیفیکیشن lead | تصمیم کسب‌وکار |
| M4 | متوسط | بدون bulk action در ادمین | ۷ |
| L1 | کم | `tests/*` اسکریپت‌های نامرتبط سندباکس | — |
| L2 | کم | framer-motion نصب ولی استفاده مبهم | ۶ |
| L3 | کم | tool-results/ و db از git خارج شد | ✔ انجام (b72f449) |

\* بحرانی برای **انتشار عملیاتی**؛ در سندباکس دمو قابل قبول است.
