// ---------------------------------------------------------------------------
// prisma/seed-demo.ts — DEMO content seed (idempotent; D-010).
// Populates sellers, marketplace products, blog posts, portfolio projects and
// reviews with `isDemo: true`. Public APIs EXCLUDE isDemo rows in production
// builds (NODE_ENV === "production"), and this script refuses to run in
// production outright — demo data must never reach a real deployment.
//
// Run: bun run db:seed:demo   (after `bun run db:seed`)
// ---------------------------------------------------------------------------

import { PrismaClient } from "@prisma/client";

if (process.env.NODE_ENV === "production") {
  console.error("REFUSED: seed-demo cannot run in production (D-010 — isDemo rows never ship).");
  process.exit(1);
}

const db = new PrismaClient();

type DemoPro = {
  email: string;
  fullName: string;
  type: "service" | "material";
  categorySlug: string;
  title: string;
  slug: string;
  bio: string;
  citySlug: string;
  address: string;
  phone: string;
  plan: "free" | "pro";
};

const DEMO_PROS: DemoPro[] = [
  {
    email: "demo-material-1@hamyar.local",
    fullName: "رضا قلی‌زاده (دمو)",
    type: "material",
    categorySlug: "seman-o-gach",
    title: "بازرگانی مصالح تکاب (نمونه)",
    slug: "demo-material-takab",
    bio: "فروشگاه نمونه برای نمایش بازار مصالح؛ سیمان، گچ، آجر و میلگرد با قیمت روز.",
    citySlug: "takab",
    address: "تکاب، جاده بوکان، بازار مصالح",
    phone: "09120000001",
    plan: "pro",
  },
  {
    email: "demo-material-2@hamyar.local",
    fullName: "سعید محمدی (دمو)",
    type: "material",
    categorySlug: "kashi-masale",
    title: "مصالح ساختمانی همیار (نمونه)",
    slug: "demo-material-hamyar",
    bio: "نمونه‌فروشنده دوم؛ کاشی و سرامیک و ماسه و شن.",
    citySlug: "miandoab",
    address: "میاندوآب، خیابان امام، مصالح‌فروشی",
    phone: "09120000002",
    plan: "free",
  },
  {
    email: "demo-service-1@hamyar.local",
    fullName: "علی احمدی (دمو)",
    type: "service",
    categorySlug: "sakhtesaz-maskuni",
    title: "پیمانکاری احمدی ساخت (نمونه)",
    slug: "demo-service-ahmadi",
    bio: "پیمانکار نمونه برای نمایش فهرست متخصصان؛ اسکلت و پی‌ریزی.",
    citySlug: "takab",
    address: "تکاب، خیابان امام",
    phone: "09120000003",
    plan: "pro",
  },
  {
    email: "demo-service-2@hamyar.local",
    fullName: "حسین کریمی (دمو)",
    type: "service",
    categorySlug: "bazsazi",
    title: "بازسازی کریمی (نمونه)",
    slug: "demo-service-karimi",
    bio: "نمونه‌پیمانکار بازسازی آشپزخانه و سرویس بهداشتی.",
    citySlug: "bukan",
    address: "بوکان، بلوار ولیعصر",
    phone: "09120000004",
    plan: "free",
  },
];

// Material products — categorySlug must exist in the MATERIAL taxonomy.
const DEMO_PRODUCTS = [
  { slug: "demo-cement-tip2-50kg", title: "سیمان تیپ ۲ خاکستری ۵۰ کیلویی", price: 92000, unit: "کیلوگرم", minOrder: 50, stock: 1200, brand: "سیمان بوکان", categorySlug: "seman-tip-2", seller: "demo-material-takab", city: "takab", description: "سیمان تیپ ۲ برای فونداسیون و بتن‌ریزی در فضای باز؛ تولید روز." },
  { slug: "demo-cement-white-25kg", title: "سیمان سفید ۲۵ کیلویی", price: 148000, unit: "کیلوگرم", minOrder: 25, stock: 400, brand: "سیمان تهران", categorySlug: "seman-sefid", seller: "demo-material-takab", city: "takab", description: "سیمان سفید برای نما و کارهای تزئینی." },
  { slug: "demo-gach-sefidkari-40kg", title: "گچ سفیدکاری ۴۰ کیلویی", price: 61000, unit: "کیلوگرم", minOrder: 40, stock: 900, brand: "گچ تیکاب", categorySlug: "gach-sefidkari", seller: "demo-material-takab", city: "takab", description: "گچ سفید پخته؛ مناسب سفیدکاری داخلی." },
  { slug: "demo-ajor-nasuz", title: "آجر نسوز دیوارچینی ۱۰ سانتی", price: 8500, unit: "عدد", minOrder: 500, stock: 24000, brand: "کارگاه آجر تکاب", categorySlug: "ajor-nasuz", seller: "demo-material-takab", city: "takab", description: "آجر نسوز برای تیغه‌چینی و دیوارچینی داخلی." },
  { slug: "demo-buluk-sifali-20", title: "بلوک سفالی ۲۰ سانتی", price: 22000, unit: "عدد", minOrder: 200, stock: 8000, brand: "بلوک میاندوآب", categorySlug: "buluk-anva", seller: "demo-material-hamyar", city: "miandoab", description: "بلوک سفالی سبک برای دیوار باربر." },
  { slug: "demo-milgard-a3-16", title: "میلگرد آجدار A3 قطر ۱۶ — شاخه ۱۲ متری", price: 218000, unit: "شاخه", minOrder: 10, stock: 350, brand: "فولاد اهواز", categorySlug: "milgard-a3", seller: "demo-material-takab", city: "takab", description: "میلگرد A3 ذوب‌آهن؛ وزن استاندارد، تحویل کارگاهی." },
  { slug: "demo-kashi-divar-25x40", title: "کاشی دیوار ۲۵×۴۰ بدنه‌سوز", price: 78000, unit: "متر مربع", minOrder: 10, stock: 600, brand: "کاشی مرجان", categorySlug: "kashi-masale-divar", seller: "demo-material-hamyar", city: "miandoab", description: "کاشی دیوار با لعاب مقاوم رطوبت؛ مناسب سرویس و آشپزخانه." },
  { slug: "demo-sang-marmaryt-40x40", title: "سنگ مرمریت ۴۰×۴۰ براق", price: 420000, unit: "متر مربع", minOrder: 8, stock: 220, brand: "سنگ تبریز", categorySlug: "sang-masale-marmaryt", seller: "demo-material-hamyar", city: "miandoab", description: "کفسازی سنگ مرمریت؛ صیقل براق، ضخامت ۱۵ میلی‌متر." },
  { slug: "demo-maseh-shoste", title: "ماسه شسته بکاری", price: 320000, unit: "متر مکعب", minOrder: 2, stock: 90, brand: "معدن سیمینه‌رود", categorySlug: "maseh-shoste", seller: "demo-material-takab", city: "takab", description: "ماسه شسته برای ملات بتن و بکاری." },
  { slug: "demo-izugam-2laye", title: "ایزوگام دو لایه ۴ میلی", price: 560000, unit: "رول ۱۰ متری", minOrder: 1, stock: 45, brand: "ایزوگام دوزدو", categorySlug: "rang-masale-izugam", seller: "demo-material-hamyar", city: "miandoab", description: "ایزوگام دو لایه با قیر اصلاح‌شده؛ گارانتی ۵ سال." },
];

const DEMO_POSTS = [
  {
    slug: "demo-hazine-sakht-1405",
    title: "هزینه ساخت متری ۱۴۰۵ چقدر است؟ (نمونه)",
    excerpt: "راهنمای نمونه برای برآورد هزینه ساخت هر متر زیربنا؛ اقلام اصلی و سهم هر مرحله.",
    category: "هزینه ساخت",
    content: "# هزینه ساخت متری\n\nاین متن نمونه است. اقلام اصلی هزینه ساخت شامل پی، اسکلت، سفت‌کاری، نازک‌کاری و تأسیسات است.\n\n- پی و فونداسیون: حدود ۱۵٪\n- اسکلت: حدود ۲۵٪\n- سفت‌کاری: حدود ۲۰٪\n- نازک‌کاری: حدود ۳۰٪\n- تأسیسات: حدود ۱۰٪\n",
    keywords: ["هزینه ساخت", "برآورد", "متری"],
  },
  {
    slug: "demo-siman-tip-ha",
    title: "تفاوت سیمان تیپ ۱ و تیپ ۲ و پوزولانی (نمونه)",
    excerpt: "کدام سیمان برای فونداسیون، دیوارچینی و نازک‌کاری مناسب است؟ راهنمای کوتاه انتخاب.",
    category: "مصالح",
    content: "# تیپ‌های سیمان\n\nمتن نمونه. تیپ ۲ برای فضای باز و پرهیز از ترک حرارتی مناسب است؛ پوزولانی برای ملات.\n",
    keywords: ["سیمان", "تیپ ۲", "پوزولانی"],
  },
  {
    slug: "demo-entekhab-kashi-hamam",
    title: "انتخاب کاشی حمام؛ از لعاب تا ضدلغزش (نمونه)",
    excerpt: "چهار معیار برای انتخاب کاشی حمام: جذب آب، ضدلغزش، ابعاد و درز اجرایی.",
    category: "راهنمای خرید",
    content: "# کاشی حمام\n\nمتن نمونه. برای کف حمام، کاشی ضدلغزش با جذب آب کم ضروری است.\n",
    keywords: ["کاشی", "حمام", "ضدلغزش"],
  },
  {
    slug: "demo-pirizi-va-goudabardi",
    title: "پی‌ریزی و گودبرداری در زمین‌های شیبدار (نمونه)",
    excerpt: "از آزمایش خاک تا فونداسیون نوار و رابتس‌بندی؛ مراحل پی‌ریزی به زبان ساده.",
    category: "اجرای ساختمان",
    content: "# پی‌ریزی\n\nمتن نمونه. نخستین گام، آزمایش خاک است؛ سپس نقشه فونداسیون بر اساس گزارش ژوتکنیک.\n",
    keywords: ["پی‌ریزی", "گودبرداری", "فونداسیون"],
  },
];

const DEMO_PROJECTS = [
  {
    proSlug: "demo-service-karimi",
    title: "بازسازی کامل آشپزخانه ۱۲ متری (نمونه)",
    description: "نمونه پروژه: تخریب کابینت قدیمی، کاشی دیوار و کف، نصب کابینت MDF و روشنایی.",
    categorySlug: "bazsazi-ashpazkhane",
    citySlug: "bukan",
  },
  {
    proSlug: "demo-service-ahmadi",
    title: "ساخت اسکلت فلزی ۳ طبقه مسکونی (نمونه)",
    description: "نمونه پروژه: گودبرداری، فونداسیون و اسکلت فلزی ۳ طبقه با سقف تیرچه‌بلوک.",
    categorySlug: "sakhtesaz-esklet-flzi",
    citySlug: "takab",
  },
];

async function main() {
  // --- cities/settings must exist first (db:seed) ---
  const takab = await db.city.findUnique({ where: { slug: "takab" } });
  if (!takab) throw new Error("Cities missing — run `bun run db:seed` first.");
  const cat = (slug: string) => db.category.findUnique({ where: { slug } });

  // --- demo pros (each with its own demo profile user) ---
  const proIds: Record<string, string> = {};
  for (const p of DEMO_PROS) {
    const profile = await db.profile.upsert({
      where: { email: p.email },
      update: { fullName: p.fullName, role: "pro" },
      create: { email: p.email, fullName: p.fullName, role: "pro" },
    });
    const category = await cat(p.categorySlug);
    if (!category) throw new Error(`Category ${p.categorySlug} missing — run db:seed first.`);
    const city = await db.city.findUnique({ where: { slug: p.citySlug } });
    if (!city) throw new Error(`City ${p.citySlug} missing.`);
    const pro = await db.pro.upsert({
      where: { slug: p.slug },
      update: {
        type: p.type, categoryId: category.id, cityId: city.id, title: p.title,
        bio: p.bio, address: p.address, phone: p.phone, verified: true,
        verificationNotes: "Demo seller — flagged isDemo (D-010)", plan: p.plan, isDemo: true,
      },
      create: {
        userId: profile.id, type: p.type, categoryId: category.id, title: p.title,
        slug: p.slug, bio: p.bio, cityId: city.id, address: p.address, phone: p.phone,
        verified: true, verificationNotes: "Demo seller — flagged isDemo (D-010)",
        plan: p.plan, isDemo: true,
      },
    });
    proIds[p.slug] = pro.id;
  }
  console.log(`demo pros: ${DEMO_PROS.length}`);

  // --- demo material products ---
  for (const pr of DEMO_PRODUCTS) {
    const category = await cat(pr.categorySlug);
    if (!category) { console.warn(`WARN: product category ${pr.categorySlug} missing — skipped ${pr.slug}`); continue; }
    const sellerId = proIds[pr.seller];
    const city = await db.city.findUnique({ where: { slug: pr.city } });
    if (!sellerId || !city) { console.warn(`WARN: seller/city missing for ${pr.slug}`); continue; }
    await db.materialProduct.upsert({
      where: { slug: pr.slug },
      update: { title: pr.title, price: pr.price, isDemo: true, isActive: true },
      create: {
        slug: pr.slug, title: pr.title, description: pr.description, price: pr.price,
        unit: pr.unit, minOrder: pr.minOrder, stock: pr.stock, brand: pr.brand,
        isActive: true, isDemo: true, sellerId, categoryId: category.id, cityId: city.id,
      },
    });
  }
  console.log(`demo products: ${DEMO_PRODUCTS.length}`);

  // --- demo posts ---
  const now = new Date();
  for (const [i, po] of DEMO_POSTS.entries()) {
    await db.post.upsert({
      where: { slug: po.slug },
      update: { title: po.title, excerpt: po.excerpt, isDemo: true, published: true },
      create: {
        slug: po.slug, title: po.title, excerpt: po.excerpt, content: po.content,
        category: po.category, keywordsJson: JSON.stringify(po.keywords),
        published: true, publishedAt: new Date(now.getTime() - i * 86400_000),
        isDemo: true,
        seoTitle: `${po.title} | همیارساختمان`,
        seoDescription: po.excerpt,
      },
    });
  }
  console.log(`demo posts: ${DEMO_POSTS.length}`);

  // --- demo projects ---
  for (const pj of DEMO_PROJECTS) {
    const proId = proIds[pj.proSlug];
    const category = await cat(pj.categorySlug);
    const city = await db.city.findUnique({ where: { slug: pj.citySlug } });
    if (!proId || !category || !city) { console.warn(`WARN: project refs missing — skipped ${pj.title}`); continue; }
    const existing = await db.project.findFirst({ where: { title: pj.title, proId } });
    if (existing) {
      await db.project.update({ where: { id: existing.id }, data: { isDemo: true } });
    } else {
      await db.project.create({
        data: {
          proId, title: pj.title, description: pj.description,
          categoryId: category.id, cityId: city.id, isPublished: true, isDemo: true,
        },
      });
    }
  }
  console.log(`demo projects: ${DEMO_PROJECTS.length}`);

  // --- demo reviews (on the first service pro) ---
  const reviewer = await db.profile.upsert({
    where: { email: "demo-reviewer@hamyar.local" },
    update: { role: "user" },
    create: { email: "demo-reviewer@hamyar.local", fullName: "کارفرمای نمونه", role: "user" },
  });
  const targetProId = proIds["demo-service-ahmadi"];
  if (targetProId) {
    const existing = await db.review.findFirst({ where: { proId: targetProId, userId: reviewer.id, comment: { contains: "نمونه" } } });
    if (!existing) {
      await db.review.create({
        data: {
          proId: targetProId, userId: reviewer.id, rating: 5,
          comment: "همکاری نمونه برای نمایش سیستم نظرات؛ کارفرمای واقعی نیست (D-010).",
          isApproved: true, isDemo: true,
        },
      });
      const agg = await db.review.aggregate({ where: { proId: targetProId, isApproved: true }, _avg: { rating: true }, _count: { rating: true } });
      await db.pro.update({ where: { id: targetProId }, data: { ratingAvg: agg._avg.rating ?? 0, ratingCount: agg._count.rating } });
    }
  }
  console.log("demo reviews: 1");

  const [mp, pro, post, proj] = await Promise.all([
    db.materialProduct.count(), db.pro.count(), db.post.count(), db.project.count(),
  ]);
  console.log(`DONE — products=${mp}, pros=${pro}, posts=${post}, projects=${proj}`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => db.$disconnect());
