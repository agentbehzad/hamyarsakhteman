// ---------------------------------------------------------------------------
// prisma/seed.ts — REAL configuration seed (idempotent, safe to re-run).
// Populates the 5-level service/material taxonomy from the single source of
// truth (src/lib/taxonomy-data.ts), the served cities, and the key-value site
// settings. These rows are real production configuration — NOT flagged demo.
//
// Run: bun run db:seed
// Demo content (isDemo=true) lives in prisma/seed-demo.ts (D-010).
// ---------------------------------------------------------------------------

import { PrismaClient } from "@prisma/client";
import { SERVICE_TAXONOMY, MATERIAL_TAXONOMY, type TaxonomyNode } from "../src/lib/taxonomy-data";

const db = new PrismaClient();

// Cities served by the platform — Takab first, then the wider region.
const CITIES = [
  { slug: "takab", name: "تکاب", province: "آذربایجان غربی" },
  { slug: "bukan", name: "بوکان", province: "آذربایجان غربی" },
  { slug: "miandoab", name: "میاندوآب", province: "آذربایجان غربی" },
  { slug: "shahindezh", name: "شاهین‌دژ", province: "آذربایجان غربی" },
  { slug: "mahabad", name: "مهاباد", province: "آذربایجان غربی" },
  { slug: "zanjan", name: "زنجان", province: "زنجان" },
  { slug: "tabriz", name: "تبریز", province: "آذربایجان شرقی" },
  { slug: "tehran", name: "تهران", province: "تهران" },
];

const SETTINGS: Record<string, string> = {
  site_phone: "09121234567",
  site_email: "info@hamyarsakhteman.ir",
  site_instagram: "https://instagram.com/hamyarsakhteman",
  site_telegram: "https://t.me/hamyarsakhteman",
};

type FlatNode = {
  slug: string;
  name: string;
  type: "service" | "material";
  level: number;
  sortOrder: number;
  parentId: string | null;
  icon?: string;
  description?: string;
  commissionRate?: number;
};

/** Flatten a nested taxonomy tree into DB-ready rows (level + parent chain). */
function flatten(
  nodes: TaxonomyNode[],
  type: "service" | "material",
  parentId: string | null,
  level: number,
  out: FlatNode[],
): FlatNode[] {
  nodes.forEach((n, i) => {
    out.push({
      slug: n.slug,
      name: n.name,
      type,
      level,
      sortOrder: i,
      parentId,
      icon: n.icon,
      description: n.description,
      commissionRate: n.commissionRate,
    });
    if (n.children?.length) flatten(n.children, type, n.slug, level + 1, out);
  });
  return out;
}

async function main() {
  // --- cities (upsert by slug) ---
  for (const c of CITIES) {
    await db.city.upsert({ where: { slug: c.slug }, update: { name: c.name, province: c.province, isActive: true }, create: c });
  }
  console.log(`cities: ${CITIES.length} upserted`);

  // --- taxonomy (two passes: create all rows, then link parents by slug) ---
  const rows = [
    ...flatten(SERVICE_TAXONOMY, "service", null, 1, []),
    ...flatten(MATERIAL_TAXONOMY, "material", null, 1, []),
  ];
  for (const r of rows) {
    await db.category.upsert({
      where: { slug: r.slug },
      update: {
        name: r.name,
        type: r.type,
        level: r.level,
        sortOrder: r.sortOrder,
        icon: r.icon,
        description: r.description,
        commissionRate: r.commissionRate ?? 0,
        isActive: true,
      },
      create: {
        slug: r.slug,
        name: r.name,
        type: r.type,
        level: r.level,
        sortOrder: r.sortOrder,
        icon: r.icon,
        description: r.description,
        commissionRate: r.commissionRate ?? 0,
        isActive: true,
        // NOTE: parentId links in the second pass (rows must exist first;
        // flatten() tracks parent SLUGS, the DB needs parent IDs).
      },
    });
  }
  // Second pass: link parents (all rows exist by now).
  for (const r of rows.filter((x) => x.parentId)) {
    const parent = await db.category.findUnique({ where: { slug: r.parentId! }, select: { id: true } });
    if (parent) {
      await db.category.update({ where: { slug: r.slug }, data: { parentId: parent.id } });
    } else {
      console.warn(`WARN: parent ${r.parentId} not found for ${r.slug}`);
    }
  }
  console.log(`taxonomy: ${rows.length} nodes upserted (service ${rows.filter((r) => r.type === "service").length}, material ${rows.filter((r) => r.type === "material").length})`);

  // --- settings (upsert by key) ---
  for (const [key, value] of Object.entries(SETTINGS)) {
    await db.setting.upsert({ where: { key }, update: { value }, create: { key, value } });
  }
  console.log(`settings: ${Object.keys(SETTINGS).length} upserted`);

  const [cities, cats] = await Promise.all([db.city.count(), db.category.count()]);
  console.log(`DONE — cities=${cities}, categories=${cats}`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => db.$disconnect());
