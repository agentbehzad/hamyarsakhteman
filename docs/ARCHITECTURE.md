# معماری همیارساختمان (ARCHITECTURE)

> نسخه ۱.۰ — فاز ۱ ممیزی OMEGA · مبتنی بر بازرسی مستقیم سورس (بدون اتکا به README)

## ۱. نمای کلی

| لایه | فناوری واقعی (تأییدشده از سورس) |
|---|---|
| Framework | Next.js 16.1.1 (App Router) + React 19 + TypeScript 5 · Bun |
| رندر | تک‌صفحه SPA — تنها یک route واقعی: `src/app/page.tsx` → `AppShell` |
| مسیریابی | Hash-router داخلی (`src/lib/router.tsx` با `useSyncExternalStore`) |
| SEO Deep-link | `src/proxy.ts` هر مسیر بدون نقطه را به `/` بازنویسی می‌کند؛ سپس `adoptDeepPath` مسیر را به‌عنوان route اولیه هش می‌گیرد |
| استایل | Tailwind CSS 4 (`@theme inline` در `globals.css`) + shadcn/ui (~۴۴ کامپوننت در `src/components/ui`) |
| داده — سندباکس | Prisma 6 + SQLite (`db/custom.db`) · کلاینت: `@/lib/db` |
| داده — تولید | `supabase/migrations/001_init.sql` (Postgres + RLS + trigger) + `seed.sql` |
| احراز هویت | OTP سفارشی (`api/auth`) + Bearer token در localStorage — production: Supabase Auth |
| State | Zustand (`cart-store` با persist) · Bootstrap Context · `useFetch` hook |
| اعتبارسنجی | zod (فقط مسیرهای نوشتن: auth/leads/inquiries/register-pro) |

## ۲. جریان داده و لایه‌بندی

```
Browser (/#/route)
  │  api helper (Bearer از localStorage)         cart: zustand persist
  ▼
Caddy (سندباکس) ──► Next.js Server
  │  proxy.ts: rewrite هر path بدون نقطه به "/"
  ▼
AppShell = AuthProvider → BootstrapProvider → Header/Router/Footer
  │                                          │
  │ GET /api/bootstrap (یک‌بار)               │ useRoute() → view map
  ▼                                          ▼
cities · categories(5 سطح) · stats ·    ۱۶+ view در src/components/site/views
featuredPros · recentPosts · projects
  ▼
Route Handler API (۱۵ مسیر) → Prisma → SQLite
```

## ۳. مدل داده (۱۴ مدل Prisma)

- **City** (۵ شهر فعال) و **Category** — تاکسونومی یکپارچه ۵سطحی (`type` = service|material از ریشه ارث می‌رسد؛ `commissionRate` صریح در سطح ۲، عمیق‌ترها از پدر ارث می‌برند)
- **Profile** (role: user|pro|admin) ↔ **Pro** (type, slug, verified, ratingAvg/Count, plan)
- **Lead** — trackingCode ۶رقمی یکتا، commissionAmount/Paid، status (new|contacted|won|lost)
- **Review** — فقط به Lead متصل = «خرید تأییدشده»؛ `isApproved` برای مودریشن
- **Project** — نمونه‌کار قبل/بعد + گالری JSON
- **Post** — بلاگ با فیلدهای SEO اختصاصی
- **MaterialProduct / MaterialInquiry** — بازار مصالح: محصول per-seller + استعلام خرید (= lead با کد `M######`)
- **CityCategoryContent** — اینترو و FAQ یکتای SEO برای هر ترکیب دسته×شهر
- **Setting / AuditLog / Session**

## ۴. مپ نماها (`src/components/site/views/`)

| مسیر | فایل | هدف تبدیل |
|---|---|---|
| `/` | home.tsx | CTA ثبت درخواست + جذب متخصص |
| `/services/**`، `/materials/**` | services.tsx (ServicesHub + CategoryTreePage) | لندینگ SEO دسته×شهر |
| `/market`، `/market/product/[slug]` | market.tsx | استعلام مصالح (بدون پرداخت) |
| `/cart` | cart.tsx | سبد → استعلام per-seller |
| `/pros`، `/pros/[slug]` | pros.tsx / pro-profile.tsx | درخواست تماس |
| `/projects/[id]` | projects.tsx | اعتماد (شواهد اجرا) |
| `/blog/**` | blog.tsx | ترافیک ارگانیک |
| `/calculators`، `/estimator` | calculators.tsx / estimator.tsx | تعامل + SEO |
| `/request`، `/register-pro`، `/login` | static.tsx / register-pro.tsx / login.tsx | کانورژن دوطرفه |
| `/dashboard/**` | dashboard-user.tsx / dashboard-pro.tsx | حفظ کاربر |
| `/admin/**` | admin.tsx (۱۷۰۷ خط) | کنترل‌روم |

## ۵. قراردادها و الگوهای پذیرفته‌شده

- **API client**: `src/lib/api.ts` — fetch + Bearer؛ خطاها با پیام فارسی throw می‌شوند
- **fetch hook**: `src/components/site/use-fetch.ts` برای GETهای view
- **رویداد cross-view**: `window.dispatchEvent(new Event("hs-admin-mutate"))` → AdminPanel فوراً stats را reload می‌کند (الگوی قابل استفاده برای بازار مصالح)
- **toast**: sonner (top-center, rtl)
- **برچسب/رنگ وضعیت‌ها**: STATUS_LABELS/STATUS_COLORS در `src/lib/constants.ts`
- **فرمت‌دهی**: `src/lib/format.ts` — `faNum` + «تومان» با Intl fa-IR

## ۶. تفاوت‌های سندباکس ↔ تولید

| موضوع | سندباکس | تولید (Supabase) |
|---|---|---|
| DB | SQLite/Prisma | Postgres + RLS (۱۱ جدول) + trigger |
| Auth | OTP درون‌حافظه‌ای + کد در پاسخ API | Supabase Auth (magic link/OTP) |
| توکن | localStorage | نشست Supabase (cookie) |
| فایل | `public/images`, `public/materials` (محلی) | Storage: `verification-docs` (خصوصی) + `portfolio` (عمومی) |
| Seed | `scripts/seed.ts` → Prisma | `supabase/seed.sql` |

## ۷. محدودیت‌های سندباکس (قابل مذاکره نیست)

- پورت ۳۰۰۰ تنها؛ `bun run build` ممنوع (dev-server فقط) → جایگزین: `bunx tsc --noEmit` + `bun run lint`
- z-ai-web-dev-sdk فقط backend؛ مسیرهای API با path نسبی
