# دارایی‌های باینری مخزن — سیاست، منشا و دستور بازسازی

> وضعیت: **تصمیم نهایی = گزینهٔ C (ترکیبی)** — فونت از منبع رسمی (مجوز OFL 1.1)، تصاویر با آپلود دستی روی گیت‌هاب.
> این سند بخشی از پروتکل گیت مخزن است: بدون رعایت این سیاست، کلون تازهٔ مخزن تصاویر seed و فونت برند را نخواهد داشت.

## ۱) چرا فایل‌های باینری در mirror گیت‌هاب نیستند

کانال نوشتن مخزن (MCP `push_files`) فقط متن منتقل می‌کند و محیط اجرا توکن گیت یا دسترسی مستقیم `api.github.com` ندارد (اثبات‌شده در TEST-MCP-1). بنابراین ۱۷ فایل باینری `public/` عمداً خارج از mirror مانده‌اند و طبق گزینهٔ C مدیریت می‌شوند. **کد و متن (۱۶۰ فایل) صددرصد منتقل شده‌اند.**

## ۲) فهرست دقیق ۱۷ فایل باینری

| مسیر مقصد در مخزن | نقش | منشا | روش تأمین طبق گزینهٔ C |
|---|---|---|---|
| `public/fonts/Vazirmatn-Variable.ttf` (۲۴۱KB) | فونت اصلی برند — `@font-face` در `src/app/globals.css` | پروژهٔ رسمی Vazirmatn | **منبع رسمی، نه آپلود** — بند ۳ |
| `public/images/hero.jpg` (۱۳۴۴×۷۶۸) | هیرو صفحهٔ اصلی | تولید AI با `scripts/gen-images.sh` | **آپلود دستی** بند ۴ |
| `public/images/project-kitchen-before.jpg` (۱۰۲۴²) | نمونه‌کار قبل | تولید AI | آپلود دستی |
| `public/images/project-kitchen-after.jpg` | نمونه‌کار بعد | تولید AI | آپلود دستی |
| `public/images/project-facade-before.jpg` | نمونه‌کار قبل | تولید AI | آپلود دستی |
| `public/images/project-facade-after.jpg` | نمونه‌کار بعد | تولید AI | آپلود دستی |
| `public/images/project-bathroom-before.jpg` | نمونه‌کار قبل | تولید AI | آپلود دستی |
| `public/images/project-bathroom-after.jpg` | نمونه‌کار بعد | تولید AI | آپلود دستی |
| `public/materials/cement.png` | swatch مصالح — ارجاع در `scripts/seed.ts` | placeholder طراحی | آپلود دستی |
| `public/materials/gypsum.png` | swatch مصالح | placeholder | آپلود دستی |
| `public/materials/brick.png` | swatch مصالح | placeholder | آپلود دستی |
| `public/materials/hebel.png` | swatch مصالح | placeholder | آپلود دستی |
| `public/materials/rebar.png` | swatch مصالح | placeholder | آپلود دستی |
| `public/materials/tile.png` | swatch مصالح | placeholder | آپلود دستی |
| `public/materials/travertine.png` | swatch مصالح | placeholder | آپلود دستی |
| `public/materials/sand.png` | swatch مصالح | placeholder | آپلود دستی |
| `public/materials/paint.png` | swatch مصالح | placeholder | آپلود دستی |

> `public/logo.svg` (لوگوی placeholder قدیمی sandbox) در OMEGA ∞ v2 Wave 1 حذف شد؛ جایگزین: نشان TARAZ در `public/brand/*.svg` (کپی بایت‌همسانِ `design-system/assets/brand/`).
> مسیرهای `/materials/*.png` توسط دادهٔ seed (`scripts/seed.ts`، فیلد `image`) ارجاع می‌شوند — بدون این فایل‌ها، کلون تازه کارت‌های محصول را بدون تصویر نشان می‌دهد.

## ۳) فونت — دریافت از منبع رسمی (OFL 1.1)

فونت **هرگز** به‌صورت فایل دستی آپلود نمی‌شود؛ همیشه از مخزن رسمی گرفته می‌شود تا مجوز و اصالت تضمین باشد (قانون گیت مجوزها: فونت = OFL، مجاز):

1. مخزن رسمی: `https://github.com/rastikerdar/vazirmatn` — بخش **Releases** (مجوز `OFL-1.1` در همان مخزن).
2. از آخرین Release، فایل `fonts/webfonts/Vazirmatn[wght].ttf` را بگیرید و به‌صورت:
   ```
   public/fonts/Vazirmatn-Variable.ttf
   ```
   ذخیره کنید (دقیقاً همین نام، چون `src/app/globals.css` همان را در `@font-face` می‌خواند؛ وزن‌های ۱۰۰–۹۰۰ از یک فایل متغیر تأمین می‌شود).
3. برای پیش‌بارگذاری‌های موجود در `src/app/layout.tsx` این دو فایل اختیاری هم از همان Release قابل دریافت‌اند:
   - `fonts/webfonts/Vazirmatn-Regular.woff2` → `public/fonts/Vazirmatn-Regular.woff2`
   - `fonts/webfonts/Vazirmatn-Bold.woff2` → `public/fonts/Vazirmatn-Bold.woff2`
   > **توجه (بدهی فنی ثبت‌شده):** در حال حاضر فقط `Vazirmatn-Variable.ttf` در `public/fonts` هست و دو preload مذکور بدون فایل مقصد هستند (۴۰۴ خاموش؛ رندر را نمی‌شکند چون `@font-face` از TTF متغیر استفاده می‌کند). حذف این دو preload در فاز ۴ (پاک‌سازی H) تصمیم‌گیری می‌شود.

## ۴) تصاویر — آپلود دستی روی گیت‌هاب (چک‌لیست اجرایی)

در صفحهٔ مخزن `agentbehzad/hamyarsakhteman`:

1. **Add file → Upload files** را بزنید.
2. سه پوشه را به همین مسیرهای مقصد آپلود کنید (drag & drop ساختار پوشه را حفظ می‌کند):
   - محتوای `public/images/` → مسیر `public/images/` (۷ فایل JPG)
   - محتوای `public/materials/` → مسیر `public/materials/` (۹ فایل PNG)
3. پیام کامیت پیشنهادی: `chore(assets): add binary assets (images + material swatches) per BINARY_ASSETS.md option C`
4. مستقیماً روی `main` کامیت کنید (شاخهٔ mirror همان `main` است).

### راستی‌آزمایی پس از آپلود

```bash
for f in images/hero.jpg materials/cement.png materials/brick.png; do
  curl -sI "https://raw.githubusercontent.com/agentbehzad/hamyarsakhteman/main/public/$f" | head -1
  # انتظار: HTTP/2 200
done
```

### جایگزین اتوماتیک (اگر روزی آپلود دستی ممکن نبود)

۷ تصویر JPG با همان پرامپت‌ها/ابعاد از طریق اسکریپت موجود بازتولید می‌شوند:

```bash
bash scripts/gen-images.sh   # نیازمند CLI تصویرساز همین محیط؛ پرامپت‌ها و سایزها در خود فایل
```

۹ swatch مصالح placeholder اند و با هر جایگزین هم‌نام، سایت بی‌دردسر کار می‌کند (نام فایل ثابت، محتوای بصری آزاد).

## ۵) خلاصهٔ وضعیت نهایی sync

| دسته | تعداد | وضعیت در مخزن گیت‌هاب |
|---|---|---|
| فایل‌های متنی (کد/دک/کانفیگ) | ۱۶۰ | ✅ کامل — تأییدشده با شمارش درختی |
| حذف‌شده عمداً (`.env`, `bun.lock`, `supabase/seed.sql`) | ۳ | ✅ طبق سیاست — بازتولیدپذیر |
| باینری فونت | ۱ | مستند به منبع رسمی OFL (بند ۳) |
| باینری تصاویر | ۱۶ | در انتظار آپلود دستی مالک مخزن (بند ۴) |
