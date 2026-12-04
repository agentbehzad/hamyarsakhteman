export const BUDGET_RANGES = [
  "زیر ۵۰ میلیون تومان",
  "۵۰ تا ۱۰۰ میلیون تومان",
  "۱۰۰ تا ۳۰۰ میلیون تومان",
  "۳۰۰ تا ۵۰۰ میلیون تومان",
  "بیش از ۵۰۰ میلیون تومان",
  "هنوز مطمئن نیستم",
] as const;

export const LEAD_STATUSES = ["new", "contacted", "won", "lost"] as const;

export const STATUS_LABELS: Record<string, string> = {
  new: "جدید",
  contacted: "تماس گرفته شد",
  won: "موفق",
  lost: "ناموفق",
};

export const STATUS_COLORS: Record<string, string> = {
  new: "bg-blue-50 text-blue-700 border-blue-200",
  contacted: "bg-amber-50 text-amber-700 border-amber-200",
  won: "bg-green-50 text-green-700 border-green-200",
  lost: "bg-red-50 text-red-700 border-red-200",
};

export const TYPE_LABELS: Record<string, string> = {
  service: "خدمات",
  material: "مصالح",
};

export const ROLE_LABELS: Record<string, string> = {
  user: "متقاضی",
  pro: "متخصص",
  admin: "مدیر",
};

export const SITE_NAME = "همیارساختمان";
export const SITE_SLOGAN = "ساختن، با همیار مطمئن";

export const DEMO_ACCOUNTS = [
  { email: "admin@demo.ir", role: "admin", label: "ادمین" },
  { email: "user@demo.ir", role: "user", label: "متقاضی نمونه" },
  { email: "pro1@demo.ir", role: "pro", label: "متخصص نمونه" },
];
