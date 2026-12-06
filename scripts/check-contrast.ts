/**
 * Design-token gate — WCAG AA text contrast + tokens↔CSS sync.
 * Run: bun run check:contrast
 * Exit codes: 0 = pass, 1 = failure (sync mismatch or text-contrast failure).
 *
 * Level policy:
 *   - AA-normal (≥4.5) and AA-large (≥3.0) text pairs are HARD gates.
 *   - non-text pairs (borders/inputs) are WARNINGS — AA closure landed in
 *     Phase 8 (all ≥3.0); WARN level remains as a regression guard.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  COLORS,
  CONTRAST_PAIRS,
  CONTRAST_REQUIREMENTS,
  RADIUS,
  type ContrastPair,
} from "../src/design/tokens";

const ROOT = join(import.meta.dir, "..");
const CSS_PATH = join(ROOT, "src/app/globals.css");

// ── WCAG relative luminance & contrast ratio ────────────────────────────────────

function srgbToLinear(channel: number): number {
  const c = channel / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function luminance(hex: string): number {
  const m = hex.trim().match(/^#([0-9a-f]{6})$/i);
  if (!m) throw new Error(`unsupported color: ${hex}`);
  const n = parseInt(m[1], 16);
  const r = (n >> 16) & 0xff;
  const g = (n >> 8) & 0xff;
  const b = n & 0xff;
  return (
    0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b)
  );
}

function contrastRatio(fg: string, bg: string): number {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  const [hi, lo] = l1 >= l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}

// ── Parse globals.css :root and .dark blocks ────────────────────────────────────

function parseCssVars(css: string, selector: string): Record<string, string> {
  const re = new RegExp(`${selector}\\s*\\{([\\s\\S]*?)\\n\\}`);
  const block = css.match(re)?.[1];
  if (!block) throw new Error(`selector "${selector}" not found in globals.css`);
  const vars: Record<string, string> = {};
  for (const line of block.split("\n")) {
    const m = line.match(/^\\s*(--[\\w-]+)\\s*:\s*([^;]+);/);
    if (!m) continue;
    const value = m[2]
      .replace(/\\/\*[\\s\\S]*?\\*\//g, "")
      .trim()
      .toLowerCase();
    vars[m[1]] = value;
  }
  return vars;
}

const css = readFileSync(CSS_PATH, "utf8");
const cssLight = parseCssVars(css, ":root");
const cssDark = parseCssVars(css, "\\.dark");

// ── Gate 1: tokens.ts ↔ globals.css sync ────────────────────────────────────

let syncFailures = 0;

function checkSync(mode: "light" | "dark", cssVars: Record<string, string>): void {
  for (const [key, value] of Object.entries(COLORS[mode])) {
    const varName = `--${key}`;
    const cssValue = cssVars[varName];
    if (cssValue === undefined) {
      console.error(`✗ SYNC ${mode}/${key}: var ${varName} missing in globals.css`);
      syncFailures++;
      continue;
    }
    if (cssValue !== value.toLowerCase()) {
      console.error(
        `✗ SYNC ${mode}/${key}: tokens.ts=${value} ≠ globals.css=${cssValue}`,
      );
      syncFailures++;
    }
  }
}

checkSync("light", cssLight);
checkSync("dark", cssDark);

// radius sync (single source: RADIUS.base)
if ((cssLight["--radius"] ?? "") !== RADIUS.base) {
  console.error(
    `✗ SYNC radius: tokens.ts=${RADIUS.base} ≠ globals.css=${cssLight["--radius"] ?? "missing"}`,
  );
  syncFailures++;
}

// ── Gate 2: WCAG contrast ───────────────────────────────────────────────────

interface Row {
  pair: ContrastPair;
  ratio: number;
  required: number;
  verdict: "PASS" | "FAIL" | "WARN";
}

const rows: Row[] = [];
let hardFailures = 0;
let warnings = 0;

for (const pair of CONTRAST_PAIRS) {
  const palette = COLORS[pair.mode];
  const fg = palette[pair.fg];
  const bg = palette[pair.bg];
  if (!fg || !bg) {
    console.error(`✗ TOKENS missing for pair ${pair.fg}/${pair.bg} (${pair.mode})`);
    hardFailures++;
    continue;
  }
  const ratio = contrastRatio(fg, bg);
  const required = CONTRAST_REQUIREMENTS[pair.level];
  let verdict: Row["verdict"];
  if (pair.level === "non-text") {
    verdict = ratio >= required ? "PASS" : "WARN";
  } else {
    verdict = ratio >= required ? "PASS" : "FAIL";
  }
  if (verdict === "FAIL") hardFailures++;
  if (verdict === "WARN") warnings++;
  rows.push({ pair, ratio, required, verdict });
}

// ── Report ──────────────────────────────────────────────────────────────────

console.log("== tokens ↔ globals.css sync ==");
console.log(
  syncFailures === 0
    ? "  ✓ all token values match CSS (light + dark + radius)"
    : `  ✗ ${syncFailures} sync mismatch(es)`,
);

console.log("\n== WCAG contrast audit ==");
console.log(
  "mode  fg/bg".padEnd(46) + "ratio  req   verdict  where",
);
for (const r of rows) {
  const label = `${r.pair.mode}  ${r.pair.fg} / ${r.pair.bg}`.padEnd(46);
  const ratio = r.ratio.toFixed(2).padEnd(7);
  const req = r.required.toFixed(1).padEnd(6);
  const icon = r.verdict === "PASS" ? "✓" : r.verdict === "FAIL" ? "✗" : "!";
  console.log(`${label}${ratio}${req}${icon} ${r.verdict.padEnd(8)} ${r.pair.where}`);
}

console.log(
  `\nSummary: ${rows.filter((r) => r.verdict === "PASS").length} pass · ` +
    `${warnings} warn (non-text) · ` +
    `${hardFailures} fail · sync failures: ${syncFailures}`,
);

if (hardFailures > 0 || syncFailures > 0) {
  console.error("\nGATE FAILED — fix values or update tokens.ts deliberately.");
  process.exit(1);
}
console.log("\nGATE PASSED");
