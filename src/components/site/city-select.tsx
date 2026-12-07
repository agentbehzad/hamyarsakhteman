"use client";

// ---------------------------------------------------------------------------
// CitySelect — Wave 2 tranche 2 shared location-selector pattern.
// Single source of the city dropdown across listing pages (market, pros) and
// the request flow. Cities come from the bootstrap context (no per-page
// fetching); RTL-safe via the global DirectionProvider; labeled triggers for
// WCAG 2.2 AA. includeAll=false turns it into a required single-choice field
// (request flow), true gives the "همه شهرها" filter option (listings).
// ---------------------------------------------------------------------------

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useBootstrap } from "./bootstrap-context";

export type CitySelectProps = {
  value: string;
  onValueChange: (slug: string) => void;
  id?: string;
  className?: string;
  ariaLabel?: string;
  /** When true (default) an "همه شهرها" option with value "all" is prepended. */
  includeAll?: boolean;
  allLabel?: string;
  placeholder?: string;
  disabled?: boolean;
};

export function CitySelect({
  value,
  onValueChange,
  id,
  className,
  ariaLabel = "انتخاب شهر",
  includeAll = true,
  allLabel = "همه شهرها",
  placeholder = "شهر",
  disabled = false,
}: CitySelectProps) {
  const { data } = useBootstrap();

  return (
    <Select value={value} onValueChange={onValueChange} disabled={disabled}>
      <SelectTrigger id={id} className={className} aria-label={ariaLabel}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {includeAll && <SelectItem value="all">{allLabel}</SelectItem>}
        {data.cities.map((c) => (
          <SelectItem key={c.id} value={c.slug}>{c.name}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
