# همیارساختمان — Hamyar Sakhteman

> **ساختن، با همیار مطمئن** — سوپر پلتفرم یکپارچه حوزه ساختمان؛ شروع از تکاب، گسترش به آذربایجان غربی و کل کشور.

پلتفرم کامل و آماده اجرا: **ساختار دسته‌بندی ۵ سطحی یکپارچه** (بخش ← شاخه ← دسته ← گروه خدمت ← تخصص)، پروفایل متخصصان تأییدشده، ثبت درخواست تماس با کد پیگیری، ماسک شماره، نظرات «خرید تأییدشده»، نمونه‌کار قبل/بعد، پنل متخصص و ادمین، کمیسیون شفاف per-lead (بدون درگاه پرداخت) و SEO محتوایی «تخصص × شهر» در همه عمق‌ها.

## ساختار ۵ سطحی (هسته سوپر پلتفرم)

| سطح | عنوان | مثال | کمیسیون |
|---|---|---|---|
| ۱ | بخش (سکتور) | نازک‌کاری و دکوراسیون | ارث از شاخه |
| ۲ | شاخه | بازسازی | **صریح** (مثلاً ۲۵۰٬۰۰۰ تومان) |
| ۳ | دسته | بازسازی منزل مسکونی | ارث از شاخه |
| ۴ | گروه خدمت | بازسازی آشپزخانه | ارث از شاخه |
| ۵ | تخصص | کابینت‌سازی MDF | ارث از شاخه |

- تک‌منبع حقیقت: `src/lib/taxonomy-data.ts` (۲۴۹ گره: ۸ بخش، ۳۳ شاخه، ۷۶ دسته، ۳۸ گروه خدمت، ۹۴ تخصص) — هم `scripts/seed.ts` از آن می‌خواند و هم `scripts/gen-category-sql.ts` برای تولید `supabase/seed.sql`.
- **پوشش چرخه‌ای (Coverage Rollup):** متخصصی که در یک شاخه ثبت‌نام شده، به‌طور خودکار در همه تخصص‌های زیرمجموعه همان شاخه و نیز در صفحات والد دیده می‌شود؛ اگر زیرمجموعه تخصصی متخصصی نداشته باشد، نزدیک‌ترین شاخه والدِ دارای متخصص پوشش را می‌گیرد (`coverageIds` در `src/lib/server-taxonomy.ts`).
- **کمیسیون ارثی:** فقط شاخه‌های سطح ۲ نرخ صریح دارند؛ لیدهای هر عمق، کمیسیون نزدیک‌ترین والد دارای نرخ را کپی می‌کنند.
- **URLهای چندعمقی:** `/services/{بخش}/{شاخه}/{دسته}/{گروه}/{تخصص}` + `?city=` برای شهر؛ URLهای قدیمی مسطح (مثل `/services/bazsazi/takab`) با fallback سراسری slug همچنان کار می‌کنند.

---

## ۱) اجرای محلی (Sandbox / Demo)

این نسخه با **Next.js 16 (App Router) + TypeScript + Tailwind 4 + shadcn/ui + Prisma/SQLite** اجرا می‌شود و همه‌چیز (پنل‌ها، لیدها، کمیسیون، نظرات، ادمین) کاملاً کار می‌کند:

```bash
bun install
bun run db:push        # ساخت جداول SQLite (شامل level/sort_order برای درخت دسته‌ها)
bun scripts/seed.ts    # داده اولیه کامل فارسی — درخت ۲۴۹ گره‌ای ۵ سطحی
bun run dev            # http://localhost:3000
bun run lint           # ESLint — بدون خطا
bunx tsc --noEmit      # TypeScript — بدون خطا
```

### حساب‌های نمایشی
| نقش | ایمیل | نکته |
|---|---|---|
| ادمین | `admin@demo.ir` | تأیید متخصص، تسویه کمیسیون، مدیریت محتوا |
| متقاضی | `user@demo.ir` | دارای لید موفق + نظرات |
| متخصص | `pro1@demo.ir` … `pro10@demo.ir` | هر پرو یک کسب‌وکار واقعی در تکاب |

ورود: صفحه «ورود» → ایمیل → کد ۶ رقمی (در حالت نمایشی، کد روی صفحه نشان داده می‌شود؛ در تولید با Supabase Auth Magic-Link جایگزین می‌شود).

## ۲) استقرار تولید — گام‌به‌گام دقیق (Supabase + Vercel + Search Console)

### گام ۰ — پیش‌نیازها

- **حساب Vercel** ([vercel.com](https://vercel.com)) — پلن Hobby برای شروع کافی است؛ دیپلوی از ریپوی Git.
- **حساب Supabase** ([supabase.com](https://supabase.com)) — ترجیحاً همان اکانت GitHub؛ برای پروژه Postgres + Auth + Storage.
- **دامنه `hamyarsakhteman.ir`** — ثبت‌شده (مثلاً در IRNIC) با دسترسی به پنل مدیریت DNS برای رکوردهای `A`/`CNAME`/`TXT`.
- **ریپوی Git** (GitHub/GitLab/Bitbucket) حاوی آخرین نسخه کد — منبع دیپلوی Vercel.
- **Node.js 20+** روی سیستم محلی (اختیاری) — اگر Bun نصب است، همه دستورهای محلی همین سند با `bun` اجرا می‌شوند.

> **تفکیک محیط‌ها:** `bun run db:push` و `bun scripts/seed.ts` (Prisma + SQLite، فایل `db/custom.db`) **فقط برای توسعه محلی/سندباکس** هستند. در تولید (Supabase + Postgres) هیچ‌کدام اجرا نمی‌شوند؛ لایه داده تولید فقط با مایگریشن‌های SQL پوشه `supabase/` راه می‌افتد (گام ۲ و ۳).

### گام ۱ — ساخت پروژه Supabase

1. به [supabase.com](https://supabase.com) بروید و با اکانت GitHub وارد شوید.
2. از داشبورد **New project** را بزنید.
3. فیلدها را دقیقاً این‌طور پر کنید:
   - **Name**: `hamyarsakhteman`
   - **Database Password**: رمز قوی بسازید (دکمه Generate) و **حتماً در جای امن ذخیره کنید** — دیگر نمایش داده نمی‌شود.
   - **Region**: نزدیک‌ترین به کاربران ایران → `West EU (London)` یا `Central EU (Frankfurt)`.
   - **Pricing plan**: پلن Free برای شروع کافی است.
4. **Create new project** → حدود ۲ دقیقه برای Provisioning صبر کنید تا وضعیت Active شود.

> **انتخاب Region:** `Central EU (Frankfurt)` (معادل `eu-central-1`) برای کاربران ایران معمولاً کمترین تأخیر را می‌دهد و پیشنهاد ماست؛ `West EU (London)` هم قابل قبول است.

### گام ۲ — اجرای Migration SQL

1. از منوی کناری پروژه: **SQL Editor** → **New query**.
2. کل محتوای فایل `supabase/migrations/001_init.sql` را Paste کنید.
3. **Run** (یا `Ctrl+Enter`). پیام موفقیت: `Success. No rows returned`.
4. این اسکریپت دقیقاً این‌ها را می‌سازد (در Table Editor قابل بررسی است):
   - جدول‌ها: `cities`, `categories`, `profiles`, `pros`, `leads`, `reviews`, `projects`, `posts`, `city_category_content`, `settings`, `audit_logs`
   - ایندکس‌ها: ترکیبی برای فیلتر pros/leads/posts + تمام‌متنی (GIN) برای جستجو
   - تریگرها: `recalc_pro_rating` (بازمحاسبه امتیاز پس از مودریشن نظر) و `guard_pro_admin_fields` (فقط ادمین می‌تواند `verified/plan` تغییر دهد)
   - **RLS کامل روی همه جدول‌ها + حفاظت شماره تلفن**: نقش `anon` به جدول `pros` دسترسی ندارد و از ویو `public_pros` (بدون ستون `phone`) می‌خواند
   - باکت‌های Storage: `verification-docs` (خصوصی، فقط ادمین) و `portfolio` (عمومی)
5. اگر با خطای `already exists` مواجه شدید یعنی قبلاً اجرا شده — مشکلی نیست، اسکریپت idempotent است.

**بررسی صحت اجرا (بلافاصله پس از Run):**

- **RLS روی `pros`/`leads`/`reviews`:**
  ```sql
  select tablename, rowsecurity from pg_tables
  where schemaname = 'public' and tablename in ('pros', 'leads', 'reviews');
  -- برای هر سه جدول، ستون rowsecurity باید true باشد
  ```
- **ویو `public_pros`** موجود باشد و ستون `phone` نداشته باشد:
  ```sql
  select count(*) from public_pros;   -- اجرای بدون خطا = ویو موجود است
  select column_name from information_schema.columns
  where table_schema = 'public' and table_name = 'public_pros' and column_name = 'phone';
  -- باید 0 سطر برگرداند (phone در ویو نیست؛ فقط phone_masked ماسک‌شدهٔ فارسی هست)
  ```
- **باکت‌های Storage:** منوی کناری **Storage** → دو باکت: `verification-docs` (Private، مدارک تأیید هویت) و `portfolio` (Public، نمونه‌کارهای قبل/بعد).
- **ورود ادمین:** در Seed تولید کاربر ادمین ساخته نمی‌شود؛ اولین ادمین را در گام ۵ (بند ۸) می‌سازید و سپس یک بار از `#/login` وارد می‌شوید تا دسترسی به `#/admin` را ببینید. برای اینکه کد ورود/Magic-Link در تولید درست برسد، در **Authentication → URL Configuration** مقدار **Site URL** را روی `https://hamyarsakhteman.ir` بگذارید.

### گام ۳ — اجرای Seed SQL

> ترتیب مهم است: **اول گام ۲، بعد این گام.**

1. **SQL Editor** → **New query** → کل محتوای `supabase/seed.sql` → **Run**.
2. چیزی که درج می‌شود: ۵ شهر (تکاب، میاندوآب، مهاباد، بوکان، ارومیه)، **درخت دسته‌بندی ۵ سطحی با ۲۴۹ گره** (تولیدشده از `src/lib/taxonomy-data.ts` توسط `scripts/gen-category-sql.ts`؛ ارجاع والد با sub-select بر اساس slug — idempotent)، تنظیمات سایت (`site_phone`, `site_email`, `home_hero_title`, …)، ۵ مقاله کامل بلاگ، و محتوای یکتای `city_category_content` برای صفحات «تخصص × شهر» (intro ۳۰۰+ کلمه + ۴ سؤال برای هر ترکیب). ترکیب‌های بدون رکورد با مولد متن تعیین‌کننده پر می‌شوند.
3. **دقت کنید:** پروفایل‌های متخصص، نمونه‌کار، لید و نظر عمداً در Seed نیستند چون به `auth.users` وابسته‌اند. در تولید با ثبت‌نام واقعی از `#/register-pro` ساخته و توسط ادمین تأیید می‌شوند. اگر برای دمو داده می‌خواهید، پس از راه‌اندازی چند متخصص آزمایشی ثبت کنید.
4. اگر ساختار دسته‌ها را تغییر دادید، بخش SQL دسته‌ها را دوباره تولید کنید:
   ```bash
   bun scripts/gen-category-sql.ts   # بازنویسی بخش categories در supabase/seed.sql از taxonomy-data.ts
   ```
   (توجه: `seed.sql` ابتدا `delete from categories` می‌زند؛ فقط روی دیتابیس تازه/بدون متخصص اجرا کنید.)

### گام ۴ — تنظیم متغیرهای محیطی

1. مقادیر را از **Project Settings → API** در داشبورد Supabase کپی کنید:

   | متغیر | مقدار | کجا استفاده می‌شود |
   |---|---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | Project URL (`https://xxxx.supabase.co`) | کلاینت + سرور |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Project API keys → `anon` `public` | کلاینت (با RLS امن است) |
   | `SUPABASE_SERVICE_ROLE_KEY` | Project API keys → `service_role` | **فقط سمت سرور** — RLS را دور می‌زند؛ هرگز در گیت/کلاینت نریزید |

2. برای اجرای محلی:
   ```bash
   cp .env.example .env.local    # سپس سه مقدار را جای‌گذاری کنید
   ```
3. برای Vercel، همین سه متغیر را در گام ۵ (بخش Environment Variables) ثبت می‌کنید.
4. **فهرست کامل متغیرهای تولید** — در Vercel: **Project Settings → Environment Variables** (برای Production و Preview هر دو):

   | متغیر | مقدار | دامنه دسترسی |
   |---|---|---|
   | `NEXT_PUBLIC_SITE_URL` | `https://hamyarsakhteman.ir` | عمومی (کلاینت + سرور) — آدرس پایه متادیتا/لینک‌های canonical |
   | `NEXT_PUBLIC_SUPABASE_URL` | Project URL از Settings → API | عمومی (کلاینت + سرور) |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | کلید `anon` `public` از Settings → API | عمومی — امن است، چون RLS روی همه خواندن‌ها اعمال می‌شود |
   | `SUPABASE_SERVICE_ROLE_KEY` | کلید `service_role` از Settings → API | **فقط Server** — RLS را کاملاً دور می‌زند |
   | `DATABASE_URL` | Connection string از داشبورد Supabase → **Connect** (برای محیط Serverless رشتهٔ Pooler را کپی کنید) | **فقط Server** |

   > **هشدار امنیتی:** `SUPABASE_SERVICE_ROLE_KEY` را **هرگز** در سمت کلاینت افشا نکنید؛ هر متغیری که با `NEXT_PUBLIC_` شروع شود در باندل مرورگر جاسازی می‌شود، پس این کلید و `DATABASE_URL` باید بدون این پیشوند و فقط به‌عنوان متغیر سرور ثبت شوند و هرگز به گیت کامیت نشوند. کد جاری آدرس سایت را از ثابت‌های `src/app/layout.tsx` (`SITE_URL`)، `src/app/sitemap.ts` (`BASE`) و `src/app/robots.ts` می‌گیرد که همه روی `https://hamyarsakhteman.ir` تنظیم شده‌اند؛ `NEXT_PUBLIC_SITE_URL` را نیز ثبت کنید تا در مهاجرت لایه داده به Supabase، منبع یکتای آدرس سایت همین متغیر باشد. اگر `.env.example` در نسخهٔ مخزن شما موجود نبود، فایل `.env.local` را دستی با همین متغیرها بسازید.

### گام ۵ — استقرار روی Vercel

1. کد را در یک ریپو GitHub push کنید.
2. به [vercel.com](https://vercel.com) بروید → **Add New…** → **Project** → ریپو را **Import** کنید.
3. Vercel خودش Framework Preset را `Next.js` تشخیص می‌دهد — دست نزنید.
4. پیش از Deploy: بخش **Environment Variables** → سه متغیر گام ۴ را اضافه کنید (برای Production و Preview هر دو).
5. **Deploy** → بعد از Build موفق، آدرس `*.vercel.app` شما فعال است.
6. اتصال دامنه اختصاصی: **Project Settings → Domains → Add** → `hamyarsakhteman.ir`:
   - دامنه در IRNIC ثبت شده؟ در پنل مدیریت DNS دامنه، این رکوردها را ثبت کنید:
     - `A` برای `@` روی `76.76.21.21`
     - `CNAME` برای `www` روی `cname.vercel-dns.com`
   - منتظر تأیید SSL در داشبورد Vercel بمانید (معمولاً چند دقیقه).
   - `www.hamyarsakhteman.ir` را هم به همان پروژه Add کنید و گزینه Redirect از `www` به دامنه اصلی را فعال کنید؛ Vercel خودش HTTPS را اجباری می‌کند (تمام درخواست‌های HTTP با کد ۳۰۸ به HTTPS منتقل می‌شوند و گواهی SSL خودکار تمدید می‌شود). پس از انتشار، ریدایرکت‌ها را بررسی کنید:
     ```bash
     curl -sI http://hamyarsakhteman.ir        # انتظار: HTTP 308 → https://hamyarsakhteman.ir
     curl -sI https://www.hamyarsakhteman.ir   # انتظار: ریدایرکت به دامنه اصلی
     ```
7. دامنه نهایی را در کد هم به‌روز کنید و یک بار دیگر Deploy بزنید:
   - `src/app/layout.tsx` → `metadataBase` و `SITE_URL`
   - `src/app/sitemap.ts` → ثابت `BASE`
   - `src/app/robots.ts` → آدرس sitemap
   - مقدار فعلی همه: `https://hamyarsakhteman.ir`
8. **ساخت اولین ادمین:** با ایمیل خودتان از صفحه `#/login` ثبت‌نام کنید، سپس در Supabase SQL Editor:
   ```sql
   update profiles set role='admin'
   where id = (select id from auth.users where email='you@example.com');
   ```
9. سپس از `#/register-pro` متخصص واقعی ثبت‌نام کنید و از `#/admin` تأییدش کنید تا در صفحات عمومی دیده شود.

> **نکته معماری:** لایه دادهٔ اجرایی دمو Prisma/SQLite است تا بدون سرویس بیرونی بالا بیاید. نقشهٔ کامل RLS، تریگرها و استوریج برای Supabase در پوشهٔ `supabase/` تحویل شده و مهاجرت لایه داده به `@supabase/supabase-js` مستقیم است (همان endpointها، همان منطق کسب‌وکار).

### گام ۶ — راه‌اندازی Google Search Console

1. به [search.google.com/search-console](https://search.google.com/search-console) بروید → **Add property**.
2. نوع Property: **Domain** (پوشش کل دامنه با همه پروتکل‌ها/ساب‌دامنه‌ها) → وارد کنید: `hamyarsakhteman.ir`.
3. تأیید مالکیت با DNS:
   - رکورد **TXT** که GSC نشان می‌دهد را کپی کنید.
   - در همان پنل DNS دامنه (جایی که رکوردهای گام ۵ را ثبت کردید) یک رکورد TXT اضافه کنید.
   - برگردید و **Verify** را بزنید (اگر فوراً نشد، انتشار DNS تا چند ساعت طول می‌کشد).
4. ثبت نقشه سایت: منوی **Sitemaps** → در فیلد `sitemap.xml` وارد کنید → **Submit** → باید وضعیت «Success / Discovered» بگیرید.
5. ایندکس‌سازی سریع: ابزار **URL Inspection** بالای صفحه → آدرس `https://hamyarsakhteman.ir/` را بدهید → **Request Indexing**؛ همین کار را برای ۳–۴ صفحه کلیدی «خدمت × تکاب» هم تکرار کنید.

   فهرست دقیق صفحات کلیدی برای Request Indexing (آدرس‌های نمونه را با داده واقعی خودتان جایگزین کنید):

   - `https://hamyarsakhteman.ir/` (خانه)
   - `https://hamyarsakhteman.ir/services`
   - `https://hamyarsakhteman.ir/materials`
   - یک صفحه «تخصص × شهر» از sitemap، مثل `https://hamyarsakhteman.ir/services/nazokkari/bazsazi?city=takab`
   - یک پروفایل متخصص تأییدشده: `https://hamyarsakhteman.ir/pros/{slug}` (slug را از sitemap یا پنل ادمین بردارید)
6. پس از یک هفته، بخش‌های **Performance** و **Core Web Vitals (Experience)** را بررسی کنید؛ بخش «Page indexing» را هم برای خطاهای پوشش صفحات چک کنید (روند LCP/INP/CLS را از همین بخش به‌صورت هفتگی دنبال کنید).

### گام ۷ — Sitemap (تولید خودکار؛ نیازی به ابزار جانبی نیست)

نقشه سایت **به‌صورت داینامیک در زمان اجرا** ساخته می‌شود — فایل `src/app/sitemap.ts` با `dynamic = "force-dynamic"` روی مسیر `/sitemap.xml` سرو می‌شود و هر بار که گوگل آن را بگیرد، از دیتابیس به‌روز می‌خواند:

| بخش | URL | اولویت |
|---|---|---|
| صفحه اصلی | `/` | 1.0 (daily) |
| صفحات ثابت | `/services`, `/materials`, `/pros`, `/projects`, `/blog`, `/about`, `/contact`, `/pricing`, `/request`, `/register-pro` | 0.7 |
| گره‌های درخت دسته‌ها (همه عمق‌ها) | `/services/{بخش}` … `/services/{بخش}/{شاخه}/{دسته}/{گروه}/{تخصص}` و معادل `/materials/...` | 0.8 → 0.6 (بر اساس عمق) |
| صفحات «گره × شهر» | هر گره × هر شهر فعال (`?city=`) | عمق − 0.1 |
| پروفایل متخصصان | `/pros/{slug}` (فقط verified + active) | 0.7 |
| مقالات بلاگ | `/blog/{slug}` (فقط published) | 0.6 |

بررسی درست بودن پس از استقرار:

```bash
curl -s https://hamyarsakhteman.ir/sitemap.xml | head -30   # باید XML با <url> ببینید
curl -s https://hamyarsakhteman.ir/robots.txt               # باید خط Sitemap: ... داشته باشد
```

نکات:
- آدرس پایه همه URLها ثابت `BASE = "https://hamyarsakhteman.ir"` در `sitemap.ts` است — با تغییر دامنه، فقط همین را عوض کنید.
- اگر دیتابیس در دسترس نباشد، sitemap بدون خطا فقط صفحات ثابت را خروجی می‌دهد.
- URLهای بدون هش (مثل `/services/bazsazi/takab`) به‌طور کامل پشتیبانی می‌شوند: `src/proxy.ts` هر مسیر عمیق را به شل اپ rewrite می‌کند و بعد از hydration، هش‌روتر (`src/lib/router.tsx` → `adoptDeepPath`) همان مسیر را به‌عنوان روت اولیه می‌گیرد (`/#/services/bazsazi/takab`)؛ بنابراین لینک‌های sitemap هم برای گوگل و هم برای بازدیدکننده محتوای درست را نشان می‌دهند.
- نیازی به اجرای دستور یا cron برای «تولید» sitemap نیست؛ برای تغییر آدرس پایه یا افزودن مسیر ثابت جدید، `sitemap.ts` را ویرایش کنید.

### گام ۸ — چک‌لیست پس از استقرار (Post-launch)

قبل از اعلام برخط‌شدن، همه بندهای زیر را روی دامنه واقعی تیک بزنید:

- [ ] **اعتبارهای ادمین قفل شده:** `role='admin'` فقط برای ایمیل واقعی شما باشد، نه حساب آزمایشی:
  ```sql
  select u.email, p.role
  from profiles p join auth.users u on u.id = p.id
  where p.role = 'admin';   -- باید دقیقاً یک سطر با ایمیل واقعی شما برگرداند
  ```
- [ ] **حساب‌های دمو حذف/غیرفعال شده باشند:** `supabase/seed.sql` کاربر دمو نمی‌سازد، اما اگر هنگام تست کاربر آزمایشی (مثل `admin@demo.ir`) ساخته‌اید، پیش از برخط‌شدن از **Supabase Dashboard → Authentication → Users** آن‌ها را Delete کنید (پروفایل و داده‌های وابسته هم پاک می‌شوند). حساب‌های نمایشی سندباکس (`user@demo.ir`، `pro1@demo.ir`، …) هیچ وجودی در دیتابیس تولید ندارند.
- [ ] **ماسک شماره برای بازدیدکننده ناشناس:** در پنجره Incognito یک پروفایل متخصص باز کنید؛ فقط الگوی ماسک فارسی مثل `۰۹۱۴***۰۰۴۴` باید دیده شود، نه شمارهٔ کامل؛ شمارهٔ کامل فقط پس از ثبت لید در پنل کاربر نمایش داده می‌شود.
- [ ] **anon نمی‌تواند شمارهٔ خام بگیرد (تست RLS/API):**
  ```bash
  # 1) مستقیم روی جدول pros — باید خطای permission بدهد (SELECT از anon گرفته شده):
  curl -s "https://PROJECT_REF.supabase.co/rest/v1/pros?select=phone&limit=1" \
    -H "apikey: $NEXT_PUBLIC_SUPABASE_ANON_KEY" | head -c 200

  # 2) ویو عمومی — باید JSON بدون ستون phone بدهد (فقط phone_masked):
  curl -s "https://PROJECT_REF.supabase.co/rest/v1/public_pros?select=*&limit=1" \
    -H "apikey: $NEXT_PUBLIC_SUPABASE_ANON_KEY" | head -c 200

  # 3) جدول leads برای anon — باید آرایهٔ خالی [] بدهد (هیچ policy انتخابی برای anon ندارد):
  curl -s "https://PROJECT_REF.supabase.co/rest/v1/leads?select=*&limit=1" \
    -H "apikey: $NEXT_PUBLIC_SUPABASE_ANON_KEY" | head -c 200
  ```
- [ ] **sitemap در دسترس:** `curl -s https://hamyarsakhteman.ir/sitemap.xml | head -5` — خروجی XML با تگ `<url>` (شرح کامل در گام ۷).
- [ ] **robots.txt در دسترس:** `curl -s https://hamyarsakhteman.ir/robots.txt` — باید `Sitemap: https://hamyarsakhteman.ir/sitemap.xml` و `Disallow: /dashboard` و `Disallow: /admin` را نشان دهد.
- [ ] **JSON-LD معتبر:** خانه، یک پروفایل متخصص و یک مقالهٔ بلاگ را در [Google Rich Results Test](https://search.google.com/test/rich) بدهید؛ بدون خطا (`BreadcrumbList` در همه صفحات، `LocalBusiness`/`Service` در پروفایل، `Article` در بلاگ).
- [ ] **چیدمان RTL موبایل:** در Chrome DevTools با حالت دستگاه (iPhone/Pixel) صفحات خانه، خدمات، پروفایل و فرم درخواست را چک کنید: RTL کامل، فونت Vazirmatn لوکال، مگا‌منوی موبایل، بدون سرریز افقی.

## ۳) ساختار مسیرها (SPA روی `/` + هش‌روتینگ)

تمام صفحات مشخص‌شده در PRD به‌صورت یک اپ تک‌صفحه‌ای با URLهای قابل اشتراک اجرا می‌شوند:

- عمومی: `#/` ، `#/services` ، `#/services/{بخش}` ، `#/services/{بخش}/{شاخه}` … تا ۵ سطح + `?city=` ، `#/materials/...` ، `#/pros` ، `#/pros/{slug}` ، `#/projects` ، `#/projects/{id}` ، `#/blog` ، `#/blog/{slug}` ، `#/blog/category/{cat}` ، `#/calculators` ، `#/calculators?tool=concrete` ، `#/estimator` ، `#/about` ، `#/contact` ، `#/pricing`
- مثال کامل ۵ سطحی: `#/services/nazokkari/bazsazi/bazsazi-manzel/bazsazi-ashpazkhane/bazsazi-kabinet-mdf?city=takab`
- ثبت‌نام/ورود: `#/request?pro=&category=&city=` ، `#/register-pro` ، `#/login`
- پنل کاربر: `#/dashboard` ، `#/dashboard/leads` ، `#/dashboard/reviews` ، `#/dashboard/profile`
- پنل متخصص: `#/dashboard/pro` ، `#/dashboard/pro/leads` ، `#/dashboard/pro/portfolio` ، `#/dashboard/pro/reviews` ، `#/dashboard/pro/profile`
- ادمین: `#/admin` ، `#/admin/leads` ، `#/admin/pros` ، `#/admin/reviews` ، `#/admin/categories` ، `#/admin/cities` ، `#/admin/posts` ، `#/admin/settings` ، `#/admin/audit`

> در محیط جاری فقط مسیر `/` به کاربر نمایش داده می‌شود؛ هش‌روتر همان تجربهٔ چندصفحه‌ای را با URL قابل بوکمارک می‌دهد. در استقرار تولید با Supabase می‌توانید همین ویوها را مستقیم به مسیرهای App Router (`/services/[category]/[city]` و …) نگاشت کنید — کامپوننت‌ها از قبل بر اساس همان URLها سازمان‌دهی شده‌اند.

## ۴) منطق کسب‌وکار (پیاده‌سازی‌شده)

- **لید و کمیسیون:** «درخواست تماس» → کد ۶ رقمی یکتا → `commission_amount` از نرخ مؤثر دسته (نزدیک‌ترین والد دارای نرخ در درخت ۵ سطحی) کپی می‌شود → `status='new'` → متخصص در پنل خود وضعیت را به contacted/won/lost می‌برد → ادمین «تسویه کمیسیون» را با تأییدیه تیک می‌زند (ثبت در audit_logs). هیچ پرداخت آنلاینی وجود ندارد. **لید دسته‌محور:** اگر متخصص خاصی انتخاب نشده باشد، بهترین متخصص تأییدشدهٔ همان شاخه/پوشش و شهر انتخاب می‌شود (plan «pro» اول، بعد امتیاز).
- **ماسک شماره:** پروفایل عمومی فقط `۰۹۱۴***۳۲۱۴` نشان می‌دهد؛ شمارهٔ کامل متخصص پس از ثبت لید در پنل کاربر، و شمارهٔ کارفرما فقط در پنل متخصص/ادمین دیده می‌شود.
- **حفاظت شماره در سطح دیتابیس (RLS):** نقش `anon` هیچ دسترسی SELECT روی جدول `pros` ندارد؛ خواندن‌های عمومی از ویو `public_pros` (`security_invoker`) انجام می‌شود که ستون‌های `phone` و `verification_notes` را ندارد و فقط `phone_masked` ماسک‌شده فارسی برمی‌گرداند. جدول `leads` هم هیچ policy انتخابی برای anon ندارد؛ لیدها فقط برای مالک لید، متخصصِ همان لید و ادمین قابل خواندن‌اند. تریگر `guard_pro_admin_fields` هم اجازه نمی‌دهد هیچ‌کس جز ادمین مقدار `verified` یا `plan` را تغییر دهد.
- **نظرات واقعی:** ثبت نظر فقط برای کاربرِ دارای لید مرتبط (برچسب «خرید تأییدشده») و پس از تأیید ادمین؛ `rating_avg/rating_count` پس از هر تغییر بازمحاسبه می‌شود (در SQLite در endpoint، در Supabase با تریگر `recalc_pro_rating`).
- **تأیید متخصص:** ثبت‌نام → پروفایل تا تأیید ادمین نمایش داده نمی‌شود؛ یادداشت تأیید در پنل هر دو طرف دیده می‌شود.
- **جستجو:** فیلتر دسته/شهر/نوع/امتیاز + جستجوی متنی روی عنوان، بیو و نام دسته (در Postgres: `pg_trgm` + GIN؛ ایندکس‌ها در مایگریشن).

## ۴٫۵) ابزارهای ساختمانی — الهام از مخازن پرب‌ستاره گیت‌هاب

بررسی مخازن با بیشترین ستاره در حوزه ساختمان (OpenConstructionERP ۱٫۵k — برآورد و BOQ؛ estimatorsuite/construction-calculators و buildvisionai/construction-calculators — کتابخانه‌های محاسباتی خالص؛ awesome-construction-calculators — فهرست ماشین‌حساب‌ها؛ Civora — داشبورد مدیریت پروژه) نشان داد که «ماشین‌حساب مصالح» و «برآوردگر هزینه» رایج‌ترین قابلیت‌های پلتفرم‌های موفق این حوزه‌اند؛ این دو قابلیت به‌صورت بومی برای بازار ایران پیاده‌سازی شد:

- **موتور محاسباتی خالص:** `src/lib/calc.ts` — توابع بدون وابستگی برای بتن (سیمان/شن/ماسه/بتن آماده)، دیوارچینی (آجر فشاری/هبلکس + ملات)، کاشی (چسب + دوغاب)، رنگ، میلگرد (فرمول قطر²÷۱۶۲)، گچ‌کاری/ملات سیمان، ایزوگام (ضریب شیب + هم‌پوشانی) و کفسازی — با ضریب پرت اجرا در همه محاسبات.
- **صفحه ماشین‌حساب‌ها** `#/calculators` — ۸ ابزار با تب RTL، دیپ‌لینک `?tool=`، نتیجه زنده با ارقام فارسی و CTA استعلام مجری.
- **برآوردگر هزینه ساخت** `#/estimator` — برآورد هر متر مربع بر پایه کیفیت/نوع/اسکلت/شهر (شاخص شهرهای آذربایجان غربی) و **تفکیک مرحله‌ای به سبک BOQ** (پی و اسکلت، سفت‌کاری، نازک‌کاری، تأسیسات، نازک‌جات، محوطه) با دامنه ±۱۲٪ — و در انتها **استعلام قیمت متصل به موتور لید**: فرم RFQ درخواست را برای بهترین پیمانکار تأییدشدهٔ همان شهر با «کد پیگیری ۶ رقمی» ثبت می‌کند (کمیسیون از نرخ مؤثر دسته «ساخت‌وساز» محاسبه می‌شود).
- JSON-LD نوع `WebApplication` + `FAQPage` برای هر دو ابزار؛ هر دو در `sitemap.xml` هم منتشر می‌شوند.

> نکته توسعه: هشدار hydration مربوط به `aria-controls="radix-_R_..."` در Sheet/Select فقط مخصوص حالت dev (تداخل شناخته‌شده Radix + React 19 در Next.js) است و در بیلد تولید رخ نمی‌دهد.

## ۵) SEO

- metadata کامل (title/description/canonical/openGraph) در `layout.tsx`
- `sitemap.ts` داینامیک — **همه گره‌های درخت ۵ سطحی × شهرها** + متخصص‌ها + مقالات — و `robots.txt`
- JSON-LD: `Organization`/`WebSite` در خانه، `LocalBusiness`+`Service`+`AggregateRating`+`Review` در پروفایل متخصص، `Product`/`ItemList` در برگه‌های تخصصی مصالح، `Service`+`hasOfferCatalog` در برگه‌های تخصصی خدمات، `ItemList` از زیرمجموعه‌ها در گره‌های میانی، `FAQPage` در برگه‌های دارای محتوا، `WebApplication` در ابزارها و برآوردگر، `BreadcrumbList` همه صفحات، `Article` در بلاگ
- محتوای یکتا: جدول `city_category_content` (intro ۳۰۰+ کلمه + ۳–۵ سؤال) برای هر «تخصص × شهر»؛ برای ترکیب‌های بدون رکورد، مولد متن تعیین‌کننده (varied, deterministic) جایش را پر می‌کند
- یک H1 در هر صفحه، فونت Vazirmatn لوکال با preload، RTL کامل با خصوصیات منطقی Tailwind

## ۶) آنچه تحویل شده (Checklist PRD)

- [x] کد کامل Next.js 16 + TS + Tailwind + shadcn/ui + RTL + Vazirmatn لوکال (`public/fonts`)
- [x] **ساختار دسته‌بندی ۵ سطحی سوپر پلتفرم** — `src/lib/taxonomy-data.ts` + helpers کلاینت/سرور + کاسکید فرم‌ها + مگا‌منو + درخت ادمین + پوشش چرخه‌ای لید
- [x] مایگریشن SQL کامل Supabase: جداول (+ `level`/`sort_order`) + ایندکس + **RLS** + تریگر امتیاز — `supabase/migrations/001_init.sql`
- [x] Seed SQL تولیدشده از درخت ۲۴۹ گره‌ای — `supabase/seed.sql` (+ `scripts/seed.ts` برای SQLite)
- [x] همه صفحات عمومی/پنل/ادمین با خواندن واقعی از دیتابیس
- [x] جریان لید + کد پیگیری + ماسک شماره + نظرات + کمیسیون + audit log
- [x] پنل ادمین: KPI، گردش کار لید، تأیید متخصص، مودریشن نظرات، **درخت دسته‌ها با CRUD ۵ سطحی**، شهرها/مقالات/تنظیمات
- [x] `sitemap.ts` ، `robots.ts` ، کامپوننت JSON-LD
- [x] **ابزارهای ساختمانی (مأموریت گیت‌هاب):** موتور محاسباتی `src/lib/calc.ts` + صفحه ۸ ماشین‌حساب `#/calculators` + برآوردگر BOQ مرحله‌ای با استعلام متصل به لید `#/estimator` + JSON-LD/WebApplication + درج در sitemap
- [x] `.env.example` با سه متغیر Supabase
- [x] صفر خطای TypeScript (`tsc --noEmit`) و صفر خطای ESLint (`bun run lint`)
- [x] تصاویر (هیرو + ۳ نمونه‌کار قبل/بعد) تولیدشده در `public/images`

## ۷) خارج از محدوده MVP (طبق PRD)

پرداخت آنلاین، اپ موبایل، چت داخلی، چندزبانه، Meilisearch/Algolia، اطلاع‌رسانی پیچیده، داشبورد تحلیلی پیشرفته.

## ۸) دارایی‌های باینری (فونت و تصاویر)

فایل‌های باینری `public/` (فونت Vazirmatn + ۱۶ تصویر) طبق سیاست **گزینهٔ C** سند [`docs/BINARY_ASSETS.md`](docs/BINARY_ASSETS.md) مدیریت می‌شوند: فونت از مخزن رسمی `rastikerdar/vazirmatn` (مجوز OFL 1.1) گرفته می‌شود و تصاویر با آپلود دستی روی گیت‌هاب تأمین می‌گردند — مسیرهای مقصد، چک‌لیست آپلود و راستی‌آزمایی در همان سند آمده است.
