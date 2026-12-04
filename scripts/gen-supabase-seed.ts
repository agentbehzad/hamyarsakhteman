/**
 * Generates supabase/seed.sql from the seeded SQLite database.
 * Run: bun scripts/gen-supabase-seed.ts
 */
import { PrismaClient } from "@prisma/client";
import { writeFileSync } from "fs";

const db = new PrismaClient();

const q = (s: string) => `'${s.replace(/'/g, "''")}'`;
const jq = (s: string) => `'${JSON.stringify(JSON.parse(s)).replace(/'/g, "''")}'::jsonb`;

async function main() {
  const [cities, categories, settings, posts, ccc] = await Promise.all([
    db.city.findMany({ orderBy: { slug: "asc" } }),
    db.category.findMany({ orderBy: { id: "asc" } }),
    db.setting.findMany({ orderBy: { key: "asc" } }),
    db.post.findMany({ orderBy: { slug: "asc" } }),
    db.cityCategoryContent.findMany({ orderBy: { categorySlug: "asc" } }),
  ]);

  let out = `-- ============================================================================
-- Hamyar Sakhteman — Supabase seed data (generated from the sandbox seed)
-- Run AFTER supabase/migrations/001_init.sql
-- Demo pros/projects/leads/reviews are created through the app UI (/register-pro)
-- in production because they reference auth.users. Static content is below.
-- ============================================================================

-- ---------------------------------------------------------------- cities
`;
  for (const c of cities) {
    out += `insert into cities (slug, name, province, is_active) values (${q(c.slug)}, ${q(c.name)}, ${q(c.province)}, ${c.isActive}) on conflict (slug) do nothing;\n`;
  }

  out += `\n-- ---------------------------------------------------------------- categories\n`;
  for (const c of categories) {
    out += `insert into categories (slug, name, type, icon, description, commission_rate, is_active) values (${q(c.slug)}, ${q(c.name)}, ${q(c.type)}, ${c.icon ? q(c.icon) : "null"}, ${c.description ? q(c.description) : "null"}, ${c.commissionRate}, ${c.isActive}) on conflict (slug) do nothing;\n`;
  }

  out += `\n-- ---------------------------------------------------------------- settings\n`;
  for (const s of settings) {
    out += `insert into settings (key, value) values (${q(s.key)}, ${q(String(s.value))}::jsonb) on conflict (key) do nothing;\n`;
  }

  out += `\n-- ---------------------------------------------------------------- blog posts (published)\n`;
  for (const p of posts) {
    const keywords = JSON.parse(p.keywordsJson || "[]");
    out += `insert into posts (slug, title, excerpt, content_mdx, cover_image, category, keywords, seo_title, seo_description, published, published_at)
values (${q(p.slug)}, ${q(p.title)}, ${q(p.excerpt)}, $$mdx${p.content}mdx$$, ${p.coverImage ? q(p.coverImage) : "null"}, ${q(p.category)}, array[${keywords.map((k: string) => q(k)).join(", ")}]::text[], ${p.seoTitle ? q(p.seoTitle) : "null"}, ${p.seoDescription ? q(p.seoDescription) : "null"}, true, now())
on conflict (slug) do nothing;\n\n`;
  }

  out += `\n-- ---------------------------------------------------------------- unique category x city SEO content\n`;
  for (const row of ccc) {
    out += `insert into city_category_content (category_slug, city_slug, intro, faq)
values (${q(row.categorySlug)}, ${q(row.citySlug)}, ${q(row.intro)}, ${jq(row.faqJson)})
on conflict (category_slug, city_slug) do nothing;\n\n`;
  }

  out += `\n-- ---------------------------------------------------------------- sample pro template (production: use /register-pro + admin verification)
-- begin;
--   -- 1) create the auth user in Supabase Auth (dashboard or admin API), then:
--   insert into profiles (id, role, full_name, phone, city_id)
--     select '<auth-user-uuid>', 'pro', 'کریم دلیری', '09144120011', id from cities where slug='takab';
--   insert into pros (user_id, type, category_id, title, slug, bio, city_id, address, phone, whatsapp, verified, verification_notes)
--     select '<auth-user-uuid>', 'service', id, 'بازسازی‌سازان تکاب', 'bazsazi-sazan-takab', '...', (select id from cities where slug='takab'), 'تکاب، خیابان امام', '09144120011', '09144120011', true, 'مدارک بررسی شد'
--     from categories where slug='bazsazi';
-- commit;
`;
  writeFileSync("supabase/seed.sql", out, "utf8");
  console.log(`Wrote supabase/seed.sql (${out.length} chars)`);
}

main().finally(() => db.$disconnect());
