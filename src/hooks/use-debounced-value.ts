"use client";

// ---------------------------------------------------------------------------
// useDebouncedValue — Wave 2 tranche 2 shared pattern.
// Delays propagation of a fast-changing value (search input) so downstream
// effects (API fetches) run at most once per delay window. Used by the
// command palette's live search; kept dependency-free and generic.
// ---------------------------------------------------------------------------

import { useEffect, useState } from "react";

export function useDebouncedValue<T>(value: T, delayMs = 250): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(t);
  }, [value, delayMs]);

  return debounced;
}
