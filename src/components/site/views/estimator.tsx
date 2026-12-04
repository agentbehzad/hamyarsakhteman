"use client";

import { useEffect, useMemo, useState } from "react";
import { Banknote, CheckCircle2, ClipboardList, Info, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import Link from "@/lib/router";
import { useBootstrap } from "@/components/site/bootstrap-context";
import { PageHero, Breadcrumbs, JsonLd, breadcrumbJsonLd, faqJsonLd } from "../shared";
import { faNum, toFa } from "@/lib/format";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { estimateCost, EST_QUALITIES, EST_TYPES, EST_STRUCTURES, ESTIMATOR_DISCLAIMER } from "@/lib/calc";

const FAQ = [
  {
    q: "برآورد هزینه ساخت چقدر دقیق است؟",
    a: "این ابزار برآورد اولیه بر پایه میانگین قیمت‌های آذربایجان غربی است؛ دامنه خطای متداول ۱۰ تا ۱۵ درصد است. برای قیمت قطعی باید نقشه، زمین و قیمت روز مصالح توسط پیمانکار بررسی شود.",
  },
  {
    q: "هزینه ساخت هر متر مربع چگونه محاسبه می‌شود؟",
    a: "هزینه پایه هر متر مربع در ضریب کیفیت ساخت (اقتصادی، استاندارد، لوکس)، نوع ساختمان، نوع اسکلت و شاخص شهر ضرب می‌شود و سپس در متراژ پروژه ضرب می‌گردد.",
  },
  {
    q: "بعد از برآورد چه اتفاقی می‌افتد؟",
    a: "با ثبت درخواست استعلام، مشخصات پروژه برای یک پیمانکار ساخت‌وساز تأییدشده در شهر شما ارسال می‌شود؛ او برای بازدید و ارائه قیمت دقیق با شما تماس می‌گیرد. ثبت درخواست برای کارفرما رایگان است.",
  },
  {
    q: "کد پیگیری شش‌رقمی چه کاربردی دارد؟",
    a: "هر درخواست کد پیگیری یکتا می‌گیرد؛ با این کد می‌توانید وضعیت درخواست را در پنل کاربری دنبال کنید و در صورت توافق نهایی، ثبت نظر و پیگیری کمیسیون بر اساس همین کد انجام می‌شود.",
  },
];

const fmtToman = (n: number) => toFa(n.toLocaleString("en-US").replace(/,/g, "٬"));

export default function EstimatorView() {
  const { data } = useBootstrap();
  const [area, setArea] = useState("120");
  const [quality, setQuality] = useState("standard");
  const [type, setType] = useState("residential");
  const [structure, setStructure] = useState("metal");
  const [citySlug, setCitySlug] = useState("takab");

  const areaNum = parseFloat(area) || 0;
  const est = useMemo(
    () => estimateCost({ areaM2: areaNum, qualityId: quality, typeId: type, structureId: structure, citySlug }),
    [areaNum, quality, type, structure, citySlug]
  );

  const qualityLabel = EST_QUALITIES.find((q) => q.id === quality)?.label ?? "";
  const typeLabel = EST_TYPES.find((t) => t.id === type)?.label ?? "";
  const structureLabel = EST_STRUCTURES.find((s) => s.id === structure)?.label ?? "";
  const cityName = data.cities.find((c) => c.slug === citySlug)?.name ?? "تکاب";

  // ------------------------------------------------ RFQ state
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<{ trackingCode: string; proTitle: string } | null>(null);

  const autoDescription = useMemo(
    () =>
      `درخواست استعلام دقیق هزینه ساخت ${typeLabel} با کیفیت ${qualityLabel} و ${structureLabel}، متراژ حدود ${toFa(
        areaNum.toLocaleString("en-US")
      )} متر مربع در شهر ${cityName}. برآورد اولیه پلتفرم: ${fmtToman(est.min)} تا ${fmtToman(est.max)} تومان. لطفاً برای بازدید و قیمت نهایی تماس بگیرید.`,
    [typeLabel, qualityLabel, structureLabel, areaNum, cityName, est.min, est.max]
  );

  const [description, setDescription] = useState("");
  const [descTouched, setDescTouched] = useState(false);
  useEffect(() => {
    if (!descTouched) setDescription(autoDescription);
  }, [autoDescription, descTouched]);
  const setDescriptionText = (v: string) => {
    setDescription(v);
    setDescTouched(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          categorySlug: "sakhtesaz",
          citySlug,
          name,
          phone,
          description,
          budgetRange: `تا ${toFa(Math.max(1, Math.round(est.max / 1e9)))} میلیارد تومان`,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "خطا در ثبت درخواست");
        return;
      }
      setDone({ trackingCode: json.trackingCode, proTitle: json.proTitle });
      toast.success("درخواست استعلام ثبت شد");
    } catch {
      toast.error("ارتباط با سرور برقرار نشد");
    } finally {
      setSending(false);
    }
  };

  const crumbs = [
    { label: "خانه", href: "/" },
    { label: "برآورد هزینه ساخت", href: "/estimator" },
  ];

  const maxPct = Math.max(...est.phases.map((p) => p.pct));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <JsonLd
        data={[
          breadcrumbJsonLd(crumbs),
          {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: "برآوردگر هزینه ساخت همیارساختمان",
            url: "https://hamyarsakhteman.ir/estimator",
            applicationCategory: "BusinessApplication",
            operatingSystem: "Web",
            inLanguage: "fa-IR",
            description:
              "برآورد اولیه هزینه ساخت‌وساز بر اساس متراژ، کیفیت، نوع اسکلت و شهر — با تفکیک هزینه هر مرحله و ثبت استعلام قیمت از پیمانکار تأییدشده",
            offers: { "@type": "Offer", price: "0", priceCurrency: "IRR" },
          },
          faqJsonLd(FAQ),
        ]}
      />

      <Breadcrumbs items={crumbs} />

      <PageHero
        title="برآوردگر هزینه ساخت‌وساز"
        subtitle="متراژ، کیفیت ساخت و شهر را انتخاب کنید تا هزینه هر مرحله از پروژه — از پی‌ریزی تا محوطه‌سازی — به‌صورت شفاف برآورد شود؛ سپس با یک کلیک استعلام قیمت دقیق از پیمانکار تأییدشده بگیرید."
        badge={
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-bold text-amber-300">
            <Banknote className="h-3.5 w-3.5" aria-hidden />
            برآورد اولیه رایگان با تفکیک مرحله‌ای
          </span>
        }
      />

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        {/* -------------------------------- inputs */}
        <section className="rounded-2xl border bg-card p-5 shadow-soft md:p-6 lg:col-span-2" aria-label="مشخصات پروژه">
          <h2 className="mb-4 font-extrabold text-foreground">مشخصات پروژه</h2>
          <div className="grid gap-4">
            <div className="space-y-1.5">
              <label htmlFor="est-area" className="text-sm font-medium text-foreground">
                متراژ زیربنای مفید
              </label>
              <Input
                id="est-area"
                type="number"
                min="20"
                max="10000"
                step="10"
                dir="ltr"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="bg-background"
                aria-describedby="est-area-hint"
              />
              <p id="est-area-hint" className="text-[11px] text-muted-foreground">
                متر مربع — مثال: {toFa(120)}
              </p>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="est-quality" className="text-sm font-medium text-foreground">کیفیت ساخت</label>
              <Select value={quality} onValueChange={setQuality}>
                <SelectTrigger id="est-quality" className="w-full bg-background"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {EST_QUALITIES.map((q) => (
                    <SelectItem key={q.id} value={q.id}>{q.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="est-type" className="text-sm font-medium text-foreground">نوع ساختمان</label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger id="est-type" className="w-full bg-background"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {EST_TYPES.map((t) => (
                    <SelectItem key={t.id} value={t.id}>{t.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="est-structure" className="text-sm font-medium text-foreground">نوع اسکلت</label>
              <Select value={structure} onValueChange={setStructure}>
                <SelectTrigger id="est-structure" className="w-full bg-background"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {EST_STRUCTURES.map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="est-city" className="text-sm font-medium text-foreground">شهر پروژه</label>
              <Select value={citySlug} onValueChange={setCitySlug}>
                <SelectTrigger id="est-city" className="w-full bg-background"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {data.cities.map((c) => (
                    <SelectItem key={c.id} value={c.slug}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </section>

        {/* -------------------------------- results */}
        <section className="lg:col-span-3" aria-label="نتیجه برآورد">
          {/* summary */}
          <div className="rounded-2xl bg-primary p-6 text-white shadow-soft-lg md:p-8">
            <p className="text-sm text-white/80">برآورد کل هزینه ساخت {typeLabel} {toFa(areaNum.toLocaleString("en-US"))} متری در {cityName}</p>
            <p className="mt-2 text-2xl font-extrabold leading-relaxed md:text-3xl">
              {fmtToman(est.min)} تا {fmtToman(est.max)}
              <span className="ms-2 text-sm font-medium text-white/80">تومان</span>
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-white/10 px-4 py-3 backdrop-blur">
                <p className="text-[11px] text-white/75">هزینه هر متر مربع</p>
                <p className="mt-1 text-sm font-extrabold">{fmtToman(est.perM2)} تومان</p>
              </div>
              <div className="rounded-xl bg-white/10 px-4 py-3 backdrop-blur">
                <p className="text-[11px] text-white/75">دامنه خطای برآورد</p>
                <p className="mt-1 text-sm font-extrabold">± {toFa(12)}٪</p>
              </div>
            </div>
          </div>

          {/* BOQ-lite phases */}
          <div className="mt-5 rounded-2xl border bg-card p-5 shadow-soft md:p-6">
            <h3 className="flex items-center gap-2 font-extrabold text-foreground">
              <ClipboardList className="h-5 w-5 text-primary" aria-hidden />
              تفکیک هزینه مراحل ساخت
            </h3>
            <ul className="mt-4 space-y-4">
              {est.phases.map((p) => (
                <li key={p.id}>
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="font-medium text-foreground">{p.label}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {fmtToman(p.min)} — {fmtToman(p.max)}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted" role="presentation">
                    <div
                      className="h-full rounded-full bg-accent"
                      style={{ width: `${Math.max(4, (p.pct / maxPct) * 100)}%` }}
                      aria-hidden
                    />
                  </div>
                  <p className="mt-1 text-[11px] text-muted-foreground">سهم از کل پروژه: {toFa(Math.round(p.pct * 100))}٪</p>
                </li>
              ))}
            </ul>
            <p className="mt-5 flex items-start gap-2 rounded-xl bg-secondary/60 p-3 text-[12px] leading-6 text-muted-foreground">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
              {ESTIMATOR_DISCLAIMER}
            </p>
          </div>

          {/* RFQ */}
          <div className="mt-5 rounded-2xl border bg-card p-5 shadow-soft md:p-6">
            {done ? (
              <div className="flex flex-col items-center gap-3 py-6 text-center" role="status">
                <CheckCircle2 className="h-12 w-12 text-emerald-600" aria-hidden />
                <h3 className="text-lg font-extrabold text-foreground">درخواست استعلام ثبت شد</h3>
                <p className="text-sm text-muted-foreground">
                  مشخصات پروژه شما برای پیمانکار تأییدشده
                  <span className="mx-1 font-bold text-foreground">{done.proTitle}</span>
                  ارسال شد؛ او برای قیمت دقیق با شما تماس می‌گیرد.
                </p>
                <p className="rounded-xl bg-secondary px-5 py-2.5 text-sm font-bold text-primary">
                  کد پیگیری: <span dir="ltr" className="tracking-widest">{toFa(done.trackingCode)}</span>
                </p>
                <p className="text-xs text-muted-foreground">این کد را نگه دارید؛ برای پیگیری درخواست لازم می‌شود.</p>
              </div>
            ) : (
              <>
                <h3 className="flex items-center gap-2 font-extrabold text-foreground">
                  <ShieldCheck className="h-5 w-5 text-primary" aria-hidden />
                  دریافت قیمت دقیق از پیمانکار تأییدشده
                </h3>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  ثبت درخواست برای کارفرما رایگان است؛ شماره شما فقط به یک پیمانکار تأییدشده ساخت‌وساز در {cityName} نمایش داده می‌شود.
                </p>
                <form onSubmit={submit} className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label htmlFor="rfq-name" className="text-sm font-medium text-foreground">نام و نام خانوادگی</label>
                    <Input id="rfq-name" required minLength={2} value={name} onChange={(e) => setName(e.target.value)} className="bg-background" />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="rfq-phone" className="text-sm font-medium text-foreground">شماره موبایل</label>
                    <Input
                      id="rfq-phone"
                      required
                      inputMode="tel"
                      placeholder="0914..."
                      dir="ltr"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="bg-background"
                    />
                  </div>
                  <div className="space-y-1.5 sm:col-span-2">
                    <label htmlFor="rfq-desc" className="text-sm font-medium text-foreground">شرح درخواست</label>
                    <textarea
                      id="rfq-desc"
                      required
                      minLength={10}
                      rows={3}
                      value={description}
                      onChange={(e) => setDescriptionText(e.target.value)}
                      className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm leading-7 shadow-xs outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
                    />
                    <p className="text-[11px] text-muted-foreground">به‌صورت خودکار از برآورد بالا پر شده است؛ می‌توانید ویرایش کنید.</p>
                  </div>
                  <div className="sm:col-span-2">
                    <Button type="submit" disabled={sending} className="w-full bg-accent font-extrabold text-accent-foreground shadow-cta hover:bg-accent/90 disabled:opacity-60">
                      {sending ? (
                        <>
                          <Loader2 className="me-2 h-4 w-4 animate-spin" aria-hidden />
                          در حال ارسال درخواست...
                        </>
                      ) : (
                        "ثبت استعلام قیمت — رایگان"
                      )}
                    </Button>
                  </div>
                </form>
              </>
            )}
          </div>
        </section>
      </div>

      {/* FAQ */}
      <section className="mt-10" aria-label="پرسش‌های متداول برآورد هزینه">
        <h2 className="mb-4 text-lg font-extrabold text-foreground">پرسش‌های متداول</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {FAQ.map((f) => (
            <details key={f.q} className="group rounded-2xl border bg-card p-4 shadow-soft">
              <summary className="cursor-pointer list-none font-bold text-foreground marker:hidden">
                {f.q}
              </summary>
              <p className="mt-2.5 text-sm leading-7 text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button asChild variant="outline">
            <Link href="/calculators">ماشین‌حساب‌های مصالح ساختمانی</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/pricing">شرح کمیسیون پلتفرم</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
