/**
 * Generates the categories section of supabase/seed.sql from the single-source
 * taxonomy (src/lib/taxonomy-data.ts) and splices it into the file.
 * Run: bun scripts/gen-category-sql.ts
 *
 * Parent references use slug sub-selects so the script is idempotent
 * (on conflict (slug) do nothing) and independent of generated UUIDs.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { SERVICE_TAXONOMY, MATERIAL_TAXONOMY, type TaxonomyNode } from "../src/lib/taxonomy-data";

const SEED_PATH = "supabase/seed.sql";

const q = (s: string) => `'${s.replace(/'/g, "''")}'`;

const lines: string[] = [];
lines.push("-- ---------------------------------------------------------------- categories");
lines.push("-- 5-level unified taxonomy generated from src/lib/taxonomy-data.ts — DO NOT hand-edit.");
lines.push("delete from categories;");

function emit(node: TaxonomyNode, type: "service" | "material", parentSlug: string | null, level: number, order: number) {
  const cols = "(slug, name, type, parent_id, level, sort_order, icon, description, commission_rate, is_active)";
  const parentExpr = parentSlug ? `(select id from categories where slug = ${q(parentSlug)})` : "null";
  const icon = node.icon ? q(node.icon) : "null";
  const desc = node.description ? q(node.description) : "null";
  const commission = node.commissionRate ?? 0;
  lines.push(
    `insert into categories ${cols} select ${q(node.slug)}, ${q(node.name)}, ${q(type)}, ${parentExpr}, ${level}, ${order}, ${icon}, ${desc}, ${commission}, true where not exists (select 1 from categories where slug = ${q(node.slug)});`
  );
  (node.children ?? []).forEach((ch, i) => emit(ch, type, node.slug, level + 1, i));
}

SERVICE_TAXONOMY.forEach((n, i) => emit(n, "service", null, 1, i));
MATERIAL_TAXONOMY.forEach((n, i) => emit(n, "material", null, 1, i));

const block = lines.join("\n") + "\n";

// Splice: replace everything between the "-- ------ categories" header and the
// "-- ------ settings" header.
const src = readFileSync(SEED_PATH, "utf8");
const start = src.indexOf("-- ---------------------------------------------------------------- categories");
const end = src.indexOf("-- ---------------------------------------------------------------- settings");
if (start === -1 || end === -1) {
  console.error("markers not found in seed.sql");
  process.exit(1);
}
const next = src.slice(0, start) + block + "\n" + src.slice(end);
writeFileSync(SEED_PATH, next);

let count = 0;
const countNodes = (nodes: TaxonomyNode[]) => nodes.reduce((s, n) => s + 1 + countNodes(n.children ?? []), 0);
count = countNodes(SERVICE_TAXONOMY) + countNodes(MATERIAL_TAXONOMY);
console.log(`seed.sql categories section regenerated: ${count} nodes`);
