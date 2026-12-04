# گزارش SEO — همیارساختمان

> فاز ۱ OMEGA · همه یافته‌ها از سورس تأیید شده‌اند.

## ۱. نقاط قوت (حفظ شود)

- `metadataBase` + قالب عنوان + OG/Twitter در `layout.tsx`؛ canonical سراسری `"/"`
- **Sitemap داینامیک** (`src/app/sitemap.ts`): ۱۳ مسیر استاتیک + تمام گره‌های تاکسونومی ۵سطحی با اولویت وابسته به عمق + هر گره × شهر (`?city=`) + pros تأییدشده + پست‌های منتشرشده — با fallback graceful در نبود DB
- **robots.ts**: allow `/` · disallow `/dashboard`, `/admin` + آدرس sitemap
- **Deep-link proxy** (`src/proxy.ts`): هر مسیر canonical بدون هش به shell بازنویسی می‌شود و hash-router همان مسیر را می‌پذیرد — تست واقعی: `/pros/hamyar-takab`, `/services`, `/market` همگی 200
- **JSON-LD** (کامپوننت‌های `JsonLd`, `breadcrumbJsonLd`, `faqJsonLd` در shared.tsx) در ۹ نما: home, services, pros, pro-profile, projects, blog, static, calculators, estimator
- **محتوای یکتای دسته×شهر**: `CityCategoryContent` + مولد deterministic `generateIntro/generateFaq` (بدون lorem ipsum)

## ۲. شکاف‌ها

| # | یافته | شواهد | اثر | فاز |
|---|---|---|---|---|
| H1 | عنوان/canonical per-route وجود ندارد — همه نماها یک `<title>` می‌گیرند (`rg document.title` = ۰ مورد) | layout.tsx تنها metadata | CTR ضعیف؛ تب‌ها غیرقابل تشخیص | ۶ |
| H2 | `/market`، `/market/product/*` و `/blog/category/*` در sitemap نیستند | sitemap.ts STATIC_ROUTES | ایندکس‌نشده ماندن بازار مصالح | ۶ |
| H2b | Schema.org `Product`/`Offer` برای صفحات محصول بازار نداریم | market.tsx بدون JsonLd | ریک نتایج از دست می‌رود | ۶ |
| M1 | og:image / twitter image تعریف نشده (summary_large_image بدون تصویر) | layout.tsx | اشتراک‌گذاری اجتماعی ضعیف | ۶ |
| M2 | آدرس‌های `?city=` در sitemap بدون canonical تعیین‌تکلیف‌شده per-view | sitemap.ts | خطر محتوای تکراری | ۶ |
| M3 | h1 فایل‌های چند-نما (static×۵، cart×۳) باید per-URL یکتا بمانند — بازبینی در فاز ۶ | rg `<h1` | ریسک کم | ۶ |

## ۳. توصیه‌های اجرایی (فاز ۶)

1. **HeadManager سبک درون-SPA**: هوک `useHead({title, description, canonical, jsonLd})` که `document.title`، متا description و `<link rel="canonical">` را per-view ست کند — بدون تغییر معماری مسیریابی (ریسک redirect ممنوع).
2. افزودن market + products + blog categories به sitemap با `lastModified` واقعی.
3. `Product`+`Offer` JSON-LD در market و pro-profile (قیمت واقعی تومان دارد — ارزش واقعی).
4. تولید og:image برند (asset استاتیک + قالب) — بدون ابزار پولی.
5. تعیین canonical برای نسخه `?city=` — تصمیم در فاز ۶.
6. سراسری‌کردن `Intl.NumberFormat('fa-IR')` (الگوی موجود `faNum` + «تومان» در format.ts).

## ۴. معیار پذیرش فاز ۶ (SEO)

- [ ] هر URL کانونیکال sitemap دارای title/description یکتا (تست: ۱۰ نمونه URL)
- [ ] sitemap شامل market و محصولات
- [ ] JSON-LD معتبر برای Product و Breadcrumb
- [ ] og:image برند حاضر
- [ ] صفر regression در مسیرهای موجود (همه 200)
