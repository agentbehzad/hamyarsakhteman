// Persian display helpers: digits in Farsi for display, Latin in inputs.

const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

export function toFa(value: string | number): string {
  return String(value).replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
}

export function faNum(n: number): string {
  return toFa(new Intl.NumberFormat("en-US").format(n).replace(/,/g, "٬"));
}

export function money(n: number): string {
  return `${faNum(n)} تومان`;
}

export function faDate(iso: string | Date | null): string {
  if (!iso) return "";
  const d = typeof iso === "string" ? new Date(iso) : iso;
  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(d);
}

export function faDateTime(iso: string | Date | null): string {
  if (!iso) return "";
  const d = typeof iso === "string" ? new Date(iso) : iso;
  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

/** Mask a mobile: 0912***4567 → ۰۹۱۲***۴۵۶۷ */
export function maskPhone(phone: string | null): string {
  if (!phone) return "";
  const p = phone.replace(/\D/g, "");
  if (p.length < 10) return toFa(p.slice(0, 4) + "***");
  const start = p.slice(0, 4);
  const end = p.slice(-4);
  return toFa(`${start}***${end}`);
}

export function initials(name: string | null): string {
  if (!name) return "؟";
  return name.trim().charAt(0);
}

/** Validate Iranian mobile (09xxxxxxxxx). Accepts Persian digits input too. */
export function faToEnDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
}

export function isValidMobile(value: string): boolean {
  const v = faToEnDigits(value).replace(/\D/g, "");
  return /^09\d{9}$/.test(v);
}
