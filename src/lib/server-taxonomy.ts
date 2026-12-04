// Server-side taxonomy helpers — load all categories once, build the tree,
// resolve subtrees and effective commissions for API routes.
import { db } from "@/lib/db";
import type { Category } from "@prisma/client";
export type ServerCategory = Pick<
  Category,
  "id" | "slug" | "name" | "type" | "parentId" | "level" | "sortOrder" | "commissionRate" | "isActive"
>;

export type ServerTaxonomy = {
  all: ServerCategory[];
  byId: Map<string, ServerCategory>;
  bySlug: Map<string, ServerCategory>;
  childrenOf: Map<string, ServerCategory[]>;
  descendantsOf: Map<string, ServerCategory[]>;
};

let cache: { taxonomy: ServerTaxonomy; at: number } | null = null;
const TTL_MS = 60_000; // local in-memory cache, invalidated on reseed by TTL

export async function loadTaxonomy(includeInactive = false): Promise<ServerTaxonomy> {
  if (!includeInactive && cache && Date.now() - cache.at < TTL_MS) return cache.taxonomy;

  const rows = await db.category.findMany({
    ...(includeInactive ? {} : { where: { isActive: true } }),
    select: {
      id: true, slug: true, name: true, type: true, parentId: true,
      level: true, sortOrder: true, commissionRate: true, isActive: true,
    },
  });

  const byId = new Map<string, ServerCategory>();
  const bySlug = new Map<string, ServerCategory>();
  const childrenOf = new Map<string, ServerCategory[]>();
  for (const r of rows) {
    byId.set(r.id, r);
    bySlug.set(r.slug, r);
    if (r.parentId) {
      const arr = childrenOf.get(r.parentId) ?? [];
      arr.push(r);
      childrenOf.set(r.parentId, arr);
    }
  }
  for (const arr of childrenOf.values()) {
    arr.sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, "fa"));
  }

  const descendantsOf = new Map<string, ServerCategory[]>();
  const computeDesc = (id: string, seen: Set<string>): ServerCategory[] => {
    if (descendantsOf.has(id)) return descendantsOf.get(id)!;
    seen.add(id);
    const out: ServerCategory[] = [];
    for (const ch of childrenOf.get(id) ?? []) {
      out.push(ch);
      if (!seen.has(ch.id)) out.push(...computeDesc(ch.id, seen));
    }
    seen.delete(id);
    descendantsOf.set(id, out);
    return out;
  };
  for (const r of rows) computeDesc(r.id, new Set());

  const taxonomy: ServerTaxonomy = { all: rows, byId, bySlug, childrenOf, descendantsOf };
  if (!includeInactive) cache = { taxonomy, at: Date.now() };
  return taxonomy;
}

/** Subtree ids (self + all descendants). */
export function subtreeIds(tx: ServerTaxonomy, id: string): string[] {
  const ids = [id];
  for (const d of tx.descendantsOf.get(id) ?? []) ids.push(d.id);
  return ids;
}

/** Effective commission: nearest explicit commissionRate on the ancestor chain. */
export function effectiveCommission(tx: ServerTaxonomy, id: string): number {
  let cur = tx.byId.get(id);
  const seen = new Set<string>();
  while (cur && !seen.has(cur.id)) {
    seen.add(cur.id);
    if (cur.commissionRate > 0) return cur.commissionRate;
    cur = cur.parentId ? tx.byId.get(cur.parentId) : undefined;
  }
  return 0;
}

/** Walk to the root and return its type ('service' | 'material'); null if unknown. */
export function rootType(tx: ServerTaxonomy, id: string): string | null {
  let cur = tx.byId.get(id);
  const seen = new Set<string>();
  while (cur) {
    seen.add(cur.id);
    if (!cur.parentId) return cur.type;
    const next = tx.byId.get(cur.parentId);
    if (!next || seen.has(next.id)) return cur.type;
    cur = next;
  }
  return null;
}

/** Level of a node (1..5) — trust the stored level, clamped defensively. */
export function clampLevel(n: number): number {
  return Math.max(1, Math.min(5, n));
}

// ---------------------------------------------------------------- coverage
let proCatCache: { map: Map<string, number>; at: number } | null = null;

/** Verified+active pro count per categoryId (short in-memory cache). */
export async function proCountsByCategory(): Promise<Map<string, number>> {
  if (proCatCache && Date.now() - proCatCache.at < TTL_MS) return proCatCache.map;
  const groups = await db.pro.groupBy({
    by: ["categoryId"],
    where: { verified: true, isActive: true },
    _count: true,
  });
  const map = new Map<string, number>();
  for (const g of groups) map.set(g.categoryId, g._count);
  proCatCache = { map, at: Date.now() };
  return map;
}

/**
 * Coverage ids for a category node: its own subtree, expanded upward to the
 * nearest ancestor branch that actually has pros when the node's subtree is
 * empty. This is the 5-level taxonomy rollup — a pro registered at a branch
 * (e.g. «بازسازی») serves every deeper node under it (e.g. a level-5 specialty).
 */
export async function coverageIds(tx: ServerTaxonomy, id: string): Promise<string[]> {
  const counts = await proCountsByCategory();
  const hasProsIn = (nodeId: string) => {
    for (const cid of subtreeIds(tx, nodeId)) {
      if ((counts.get(cid) ?? 0) > 0) return true;
    }
    return false;
  };
  // chain from the node up to its root
  const chain: ServerCategory[] = [];
  let cur = tx.byId.get(id);
  const seen = new Set<string>();
  while (cur && !seen.has(cur.id)) {
    seen.add(cur.id);
    chain.push(cur);
    cur = cur.parentId ? tx.byId.get(cur.parentId) : undefined;
  }
  for (const node of chain) {
    if (hasProsIn(node.id)) return subtreeIds(tx, node.id);
  }
  return subtreeIds(tx, id);
}
