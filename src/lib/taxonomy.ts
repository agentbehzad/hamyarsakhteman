// Client-side taxonomy helpers — build a 5-level category index from the
// flat list returned by /api/bootstrap. Pure functions, no DB access.
import type { PublicCategory, CategoryCount } from "./types";

export type CategoryIndex = {
  byId: Map<string, PublicCategory>;
  bySlug: Map<string, PublicCategory>;
  roots: PublicCategory[]; // level-1 nodes, sorted
  childrenOf: Map<string, PublicCategory[]>; // parentId -> children
  descendantsOf: Map<string, PublicCategory[]>; // id -> ALL descendants (any depth)
  ancestorsOf: Map<string, PublicCategory[]>; // id -> chain from L1 down to direct parent
};

const LEVEL_LABELS = ["", "بخش", "شاخه", "دسته", "گروه خدمت", "تخصص"];

export function levelLabel(level: number): string {
  return LEVEL_LABELS[level] ?? "";
}

/** Build the tree index. O(n) with memoized descendant/ancestor chains. */
export function buildCategoryIndex(categories: PublicCategory[]): CategoryIndex {
  const byId = new Map<string, PublicCategory>();
  const bySlug = new Map<string, PublicCategory>();
  const childrenOf = new Map<string, PublicCategory[]>();
  for (const c of categories) {
    byId.set(c.id, c);
    bySlug.set(c.slug, c);
    if (c.parentId) {
      const arr = childrenOf.get(c.parentId) ?? [];
      arr.push(c);
      childrenOf.set(c.parentId, arr);
    }
  }
  for (const arr of childrenOf.values()) {
    arr.sort((a, b) => a.order - b.order || a.name.localeCompare(b.name, "fa"));
  }

  // descendants (memoized)
  const descendantsOf = new Map<string, PublicCategory[]>();
  const computeDesc = (id: string, seen: Set<string>): PublicCategory[] => {
    if (descendantsOf.has(id)) return descendantsOf.get(id)!;
    seen.add(id);
    const out: PublicCategory[] = [];
    for (const ch of childrenOf.get(id) ?? []) {
      out.push(ch);
      if (!seen.has(ch.id)) out.push(...computeDesc(ch.id, seen));
    }
    seen.delete(id);
    descendantsOf.set(id, out);
    return out;
  };
  for (const c of categories) computeDesc(c.id, new Set());

  // ancestors chain (from L1 down to direct parent, memoized)
  const ancestorsOf = new Map<string, PublicCategory[]>();
  const computeAnc = (id: string): PublicCategory[] => {
    if (ancestorsOf.has(id)) return ancestorsOf.get(id)!;
    const node = byId.get(id);
    const out: PublicCategory[] = [];
    if (node?.parentId) {
      out.push(...computeAnc(node.parentId), byId.get(node.parentId)!);
    }
    ancestorsOf.set(id, out);
    return out;
  };
  for (const c of categories) computeAnc(c.id);

  const roots = categories.filter((c) => !c.parentId);
  roots.sort((a, b) => a.order - b.order || a.name.localeCompare(b.name, "fa"));

  return { byId, bySlug, roots, childrenOf, descendantsOf, ancestorsOf };
}

/** Build the canonical public path of a node, e.g. "nazokkari/bazsazi/bazsazi-manzel". */
export function categoryPath(idx: CategoryIndex, cat: PublicCategory): string {
  const anc = idx.ancestorsOf.get(cat.id) ?? [];
  return [...anc.map((a) => a.slug), cat.slug].join("/");
}

/** URL of a category page: /services/<path> or /materials/<path>, plus optional city. */
export function categoryHref(
  cat: PublicCategory,
  opts?: { city?: string | null; idx?: CategoryIndex }
): string {
  const base = cat.type === "material" ? "/materials" : "/services";
  const path = opts?.idx ? categoryPath(opts.idx, cat) : cat.slug;
  const qs = opts?.city ? `?city=${opts.city}` : "";
  return `${base}/${path}${qs}`;
}

/** Resolve a slug-path (segments after the base) to the deepest matching node. */
export function resolveCategoryPath(
  idx: CategoryIndex,
  segments: string[]
): { node: PublicCategory | null; consumed: number } {
  let cur: PublicCategory | null = null;
  let consumed = 0;
  for (const seg of segments) {
    const candidates = cur
      ? (idx.childrenOf.get(cur.id) ?? [])
      : idx.roots;
    const next = candidates.find((c) => c.slug === seg);
    if (!next) break;
    cur = next;
    consumed += 1;
  }
  return { node: cur, consumed };
}

/** All descendant ids + self — for subtree filtering. */
export function subtreeIds(idx: CategoryIndex, cat: PublicCategory): string[] {
  const ids = [cat.id];
  for (const d of idx.descendantsOf.get(cat.id) ?? []) ids.push(d.id);
  return ids;
}

/** Roll up direct pro counts into subtree totals. */
export function subtreeProCount(
  idx: CategoryIndex,
  cat: PublicCategory,
  directCounts: Map<string, number>
): number {
  let total = directCounts.get(cat.id) ?? 0;
  for (const d of idx.descendantsOf.get(cat.id) ?? []) {
    total += directCounts.get(d.id) ?? 0;
  }
  return total;
}

/** Effective commission: walk up to the nearest node with an explicit rate. */
export function effectiveCommission(idx: CategoryIndex, cat: PublicCategory): number {
  let cur: PublicCategory | null = cat;
  while (cur) {
    if (cur.commissionRate > 0) return cur.commissionRate;
    cur = cur.parentId ? idx.byId.get(cur.parentId) ?? null : null;
  }
  return 0;
}

/** Full breadcrumb labels of a node, excluding itself. */
export function categoryAncestors(idx: CategoryIndex, cat: PublicCategory): PublicCategory[] {
  return idx.ancestorsOf.get(cat.id) ?? [];
}

/** Deep-link friendly label: "خدمات" or "مصالح" base titles. */
export function typeBaseTitle(type: "service" | "material"): string {
  return type === "material" ? "مصالح ساختمانی" : "خدمات ساختمانی";
}

export function typeBase(type: "service" | "material"): "/services" | "/materials" {
  return type === "material" ? "/materials" : "/services";
}

/** Re-export for convenience. */
export type { CategoryCount };
