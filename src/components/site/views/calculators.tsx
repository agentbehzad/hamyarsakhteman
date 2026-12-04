"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeft, BrickWall, Calculator, ClipboardCheck, Droplets, Hammer,
  Layers, LayoutGrid, Mountain, Paintbrush, Ruler,
} from "lucide-react";
import Link from "@/lib/router";
import { useRoute } from "@/lib/router";
import { PageHero, Breadcrumbs, JsonLd, breadcrumbJsonLd } from "../shared";
import { toFa, faNum } from "@/lib/format";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  BRICK_TYPES, ISOGAM_SLOPES,
  concreteCalc, masonryCalc, tileCalc, paintCalc, rebarCalc,
  plasterCalc, isogamCalc, gravelCalc,
  type Quantity, type BrickTypeId, type IsogamSlope, type PlasterKind,
} from "@/lib/calc";

// ------------------------------------------------------------------ tool registry

type ToolId = "concrete" | "masonry" | "tile" | "paint" | "rebar" | "plaster" | "isogam" | "gravel";

const TOOLS: { id: ToolId; title: string; desc: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "concrete", title: "ماشین‌حساب بتن", desc: "حجم بتن، سیمان، شن و ماسه برای فونداسیون، سقف و دال", icon: Layers },
  { id: "masonry", title: "ماشین‌حساب دیوارچینی", desc: "تعداد آجر یا هبلکس و ملات لازم برای دیوار", icon: BrickWall },
  { id: "tile", title: "ماشین‌حساب کاشی و سرامیک", desc: "تعداد کاشی، چسب و دوغاب بندکشی", icon: LayoutGrid },
  { id: "paint", title: "ماشین‌حساب رنگ", desc: "لیتر رنگ و تعداد گالن بر اساس مساحت دیوار", icon: Paintbrush },
  { id: "rebar", title: "ماشین‌حساب میلگرد", desc: "وزن میلگرد بر اساس قطر، طول و تعداد شاخه", icon: Ruler },
  { id: "plaster", title: "ماشین‌حساب گچ و ملات", desc: "گچ و خاک یا ملات سیمان برای نازک‌کاری", icon: Hammer },
  { id: "isogam", title: "ماشین‌حساب ایزوگام", desc: "رول ایزوگام و پرایمر بر اساس مساحت پشت‌بام", icon: Droplets },
  { id: "gravel", title: "ماشین‌حساب شن و کفسازی", desc: "حجم و وزن بستر شن برای کفسازی و محوطه", icon: Mountain },
];

// ------------------------------------------------------------------ small fields

function NumField({
  id, label, value, onChange, hint,
}: {
  id: string; label: string; value: string; onChange: (v: string) => void; hint?: string;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium text-foreground">{label}</label>
      <Input
        id={id}
        type="number"
        inputMode="decimal"
        min="0"
        step="any"
        dir="ltr"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-background"
        aria-describedby={hint ? `${id}-hint` : undefined}
      />
      {hint && (
        <p id={`${id}-hint`} className="text-[11px] text-muted-foreground">{hint}</p>
      )}
    </div>
  );
}

function SelField<T extends string>({
  id, label, value, onChange, options,
}: {
  id: string; label: string; value: T; onChange: (v: T) => void; options: { value: string; label: string }[];
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium text-foreground">{label}</label>
      <Select value={value} onValueChange={(v) => onChange(v as T)}>
        <SelectTrigger id={id} className="w-full bg-background"><SelectValue /></SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function ResultRows({ rows }: { rows: Quantity[] }) {
  if (!rows.length) {
    return (
      <p className="rounded-xl border border-dashed bg-muted/30 p-4 text-center text-sm text-muted-foreground">
        مقادیر ورودی را کامل کنید تا نتیجه محاسبه شود.
      </p>
    );
  }
  return (
    <ul className="divide-y rounded-xl border bg-background">
      {rows.map((r, i) => (
        <li key={i} className="flex items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <p className="text-sm font-medium text-foreground">{r.label}</p>
            {r.hint && <p className="mt-0.5 text-[11px] text-muted-foreground">{r.hint}</p>}
          </div>
          <p className="shrink-0 text-sm font-extrabold text-primary">
            {r.unit === "میلیون تومان" || r.amount % 1 !== 0
              ? toFa(r.amount.toLocaleString("en-US", { maximumFractionDigits: r.unit === "میلیون تومان" ? 2 : 2 }).replace(/,/g, "٬"))
              : faNum(Math.round(r.amount))}
            <span className="ms-1.5 text-xs font-medium text-muted-foreground">{r.unit}</span>
          </p>
        </li>
      ))}
    </ul>
  );
}

function CalcShell({
  title, children, results, note,
}: {
  title: string;
  children: React.ReactNode;
  results: Quantity[];
  note?: string;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <div className="lg:col-span-3">
        <h2 className="mb-4 flex items-center gap-2 font-extrabold text-foreground">
          <span className="h-5 w-1.5 rounded-full bg-accent" aria-hidden />
          {title}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">{children}</div>
      </div>
      <div className="lg:col-span-2">
        <h3 className="mb-3 flex items-center gap-1.5 text-sm font-bold text-muted-foreground">
          <ClipboardCheck className="h-4 w-4" aria-hidden />
          نتیجه برآورد مصالح
        </h3>
        <ResultRows rows={results} />
        {note && <p className="mt-3 text-[11px] leading-5 text-muted-foreground">{note}</p>}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ calculators

const num = (s: string): number => parseFloat(s) || 0;

function ConcreteCalc() {
  const [l, setL] = useState("10");
  const [w, setW] = useState("8");
  const [h, setH] = useState("0.25");
  const [readyMix, setReadyMix] = useState("factory");
  const rows = useMemo(
    () => concreteCalc({ lengthM: num(l), widthM: num(w), heightM: num(h), readyMix: readyMix === "ready" }),
    [l, w, h, readyMix]
  );
  return (
    <CalcShell
      title="مشخصات بتن‌ریزی"
      results={rows}
      note="مخلوط پیشنهادی ۳۵۰ کیلوگرم سیمان در هر متر مکعب مناسب فونداسیون و دال است؛ برای سازه‌های حساس نسبت را با مهندس ناظر تأیید کنید."
    >
      <NumField id="cc-l" label="طول" value={l} onChange={setL} hint="متر" />
      <NumField id="cc-w" label="عرض" value={w} onChange={setW} hint="متر" />
      <NumField id="cc-h" label="ضخامت یا ارتفاع" value={h} onChange={setH} hint="متر — مثل ۰.۲۵ برای دال" />
      <SelField
        id="cc-kind" label="نوع تأمین بتن" value={readyMix} onChange={setReadyMix}
        options={[
          { value: "factory", label: "ساخت در محل (سیمان + شن + ماسه)" },
          { value: "ready", label: "سفارش بتن آماده" },
        ]}
      />
    </CalcShell>
  );
}

function MasonryCalc() {
  const [l, setL] = useState("10");
  const [h, setH] = useState("3");
  const [op, setOp] = useState("2.4");
  const [type, setType] = useState<BrickTypeId>("feshari-20");
  const rows = useMemo(
    () => masonryCalc({ lengthM: num(l), heightM: num(h), openingsM2: num(op), typeId: type }),
    [l, h, op, type]
  );
  return (
    <CalcShell title="مشخصات دیوار" results={rows} note="مصرف آجر فشاری ۲۰ سانتی حدود ۱۱۰ عدد در متر مربع و هبلکس ۲۰ سانتی حدود ۸.۳ بلوک در متر مربع است.">
      <NumField id="mc-l" label="طول دیوار" value={l} onChange={setL} hint="متر" />
      <NumField id="mc-h" label="ارتفاع دیوار" value={h} onChange={setH} hint="متر" />
      <NumField id="mc-op" label="مساحت درب و پنجره" value={op} onChange={setOp} hint="متر مربع — کسر می‌شود" />
      <SelField
        id="mc-type" label="نوع دیوار" value={type} onChange={setType}
        options={BRICK_TYPES.map((t) => ({ value: t.id, label: t.label }))}
      />
    </CalcShell>
  );
}

function TileCalc() {
  const [area, setArea] = useState("24");
  const [tw, setTw] = useState("60");
  const [th, setTh] = useState("60");
  const [joint, setJoint] = useState("2");
  const rows = useMemo(
    () => tileCalc({ areaM2: num(area), tileWcm: num(tw), tileHcm: num(th), jointMm: num(joint) }),
    [area, tw, th, joint]
  );
  return (
    <CalcShell title="مشخصات کاشی‌کاری" results={rows} note="برای کف و دیوار ۱۰٪ پرت برای برش‌های حاشیه در نظر گرفته شده است.">
      <NumField id="tc-a" label="مساحت کار" value={area} onChange={setArea} hint="متر مربع" />
      <NumField id="tc-w" label="طول کاشی" value={tw} onChange={setTw} hint="سانتی‌متر" />
      <NumField id="tc-h" label="عرض کاشی" value={th} onChange={setTh} hint="سانتی‌متر" />
      <NumField id="tc-j" label="ضخامت بند (دوغاب)" value={joint} onChange={setJoint} hint="میلی‌متر — معمولاً ۲ تا ۴" />
    </CalcShell>
  );
}

function PaintCalc() {
  const [per, setPer] = useState("36");
  const [h, setH] = useState("3");
  const [op, setOp] = useState("6");
  const [coats, setCoats] = useState("2");
  const rows = useMemo(
    () => paintCalc({ perimeterM: num(per), heightM: num(h), openingsM2: num(op), coats: num(coats) }),
    [per, h, op, coats]
  );
  return (
    <CalcShell title="مشخصات رنگ‌کاری" results={rows} note="پوشش‌دهی ۱۰ متر مربع در لیتر برای رنگ‌های پلاستیک روغنی در نظر گرفته شده؛ رنگ‌های مات کمی بیشتر مصرف می‌کنند.">
      <NumField id="pc-per" label="محیط اتاق یا دیوار" value={per} onChange={setPer} hint="متر" />
      <NumField id="pc-h" label="ارتفاع دیوار" value={h} onChange={setH} hint="متر" />
      <NumField id="pc-op" label="مساحت درب و پنجره" value={op} onChange={setOp} hint="متر مربع — کسر می‌شود" />
      <SelField
        id="pc-coats" label="تعداد دست رنگ" value={coats} onChange={setCoats}
        options={[{ value: "1", label: "۱ دست" }, { value: "2", label: "۲ دست (استاندارد)" }, { value: "3", label: "۳ دست" }]}
      />
    </CalcShell>
  );
}

function RebarCalc() {
  const [d, setD] = useState("16");
  const [len, setLen] = useState("12");
  const [count, setCount] = useState("40");
  const [price, setPrice] = useState("");
  const rows = useMemo(
    () => rebarCalc({ diameterMm: num(d), lengthM: num(len), count: num(count), pricePerKg: num(price) || undefined }),
    [d, len, count, price]
  );
  return (
    <CalcShell title="مشخصات میلگرد" results={rows} note="وزن هر متر میلگرد از فرمول استاندارد «قطر به توان دو تقسیم بر ۱۶۲» محاسبه می‌شود؛ مناسب برآورد فوری آرماتوربندی.">
      <SelField
        id="rc-d" label="قطر میلگرد" value={d} onChange={setD}
        options={[10, 12, 14, 16, 18, 20, 22, 25, 28, 32].map((v) => ({ value: String(v), label: `${toFa(v)} سایز` }))}
      />
      <NumField id="rc-len" label="طول هر شاخه" value={len} onChange={setLen} hint="متر — شاخه استاندارد ۱۲ متری" />
      <NumField id="rc-count" label="تعداد شاخه" value={count} onChange={setCount} hint="عدد" />
      <NumField id="rc-price" label="قیمت هر کیلوگرم (اختیاری)" value={price} onChange={setPrice} hint="تومان — برای برآورد هزینه" />
    </CalcShell>
  );
}

function PlasterCalc() {
  const [area, setArea] = useState("120");
  const [t, setT] = useState("15");
  const [kind, setKind] = useState<PlasterKind>("gach-khak");
  const rows = useMemo(
    () => plasterCalc({ areaM2: num(area), thicknessMm: num(t), kind }),
    [area, t, kind]
  );
  return (
    <CalcShell title="مشخصات نازک‌کاری" results={rows} note="گچ و خاک برای سطوح داخلی و ملات سیمان‌ماسه برای سطوح نم‌خور مثل سرویس و آشپزخانه استفاده می‌شود.">
      <NumField id="pc-a" label="مساحت سطح" value={area} onChange={setArea} hint="متر مربع" />
      <NumField id="pc-t" label="ضخامت پوشش" value={t} onChange={setT} hint="میلی‌متر — معمولاً ۱۰ تا ۲۰" />
      <SelField
        id="pc-kind" label="نوع ملات" value={kind} onChange={setKind}
        options={[
          { value: "gach-khak", label: "گچ و خاک (سطوح داخلی)" },
          { value: "cement-sand", label: "ملات سیمان و ماسه (سطوح مرطوب)" },
        ]}
      />
    </CalcShell>
  );
}

function IsogamCalc() {
  const [area, setArea] = useState("100");
  const [slope, setSlope] = useState<IsogamSlope>("flat");
  const rows = useMemo(() => isogamCalc({ areaM2: num(area), slopeId: slope }), [area, slope]);
  return (
    <CalcShell title="مشخصات عایق‌کاری پشت‌بام" results={rows} note="هم‌پوشانی لبه‌ها و پرت شیب به‌صورت خودکار در محاسبه لحاظ شده است.">
      <NumField id="ic-a" label="مساحت پشت‌بام" value={area} onChange={setArea} hint="متر مربع" />
      <SelField
        id="ic-s" label="شیب سطح" value={slope} onChange={setSlope}
        options={ISOGAM_SLOPES.map((s) => ({ value: s.id, label: s.label }))}
      />
    </CalcShell>
  );
}

function GravelCalc() {
  const [l, setL] = useState("15");
  const [w, setW] = useState("10");
  const [t, setT] = useState("20");
  const rows = useMemo(
    () => gravelCalc({ lengthM: num(l), widthM: num(w), thicknessCm: num(t) }),
    [l, w, t]
  );
  return (
    <CalcShell title="مشخصات کفسازی" results={rows} note="برای کفسازی روی بستر خاک، لایه ۱۵ تا ۲۰ سانتی‌متر شن و خاک‌نرم با کوبش مناسب استاندارد است.">
      <NumField id="gc-l" label="طول" value={l} onChange={setL} hint="متر" />
      <NumField id="gc-w" label="عرض" value={w} onChange={setW} hint="متر" />
      <NumField id="gc-t" label="ضخامت بستر" value={t} onChange={setT} hint="سانتی‌متر" />
    </CalcShell>
  );
}

const CALCULATORS: Record<ToolId, () => React.JSX.Element> = {
  concrete: ConcreteCalc,
  masonry: MasonryCalc,
  tile: TileCalc,
  paint: PaintCalc,
  rebar: RebarCalc,
  plaster: PlasterCalc,
  isogam: IsogamCalc,
  gravel: GravelCalc,
};

// ------------------------------------------------------------------ view

export default function CalculatorsView() {
  const route = useRoute();
  const initial = route.query.get("tool");
  const [tool, setTool] = useState<ToolId>(
    TOOLS.some((t) => t.id === initial) ? (initial as ToolId) : "concrete"
  );
  const Active = CALCULATORS[tool];
  const activeTool = TOOLS.find((t) => t.id === tool)!;

  const crumbs = [
    { label: "خانه", href: "/" },
    { label: "ابزارها", href: "/calculators" },
    { label: activeTool.title },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <JsonLd
        data={[
          breadcrumbJsonLd(crumbs),
          {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: "ماشین‌حساب‌های ساختمانی همیارساختمان",
            url: "https://hamyarsakhteman.ir/calculators",
            applicationCategory: "UtilitiesApplication",
            operatingSystem: "Web",
            inLanguage: "fa-IR",
            description:
              "ماشین‌حساب‌های رایگان ساختمانی: بتن، دیوارچینی، کاشی، رنگ، میلگرد، گچ، ایزوگام و کفسازی با برآورد دقیق مصالح",
            offers: { "@type": "Offer", price: "0", priceCurrency: "IRR" },
          },
        ]}
      />

      <Breadcrumbs items={crumbs} />

      <PageHero
        title="ماشین‌حساب‌های ساختمانی"
        subtitle="قبل از خرید مصالح یا قرارداد با مجری، مقدار دقیق مصالح و هزینه تقریبی را همین‌جا محاسبه کنید — رایگان، سریع و بر پایه استانداردهای اجرایی ایران."
        badge={
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-bold text-amber-300">
            <Calculator className="h-3.5 w-3.5" aria-hidden />
            {toFa(TOOLS.length)} ابزار محاسباتی رایگان
          </span>
        }
      />

      {/* Tool chips */}
      <div className="mt-6 flex gap-2 overflow-x-auto pb-2" role="tablist" aria-label="انتخاب ماشین‌حساب">
        {TOOLS.map((t) => {
          const active = t.id === tool;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTool(t.id)}
              className={`flex shrink-0 items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition-colors ${
                active
                  ? "border-primary bg-primary text-primary-foreground shadow-cta"
                  : "bg-card text-muted-foreground hover:border-primary/40 hover:text-primary"
              }`}
            >
              <t.icon className="h-4 w-4" aria-hidden />
              {t.title.replace("ماشین‌حساب ", "")}
            </button>
          );
        })}
      </div>

      {/* Active calculator */}
      <section className="mt-4 rounded-2xl border bg-card p-5 shadow-soft md:p-7" aria-label={activeTool.title}>
        <Active />
        <div className="mt-6 flex flex-wrap items-center gap-3 border-t pt-5">
          <Button asChild className="bg-accent font-bold text-accent-foreground hover:bg-accent/90">
            <Link href="/request">
              درخواست مجری و استعلام قیمت
              <ArrowLeft className="ms-1 h-4 w-4" aria-hidden />
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/estimator">برآورد کل هزینه ساخت پروژه</Link>
          </Button>
        </div>
      </section>

      {/* All tools grid */}
      <section className="mt-10">
        <h2 className="mb-4 text-lg font-extrabold text-foreground">همه ابزارهای ساختمانی</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TOOLS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTool(t.id);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className={`card-lift rounded-2xl border p-5 text-start transition-colors ${
                t.id === tool ? "border-primary bg-secondary/60" : "bg-card hover:border-primary/40"
              }`}
              aria-pressed={t.id === tool}
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary text-primary">
                <t.icon className="h-5 w-5" aria-hidden />
              </span>
              <h3 className="mt-3 font-bold text-foreground">{t.title}</h3>
              <p className="mt-1 text-xs leading-6 text-muted-foreground">{t.desc}</p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
