/**
 * DTCG export — emits design tokens in the W3C Design Tokens Community
 * Group format (design-tokens/community-group, verified in Phase 2).
 * Run: bun run tokens:export   →  writes docs/design-tokens.dtcg.json
 * Purpose: designer handoff (Figma Tokens Studio / Style Dictionary can
 * consume this file directly). Not used at runtime.
 */

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  BRAND,
  CHARTS,
  COLORS,
  ELEVATION,
  MOTION,
  RADIUS,
  TYPOGRAPHY,
} from "../src/design/tokens";

const ROOT = join(import.meta.dir, "..");

interface DtcgNode {
  $value?: unknown;
  $type?: string;
  $description?: string;
  [key: string]: unknown;
}

function colorSet(
  mode: "light" | "dark",
  description: string,
): DtcgNode {
  const node: DtcgNode = { $description: description };
  for (const [k, v] of Object.entries(COLORS[mode])) {
    node[k] = { $value: v, $type: "color" };
  }
  return node;
}

const tokens: DtcgNode = {
  $description:
    "HamyarSakhteman design tokens — exported from src/design/tokens.ts (single source of truth). Phase 3 OMEGA.",
};

tokens.color = {
  light: colorSet("light", "Light theme — mirrors globals.css :root"),
  dark: colorSet("dark", "Dark theme — mirrors globals.css .dark"),
  brand: {
    $description: "Brand anchors for marketing surfaces and metadata",
    primary: { $value: BRAND.primary, $type: "color" },
    accent: { $value: BRAND.accent, $type: "color" },
    deep: { $value: BRAND.deep, $type: "color" },
    themeColor: { $value: BRAND.themeColor, $type: "color" },
  },
  chart: {
    $description: "Data-series colors for recharts (SVG fills, not text)",
    series: Object.fromEntries(
      Object.entries(CHARTS.series).map(([k, v]) => [k, { $value: v, $type: "color" }]),
    ),
    neutral: Object.fromEntries(
      Object.entries(CHARTS.neutral).map(([k, v]) => [k, { $value: v, $type: "color" }]),
    ),
  },
};

tokens.dimension = {
  radius: {
    $description: "Base corner radius; derived steps live in globals.css @theme",
    base: { $value: RADIUS.base, $type: "dimension" },
  },
};

tokens.fontFamily = {
  sans: { $value: ["Vazirmatn", "Tahoma", "Arial", "sans-serif"], $type: "fontFamily" },
};

tokens.fontWeight = {
  regular: { $value: TYPOGRAPHY.weights.regular, $type: "fontWeight" },
  medium: { $value: TYPOGRAPHY.weights.medium, $type: "fontWeight" },
  bold: { $value: TYPOGRAPHY.weights.bold, $type: "fontWeight" },
  black: { $value: TYPOGRAPHY.weights.black, $type: "fontWeight" },
};

tokens.duration = {
  fast: { $value: MOTION.duration.fast, $type: "duration" },
  base: { $value: MOTION.duration.base, $type: "duration" },
  slow: { $value: MOTION.duration.slow, $type: "duration" },
};

tokens.shadow = {
  soft: { $value: ELEVATION.soft, $type: "shadow" },
  softLg: { $value: ELEVATION.softLg, $type: "shadow" },
  cta: { $value: ELEVATION.cta, $type: "shadow" },
};

const out = JSON.stringify(tokens, null, 2) + "\n";
const dest = join(ROOT, "docs/design-tokens.dtcg.json");
writeFileSync(dest, out, "utf8");
console.log(`✓ wrote ${dest} (${out.length} bytes)`);
