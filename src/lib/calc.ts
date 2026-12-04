// ------------------------------------------------------------------
// Construction calculation engine — pure, framework-free functions.
// Inspired by the open-source construction calculator libraries
// (concrete, masonry, tile, paint, rebar, plaster, insulation, BOQ
// cost estimation). All quantities include a sensible waste factor
// and Iranian construction practice. Units are metric; money in Toman.
// ------------------------------------------------------------------

import { toFa } from "./format";

export type Quantity = {
  label: string;
  amount: number;
  unit: string;
  hint?: string;
};

const clamp = (n: number, min: number) => (Number.isFinite(n) && n > min ? n : 0);

// ------------------------------------------------------------------ concrete

export type ConcreteInput = {
  lengthM: number;
  widthM: number;
  heightM: number;
  readyMix: boolean;
  wastePct?: number;
};

export function concreteCalc(input: ConcreteInput): Quantity[] {
  const raw = clamp(input.lengthM, 0) * clamp(input.widthM, 0) * clamp(input.heightM, 0);
  const vol = raw * (1 + (input.wastePct ?? 5) / 100);
  if (vol <= 0) return [];

  const rows: Quantity[] = [
    { label: "حجم بتن مورد نیاز", amount: vol, unit: "متر مکعب", hint: `شامل ${toFa(input.wastePct ?? 5)}٪ پرت اجرا` },
  ];

  if (input.readyMix) {
    rows.push({
      label: "بتن آماده سفارش‌دادنی",
      amount: Math.ceil(vol),
      unit: "متر مکعب",
      hint: "با کارخانه بتن آماده هماهنگ کنید؛ هر تراک میکسر حدود ۷ متر مکعب",
    });
    return rows;
  }

  return [
    ...rows,
    { label: "سیمان", amount: Math.ceil((vol * 350) / 50), unit: "کیسه ۵۰ کیلوگرمی", hint: "مخلوط ۳۵۰ کیلوگرم سیمان در هر متر مکعب" },
    { label: "شن درشت", amount: Math.round(vol * 0.9), unit: "متر مکعب" },
    { label: "ماسه", amount: Math.round(vol * 0.45), unit: "متر مکعب" },
    { label: "آب تقریبی", amount: Math.round(vol * 180), unit: "لیتر" },
  ];
}

// ------------------------------------------------------------------ masonry

export type BrickTypeId = "feshari-10" | "feshari-20" | "heblex-20" | "heblex-15";

export const BRICK_TYPES: { id: BrickTypeId; label: string; perM2: number; mortarPerM2: number }[] = [
  { id: "feshari-10", label: "آجر فشاری ۱۰ سانتی", perM2: 55, mortarPerM2: 0.022 },
  { id: "feshari-20", label: "آجر فشاری ۲۰ سانتی", perM2: 110, mortarPerM2: 0.033 },
  { id: "heblex-20", label: "بلوک هبلکس ۲۰ سانتی", perM2: 8.3, mortarPerM2: 0.02 },
  { id: "heblex-15", label: "بلوک هبلکس ۱۵ سانتی", perM2: 11.1, mortarPerM2: 0.018 },
];

export type MasonryInput = {
  lengthM: number;
  heightM: number;
  openingsM2: number;
  typeId: BrickTypeId;
  wastePct?: number;
};

export function masonryCalc(input: MasonryInput): Quantity[] {
  const area = clamp(input.lengthM, 0) * clamp(input.heightM, 0) - clamp(input.openingsM2, 0);
  if (area <= 0) return [];
  const type = BRICK_TYPES.find((t) => t.id === input.typeId) ?? BRICK_TYPES[0];
  const waste = 1 + (input.wastePct ?? 5) / 100;

  return [
    { label: "مساحت دیوار", amount: Math.round(area * 100) / 100, unit: "متر مربع", hint: "بعد از کسر درب و پنجره" },
    { label: type.label, amount: Math.ceil(area * type.perM2 * waste), unit: "عدد" },
    { label: "ملات مورتار", amount: Math.round(area * type.mortarPerM2 * 100) / 100, unit: "متر مکعب", hint: "سیمان + ماسه، نسبت ۱ به ۴" },
    { label: "سیمان ملات", amount: Math.ceil(area * type.mortarPerM2 * 330), unit: "کیلوگرم" },
  ];
}

// ------------------------------------------------------------------ tile

export type TileInput = {
  areaM2: number;
  tileWcm: number;
  tileHcm: number;
  jointMm: number;
  wastePct?: number;
};

export function tileCalc(input: TileInput): Quantity[] {
  const area = clamp(input.areaM2, 0);
  const w = clamp(input.tileWcm, 0) / 100;
  const h = clamp(input.tileHcm, 0) / 100;
  if (area <= 0 || w * h <= 0) return [];
  const waste = 1 + (input.wastePct ?? 10) / 100;

  const tiles = Math.ceil((area * waste) / (w * h));
  const adhesiveKg = area * 4; // thin-set ~ 4 kg/m²
  const groutKg = area * clamp(input.jointMm, 0) * 0.2; // ~0.2 kg/m² per mm joint

  return [
    { label: "کاشی یا سرامیک", amount: tiles, unit: "عدد", hint: `شامل ${toFa(input.wastePct ?? 10)}٪ پرت برش` },
    { label: "تعداد کارتن (دست‌نخورده)", amount: Math.ceil(tiles / 10), unit: "کارتن", hint: "بر اساس ۱۰ عدد در هر کارتن" },
    { label: "چسب کاشی", amount: Math.ceil(adhesiveKg), unit: "کیلوگرم", hint: `${toFa(Math.ceil(adhesiveKg / 20))} کیسه ۲۰ کیلوگرمی` },
    { label: "دوغاب بندکشی", amount: Math.ceil(groutKg), unit: "کیلوگرم" },
  ];
}

// ------------------------------------------------------------------ paint

export type PaintInput = {
  perimeterM: number;
  heightM: number;
  openingsM2: number;
  coats: number;
  coverageM2PerL?: number;
};

export function paintCalc(input: PaintInput): Quantity[] {
  const area = clamp(input.perimeterM, 0) * clamp(input.heightM, 0) - clamp(input.openingsM2, 0);
  if (area <= 0) return [];
  const coats = clamp(input.coats, 1) || 2;
  const coverage = clamp(input.coverageM2PerL ?? 10, 0.1);

  const liters = (area * coats) / coverage;
  return [
    { label: "مساحت قابل رنگ", amount: Math.round(area * 100) / 100, unit: "متر مربع" },
    { label: `رنگ مورد نیاز (${toFa(coats)} دست)`, amount: Math.ceil(liters), unit: "لیتر", hint: `پوشش‌دهی حدود ${toFa(coverage)} متر مربع در لیتر` },
    { label: "کن گالن", amount: Math.ceil(liters / 4), unit: "گالن ۴ لیتری" },
    { label: "سیلر یا آستر", amount: Math.ceil(area / coverage), unit: "لیتر", hint: "یک دست آستر قبل از رنگ اصلی" },
  ];
}

// ------------------------------------------------------------------ rebar

export type RebarInput = {
  diameterMm: number;
  lengthM: number;
  count: number;
  pricePerKg?: number;
};

/** Weight per meter of ribbed rebar: d²/162 (kg/m). */
export function rebarUnitKgPerM(diameterMm: number): number {
  return Math.round(((diameterMm * diameterMm) / 162) * 1000) / 1000;
}

export function rebarCalc(input: RebarInput): Quantity[] {
  const d = clamp(input.diameterMm, 0);
  const unit = rebarUnitKgPerM(d);
  if (unit <= 0) return [];
  const len = clamp(input.lengthM, 0);
  const count = Math.floor(clamp(input.count, 0));
  const totalKg = unit * len * count;

  const rows: Quantity[] = [
    { label: "وزن هر متر", amount: unit, unit: "کیلوگرم بر متر", hint: "فرمول استاندارد قوطی: قطر² تقسیم بر ۱۶۲" },
    { label: `میلگرد ${toFa(d)} سایز`, amount: Math.round(totalKg), unit: "کیلوگرم", hint: `${toFa(count)} شاخه ${toFa(len)} متری` },
  ];
  if (input.pricePerKg && input.pricePerKg > 0) {
    rows.push({ label: "برآورد قیمت آهن‌آلات", amount: Math.round((totalKg * input.pricePerKg) / 1e6) / 100, unit: "میلیون تومان", hint: "بدون احتساب هزینه برش و حمل" });
  }
  return rows;
}

// ------------------------------------------------------------------ plaster

export type PlasterKind = "gach-khak" | "cement-sand";

export type PlasterInput = {
  areaM2: number;
  thicknessMm: number;
  kind: PlasterKind;
};

export function plasterCalc(input: PlasterInput): Quantity[] {
  const area = clamp(input.areaM2, 0);
  const t = clamp(input.thicknessMm, 0);
  if (area <= 0 || t <= 0) return [];
  const tCm = t / 10;

  if (input.kind === "gach-khak") {
    return [
      { label: "گچ ساختمانی", amount: Math.ceil(area * tCm * 8.5), unit: "کیلوگرم", hint: "حدود ۸.۵ کیلوگرم در هر متر مربع برای هر سانتی‌متر ضخامت" },
      { label: "خاک (ماسه بادی)", amount: Math.ceil(area * tCm * 20), unit: "کیلوگرم" },
      { label: "حجم کل گچ و خاک", amount: Math.round(area * (t / 1000) * 100) / 100, unit: "متر مکعب" },
    ];
  }

  const mortarM3 = area * (t / 1000) * 1.1; // +10% waste
  return [
    { label: "حجم ملات مورد نیاز", amount: Math.round(mortarM3 * 100) / 100, unit: "متر مکعب", hint: "نسبت ملات ۱ سیمان به ۴ ماسه" },
    { label: "سیمان", amount: Math.ceil(mortarM3 * 330), unit: "کیلوگرم", hint: `${toFa(Math.ceil((mortarM3 * 330) / 50))} کیسه ۵۰ کیلوگرمی` },
    { label: "ماسه", amount: Math.ceil(mortarM3 * 1300), unit: "کیلوگرم" },
  ];
}

// ------------------------------------------------------------------ insulation (isogam)

export type IsogamSlope = "flat" | "mid" | "steep";

export const ISOGAM_SLOPES: { id: IsogamSlope; label: string; factor: number }[] = [
  { id: "flat", label: "پشت‌بام صاف (تا ۱۰٪ شیب)", factor: 1.15 },
  { id: "mid", label: "شیب متوسط (۱۰ تا ۲۰٪)", factor: 1.25 },
  { id: "steep", label: "شیب تند (بیش از ۲۰٪)", factor: 1.35 },
];

export type IsogamInput = {
  areaM2: number;
  slopeId: IsogamSlope;
};

export function isogamCalc(input: IsogamInput): Quantity[] {
  const area = clamp(input.areaM2, 0);
  if (area <= 0) return [];
  const slope = ISOGAM_SLOPES.find((s) => s.id === input.slopeId) ?? ISOGAM_SLOPES[0];
  const covered = area * slope.factor;

  return [
    { label: "مساحت ایزوگام‌کاری", amount: Math.round(covered) , unit: "متر مربع", hint: "با احتساب هم‌پوشانی و پرت شیب" },
    { label: "رول ایزوگام", amount: Math.ceil(covered / 10), unit: "رول ۱۰ متری", hint: "هر رول ۱۰ متر طول و ۱ متر عرض" },
    { label: "قیر و پرایمر", amount: Math.ceil(area * 0.8), unit: "کیلوگرم", hint: "پرایمر روی سطح پیش از اجرا" },
  ];
}

// ------------------------------------------------------------------ gravel / sub-base

export type GravelInput = {
  lengthM: number;
  widthM: number;
  thicknessCm: number;
  wastePct?: number;
};

export function gravelCalc(input: GravelInput): Quantity[] {
  const vol = clamp(input.lengthM, 0) * clamp(input.widthM, 0) * (clamp(input.thicknessCm, 0) / 100);
  if (vol <= 0) return [];
  const withWaste = vol * (1 + (input.wastePct ?? 5) / 100);
  const tons = withWaste * 1.6;

  return [
    { label: "حجم بستر (شن و خاک‌نرم)", amount: Math.round(withWaste * 100) / 100, unit: "متر مکعب" },
    { label: "وزن تقریبی", amount: Math.round(tons), unit: "تن", hint: "چگالی تقریبی ۱.۶ تن بر متر مکعب" },
    { label: "کمپرسی ۱۰ تنی", amount: Math.ceil(tons / 10), unit: "سرویس" },
  ];
}

// ------------------------------------------------------------------ cost estimator (BOQ-lite)

export type EstimateOption = { id: string; label: string; factor: number };

export const EST_QUALITIES: EstimateOption[] = [
  { id: "economic", label: "اقتصادی", factor: 0.75 },
  { id: "standard", label: "استاندارد", factor: 1 },
  { id: "luxury", label: "لوکس", factor: 1.4 },
];

export const EST_TYPES: EstimateOption[] = [
  { id: "residential", label: "مسکونی", factor: 1 },
  { id: "office", label: "اداری", factor: 1.05 },
  { id: "commercial", label: "تجاری", factor: 1.12 },
  { id: "villa", label: "ویلایی", factor: 1.15 },
];

export const EST_STRUCTURES: EstimateOption[] = [
  { id: "metal", label: "اسکلت فلزی", factor: 1 },
  { id: "concrete", label: "اسکلت بتنی", factor: 1.08 },
];

/** City cost index for West Azerbaijan (Takab baseline). */
export const EST_CITY_FACTORS: Record<string, number> = {
  takab: 0.92,
  miandoab: 0.95,
  mahabad: 0.94,
  bukan: 0.95,
  urmia: 1,
};

/** Bill-of-quantities style phase split (fractions sum to 1). */
export const EST_PHASES: { id: string; label: string; pct: number }[] = [
  { id: "foundation", label: "پی‌ریزی، گودبرداری و اسکلت", pct: 0.3 },
  { id: "saft-kari", label: "سفت‌کاری (دیوار، ملات، سقف)", pct: 0.2 },
  { id: "nazok-kari", label: "نازک‌کاری (کاشی، گچ، رنگ، کف)", pct: 0.25 },
  { id: "tasisat", label: "تأسیسات مکانیکی و برقی", pct: 0.15 },
  { id: "doors", label: "درب، پنجره و نازک‌جات", pct: 0.07 },
  { id: "yard", label: "محوطه‌سازی", pct: 0.03 },
];

const BASE_PER_M2 = 24_000_000; // Toman/m² — standard residential, metal frame, Takab

export type EstimateResult = {
  perM2: number;
  total: number;
  min: number;
  max: number;
  phases: { id: string; label: string; pct: number; amount: number; min: number; max: number }[];
};

export type EstimateInput = {
  areaM2: number;
  qualityId: string;
  typeId: string;
  structureId: string;
  citySlug: string;
};

const optFactor = (list: EstimateOption[], id: string) => list.find((o) => o.id === id)?.factor ?? 1;

export function estimateCost(input: EstimateInput): EstimateResult {
  const area = clamp(input.areaM2, 0);
  const cityF = EST_CITY_FACTORS[input.citySlug] ?? 1;
  const factor =
    optFactor(EST_QUALITIES, input.qualityId) *
    optFactor(EST_TYPES, input.typeId) *
    optFactor(EST_STRUCTURES, input.structureId) *
    cityF;

  const perM2 = Math.round(BASE_PER_M2 * factor);
  const total = perM2 * area;

  return {
    perM2,
    total,
    min: Math.round(total * 0.88),
    max: Math.round(total * 1.12),
    phases: EST_PHASES.map((p) => {
      const amount = total * p.pct;
      return { ...p, amount, min: Math.round(amount * 0.88), max: Math.round(amount * 1.12) };
    }),
  };
}

export const ESTIMATOR_DISCLAIMER =
  "این برآورد بر پایه میانگین قیمت‌های منطقه آذربایجان غربی است و برای تصمیم‌گیری اولیه طراحی شده؛ قیمت دقیق به زمین، نقشه، دستمزد روز و برند مصالح بستگی دارد.";
