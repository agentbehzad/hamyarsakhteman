// Jalali (Solar Hijri) presentation helpers — deterministic formatting built on
// date-fns-jalali. Unlike Intl-based formatting, this does not depend on ICU
// data being present in the runtime, so the output is stable everywhere.
// Latin digits in the formatted output are mapped to Persian digits (۰-۹).

import { format as formatJalaliRaw } from "date-fns-jalali";
import { faIR } from "date-fns-jalali/locale/fa-IR";

const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

/** Map Latin digits (0-9) of a string to Persian digits (۰-۹). */
export function toPersianDigits(value: string): string {
  return value.replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
}

/** Normalize input to a Date; returns null for nullish or invalid input. */
function toDate(date: Date | string | number | null | undefined): Date | null {
  if (date === null || date === undefined) return null;
  const d = date instanceof Date ? date : new Date(date);
  return Number.isNaN(d.getTime()) ? null : d;
}

/**
 * Format a date in the Jalali calendar.
 *
 * @param date Date, ISO string, timestamp — or nullish, which yields "".
 * @param pattern date-fns-jalali pattern (default "yyyy/MM/dd").
 * @param options.persianDigits when false, keeps Latin digits (default true).
 * @returns Formatted Jalali string, or "" for invalid input.
 */
export function formatJalali(
  date: Date | string | number | null | undefined,
  pattern = "yyyy/MM/dd",
  options?: { persianDigits?: boolean }
): string {
  const d = toDate(date);
  if (!d) return "";
  const formatted = formatJalaliRaw(d, pattern, { locale: faIR });
  return options?.persianDigits === false ? formatted : toPersianDigits(formatted);
}

/** Full Jalali date with Persian month name: «۱۵ خرداد ۱۴۰۴». */
export function formatJalaliDate(date: Date | string | number | null | undefined): string {
  return formatJalali(date, "d MMMM yyyy");
}

/** Full Jalali date and time: «۱۵ خرداد ۱۴۰۴ ساعت ۱۰:۳۰». */
export function formatJalaliDateTime(date: Date | string | number | null | undefined): string {
  return formatJalali(date, "d MMMM yyyy 'ساعت' HH:mm");
}
