# نقشه راه اجرایی (IMPLEMENTATION ROADMAP)

> مأموریت OMEGA — همیارساختمان · وضعیت: فاز ۸ کامل شد

## جدول فازها

| فاز | محتوا | معیار پذیرش کلیدی | وضعیت |
|---|---|---|---|
| ۱. ممیزی مخزن و محصول | نقشه معماری، feature map، سفرها، RLS، backlog، اسناد docs/ | گزارش کامل + توقف برای تأیید | ✅ کامل شد |
| ۲. تحقیق سیستم طراحی | بررسی مخازن گیت‌هاب (shadcn/ui، radix-ui، originui، RTL-first DS، توکن‌ها) + جدول امتیاز (≥20/25) + مجوزها | جدول مقایسه + تصمیم الگوها | ✅ کامل شد |
| ۳. پایه توکن | `design-system/{tokens.json,tokens.css,MASTER.md,README.md}` | کنتراست AA + بدون تغییر UI اپ | ✅ کامل شد |
| ۴. مهاجرت توکن | globals.css + حذف tailwind.config لگاسی + حذف hex هاردکد + فونت ۹۰۰ + حذف ignoreBuildErrors | tsc/lint صفر + رگرسیون بصری | ✅ کامل شد |
| ۵. استانداردسازی primitives | Button/Input/Dialog/Card/Table/… | رفتار Radix حفظ؛ a11y | ✅ کامل شد |
| ۶. بازطراحی عمومی | خانه (گالری اعتماد)، ایندکس، پورتفولیو، بلاگ + HeadManager SEO + sitemap بازار + Product schema | Visual Delta 1440/768/375 + معیارهای SEO_AUDIT | ✅ کامل شد |
| ۷. داشبورد و ادمین | Workspace + Control Room | منطق کسب‌وکار و authz دست‌نخورده | ✅ کامل شد |
| ۸. موشن/RTL/a11y | reveal 12px/400ms، logical properties، WCAG 2.2 AA | prefers-reduced-motion؛ کیبورد کامل | ✅ کامل شد |
| ۹. امنیت/کارایی | C1/C2، مهاجرت 002 جداول بازار + RLS، rate limit، کوکی نشست، حذف ignoreBuildErrors-پوشش | چک‌لیست امنیت + اثر سنجیده‌شده | ⏳ |
| ۱۰. اعتبارسنجی نهایی | رگرسیون کامل + گزارش‌های نهایی | QA_CHECKLIST همه ✅ | ⏳ |

## قواعد ثابت

- **حفظ عملکرد**: هیچ مسیر/مدل/authz بدون نقشه مهاجرت تغییر نمی‌کند؛ SPA + هش‌روت حفظ می‌شود (بازنویسی به routeهای واقعی فقط با نقشه redirect مستند).
- **GitHub**: مخزن راه‌دور پس از ساخت دستی توسط کاربر متصل می‌شود (MCP مجوز create-repo ندارد)؛ تا آن‌ها commit محلی per-task + گزارش SHA.
- **سندباکس**: build ممنوع → `bunx tsc --noEmit` + `bun run lint` پس از هر تسک؛ Agent Browser برای verify تعاملی (دسکتاپ 1280 + موبایل 375).
- **داده**: هیچ عدد جعلی در UI؛ همه متریک‌ها از `/api/bootstrap` و DB واقعی.
- **لایسه‌بندی**: API route (نه server action) · z-ai-web-dev-sdk فقط backend.
