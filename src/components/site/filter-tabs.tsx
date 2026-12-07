"use client";

// ---------------------------------------------------------------------------
// FilterTabs — Wave 2 tranche 2 shared segmented-filter pattern ("tabs").
// Keyboard-accessible single-select filter built on the Radix Tabs primitive
// (roving tabindex, arrow keys, RTL via DirectionProvider). Used where a
// dropdown hides the available options behind a click — a visible segmented
// control reads faster and matches the TARAZ flat-grid aesthetic.
// ---------------------------------------------------------------------------

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export type FilterTabOption = {
  value: string;
  label: string;
};

export type FilterTabsProps = {
  value: string;
  onValueChange: (value: string) => void;
  options: FilterTabOption[];
  ariaLabel: string;
  className?: string;
};

export function FilterTabs({ value, onValueChange, options, ariaLabel, className }: FilterTabsProps) {
  return (
    <Tabs value={value} onValueChange={onValueChange}>
      <TabsList className={className} aria-label={ariaLabel}>
        {options.map((o) => (
          <TabsTrigger key={o.value} value={o.value}>
            {o.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
