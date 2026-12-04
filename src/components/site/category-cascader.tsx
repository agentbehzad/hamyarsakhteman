"use client";

// 5-level cascading category picker (بخش → شاخه → دسته → گروه خدمت → تخصص).
// Levels appear progressively; levels with a single child are auto-collapsed.
import { useMemo, useState, useEffect, useRef } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useBootstrap } from "@/components/site/bootstrap-context";
import {
  buildCategoryIndex, levelLabel, type CategoryIndex,
} from "@/lib/taxonomy";
import type { PublicCategory } from "@/lib/types";

export type CategoryCascaderProps = {
  type?: "service" | "material";
  value: string; // slug of the selected node (any level)
  onChange: (slug: string, node: PublicCategory | null) => void;
  idPrefix?: string;
  /** auto-select down when a level has exactly one option (default true) */
  autoCollapse?: boolean;
};

export function CategoryCascader({
  type, value, onChange, idPrefix = "cc", autoCollapse = true,
}: CategoryCascaderProps) {
  const { data } = useBootstrap();
  const [idx, setIdx] = useState<CategoryIndex | null>(null);
  const [picked, setPicked] = useState<PublicCategory[]>([]); // chosen chain
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    const cats = type ? data.categories.filter((c) => c.type === type) : data.categories;
    setIdx(buildCategoryIndex(cats));
  }, [data.categories, type]);

  // Re-sync picked chain when the external value changes (deep links / prefill)
  useEffect(() => {
    if (!idx || idx.bySlug.size === 0) return; // bootstrap not loaded yet — don't clear
    if (!value) { setPicked([]); return; }
    const node = idx.bySlug.get(value);
    if (!node) {
      // value belongs to another type or was removed — notify parent to clear
      setPicked([]);
      onChangeRef.current("", null);
      return;
    }
    setPicked([...(idx.ancestorsOf.get(node.id) ?? []), node]);
  }, [idx, value]);

  const chains = useMemo(() => {
    if (!idx) return [];
    const levels: PublicCategory[][] = [idx.roots];
    for (const p of picked) {
      levels.push(idx.childrenOf.get(p.id) ?? []);
    }
    return levels;
  }, [idx, picked]);

  if (!idx) return null;

  const selectAt = (levelIdx: number, slug: string) => {
    const options = chains[levelIdx];
    const node = options.find((c) => c.slug === slug) ?? null;
    const newPicked = picked.slice(0, levelIdx);
    if (node) newPicked.push(node);
    setPicked(newPicked);
    // notify the final leaf picked so far (deepest node)
    const deepest = newPicked[newPicked.length - 1] ?? null;
    onChange(deepest?.slug ?? "", deepest);
    // auto-collapse: descend automatically while a level has exactly one child
    if (autoCollapse && node) {
      let cursor = node;
      let guard = 0;
      while (guard++ < 5) {
        const kids = idx.childrenOf.get(cursor.id) ?? [];
        if (kids.length === 1) {
          cursor = kids[0];
          setPicked((p) => [...p.slice(0, newPicked.indexOf(node) + guard), cursor]);
          onChange(cursor.slug, cursor);
        } else break;
      }
    }
  };

  // Don't render anything until bootstrap arrives
  if (chains.length === 0 || chains[0].length === 0) return null;

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {chains.map((options, levelIdx) => {
        const selected = picked[levelIdx]?.slug ?? "";
        return (
          <div key={levelIdx} className={levelIdx > 1 ? "sm:col-span-2 lg:col-span-1" : ""}>
            <label
              htmlFor={`${idPrefix}-lv${levelIdx}`}
              className="mb-1.5 block text-sm font-medium"
            >
              {levelLabel(levelIdx + 1)}
              {levelIdx > 0 && <span className="text-xs text-muted-foreground"> — اختیاری تا رسیدن به تخصص</span>}
            </label>
            <Select
              value={selected}
              onValueChange={(v) => v !== "none" && selectAt(levelIdx, v)}
              disabled={levelIdx > 0 && !picked[levelIdx - 1]}
            >
              <SelectTrigger id={`${idPrefix}-lv${levelIdx}`} className="w-full">
                <SelectValue placeholder={levelIdx === 0 ? "همه بخش‌ها" : `انتخاب ${levelLabel(levelIdx + 1)}`} />
              </SelectTrigger>
              <SelectContent>
                {levelIdx > 0 && (
                  <SelectItem value="none" disabled hidden>انتخاب {levelLabel(levelIdx + 1)}</SelectItem>
                )}
                {options.map((c) => (
                  <SelectItem key={c.id} value={c.slug}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        );
      })}
    </div>
  );
}

/** Human-readable path of the selected chain, e.g. "نازک‌کاری و دکوراسیون ← بازسازی ← بازسازی منزل مسکونی" */
export function CategoryPathSummary({ slug }: { slug: string }) {
  const { data } = useBootstrap();
  const path = useMemo(() => {
    if (!slug || !data.categories.length) return "";
    const idx = buildCategoryIndex(data.categories);
    const node = idx.bySlug.get(slug);
    if (!node) return "";
    const chain = [...(idx.ancestorsOf.get(node.id) ?? []), node];
    return chain.map((c) => c.name).join(" ← ");
  }, [slug, data.categories]);
  if (!path) return null;
  return <p className="text-xs text-muted-foreground">انتخاب شما: {path}</p>;
}
