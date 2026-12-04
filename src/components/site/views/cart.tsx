"use client";

/* ---------------------------------------------------------------------------
 * سبد خرید و ثبت استعلام خرید — cart → per-seller purchase inquiry.
 * vercel/commerce (MIT) cart composition adapted: quantity editing, remove,
 * grouped totals — with the business adaptation that checkout creates one
 * «استعلام خرید» per seller (per-lead commission model, no online payment).
 * ------------------------------------------------------------------------- */

import { useMemo, useState } from "react";
import {
  ShoppingCart, Trash2, Minus, Plus, Store, Send, Package, BadgeCheck,
  CheckCircle2, MapPin, ChevronLeft, Loader2, Copy,
} from "lucide-react";
import Link from "@/lib/router";
import { api } from "@/lib/api";
import { useBootstrap } from "@/components/site/bootstrap-context";
import { Spinner } from "@/components/site/shared";
import { toFa, faNum, money } from "@/lib/format";
import { useCart, cartTotal, groupBySeller } from "@/lib/cart-store";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type InquiryResult = { trackingCode: string; sellerTitle: string; total: number; itemCount: number };

export function CartView() {
  const { data: boot } = useBootstrap();
  const cities = boot.cities;
  const items = useCart((s) => s.items);
  const setQty = useCart((s) => s.setQty);
  const removeItem = useCart((s) => s.removeItem);
  const clear = useCart((s) => s.clear);

  const [buyerName, setBuyerName] = useState("");
  const [phone, setPhone] = useState("");
  const [citySlug, setCitySlug] = useState("takab");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [results, setResults] = useState<InquiryResult[] | null>(null);

  const sellerGroups = useMemo(() => [...groupBySeller(items).entries()], [items]);
  const total = useMemo(() => cartTotal(items), [items]);

  const submit = async () => {
    if (!buyerName.trim() || buyerName.trim().length < 2) {
      toast.error("نام خود را کامل وارد کنید");
      return;
    }
    if (!/^09\d{9}$/.test(phone.trim())) {
      toast.error("شماره موبایل معتبر نیست (۰۹xxxxxxxxx)");
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post<{ ok: boolean; inquiries: InquiryResult[] }>("/api/inquiries", {
        buyerName: buyerName.trim(),
        phone: phone.trim(),
        citySlug,
        note: note.trim() || null,
        items: items.map((i) => ({ productId: i.productId, qty: i.qty })),
      });
      setResults(res.inquiries);
      clear();
      toast.success(`${toFa(res.inquiries.length)} استعلام خرید ثبت شد`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "خطا در ثبت استعلام");
    } finally {
      setSubmitting(false);
    }
  };

  // ------------------------------------------------------------------ success
  if (results) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <div className="rounded-3xl border border-emerald-200 bg-card p-8 text-center shadow-soft-lg">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50">
            <CheckCircle2 className="h-8 w-8 text-emerald-600" aria-hidden />
          </span>
          <h1 className="mt-4 text-xl font-extrabold text-foreground">استعلام خرید ثبت شد</h1>
          <p className="mt-2 text-sm leading-7 text-muted-foreground">
            برای هر فروشنده یک کد پیگیری جداگانه صادر شد. فروشنده‌ها با شما تماس می‌گیرند و قیمت
            نهایی همراه هزینه حمل را اعلام می‌کنند؛ پرداخت هنگام تحویل انجام می‌شود.
          </p>
          <ul className="mt-6 space-y-3 text-start" aria-label="کدهای پیگیری استعلام">
            {results.map((r) => (
              <li key={r.trackingCode} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-mat-border bg-mat-surface p-4">
                <div>
                  <p className="flex items-center gap-1.5 text-sm font-bold text-mat-ink">
                    <Store className="h-4 w-4 text-mat-primary" aria-hidden />
                    {r.sellerTitle}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {toFa(r.itemCount)} قلم کالا · جمع {faNum(r.total)} تومان
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(r.trackingCode).then(() => toast.success("کد پیگیری کپی شد"));
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-mat-primary px-3.5 py-2 font-mono text-sm font-extrabold text-white hover:bg-mat-strong"
                  title="کپی کد پیگیری"
                >
                  <Copy className="h-3.5 w-3.5" aria-hidden />
                  <span dir="ltr">{toFa(r.trackingCode)}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/market" className="rounded-full bg-mat-primary px-5 py-2.5 text-sm font-bold text-white hover:bg-mat-strong">
              ادامه خرید در بازار مصالح
            </Link>
            <button
              type="button"
              onClick={() => setResults(null)}
              className="rounded-full border border-border bg-card px-5 py-2.5 text-sm font-bold text-foreground hover:bg-muted"
            >
              سبد جدید
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------------ empty
  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-mat-surface">
          <ShoppingCart className="h-8 w-8 text-mat-primary/60" aria-hidden />
        </span>
        <h1 className="mt-4 text-xl font-extrabold">سبد خرید شما خالی است</h1>
        <p className="mt-2 text-sm leading-7 text-muted-foreground">
          از بازار مصالح سیمان، گچ، آجر، میلگرد، کاشی، سنگ و ماسه را به سبد اضافه کنید.
        </p>
        <Link
          href="/market"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-mat-primary px-5 py-2.5 text-sm font-bold text-white hover:bg-mat-strong"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden />
          رفتن به بازار مصالح
        </Link>
      </div>
    );
  }

  // ------------------------------------------------------------------ cart
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {/* identity header */}
      <section className="identity-materials relative mb-6 overflow-hidden rounded-3xl text-white" aria-label="سرمایه سبد خرید">
        <div className="bg-bond absolute inset-0" aria-hidden />
        <div className="relative flex flex-wrap items-center justify-between gap-3 px-6 py-6">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15">
              <ShoppingCart className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <h1 className="text-lg font-extrabold">سبد خرید مصالح</h1>
              <p className="text-xs text-white/85">{toFa(items.length)} قلم کالا · {sellerGroups.length > 1 ? `${toFa(sellerGroups.length)} فروشنده` : "۱ فروشنده"}</p>
            </div>
          </div>
          <p className="rounded-full bg-white/15 px-4 py-2 text-sm font-extrabold">جمع کل: {faNum(total)} تومان</p>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        {/* items grouped per seller */}
        <div className="space-y-4">
          {sellerGroups.map(([sellerId, group]) => {
            const sellerTotal = group.reduce((a, i) => a + i.qty * i.price, 0);
            return (
              <section key={sellerId} className="overflow-hidden rounded-2xl border bg-card shadow-soft" aria-label={`سبد ${group[0].sellerTitle}`}>
                <div className="flex items-center justify-between border-b border-mat-border bg-mat-surface px-4 py-3">
                  <p className="flex items-center gap-1.5 text-sm font-bold text-mat-ink">
                    <Store className="h-4 w-4 text-mat-primary" aria-hidden />
                    {group[0].sellerTitle}
                    <BadgeCheck className="h-3.5 w-3.5 text-emerald-600" aria-label="تأییدشده" />
                  </p>
                  <p className="text-xs font-bold text-mat-ink">جمع فروشنده: {faNum(sellerTotal)} تومان</p>
                </div>
                <ul className="divide-y">
                  {group.map((i) => (
                    <li key={i.productId} className="flex flex-wrap items-center gap-3 p-4">
                      <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-mat-border bg-mat-surface">
                        {i.image ? (
                          <img src={i.image} alt={i.title} className="h-full w-full object-cover" />
                        ) : (
                          <span className="flex h-full w-full items-center justify-center">
                            <Package className="h-6 w-6 text-mat-primary/50" aria-hidden />
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <Link href={`/market/product/${i.slug}`} className="line-clamp-1 text-sm font-bold hover:text-mat-strong">
                          {i.title}
                        </Link>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {faNum(i.price)} تومان / {i.unit} · حداقل {toFa(i.minOrder)} {i.unit}
                        </p>
                      </div>
                      <div className="flex items-center rounded-xl border border-mat-border" role="group" aria-label={`مقدار ${i.title}`}>
                        <button
                          type="button"
                          onClick={() => setQty(i.productId, i.qty + 1)}
                          disabled={i.qty >= i.stock}
                          className="flex h-9 w-9 items-center justify-center text-mat-primary disabled:opacity-40"
                          aria-label="افزایش"
                        >
                          <Plus className="h-4 w-4" aria-hidden />
                        </button>
                        <span className="w-14 text-center text-xs font-extrabold">{toFa(i.qty)} {i.unit}</span>
                        <button
                          type="button"
                          onClick={() => setQty(i.productId, i.qty - 1)}
                          disabled={i.qty <= i.minOrder}
                          className="flex h-9 w-9 items-center justify-center text-mat-primary disabled:opacity-40"
                          aria-label="کاهش"
                        >
                          <Minus className="h-4 w-4" aria-hidden />
                        </button>
                      </div>
                      <p className="w-32 text-end text-sm font-extrabold text-foreground">{faNum(i.qty * i.price)}</p>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:bg-destructive/10"
                        onClick={() => { removeItem(i.productId); toast.success("از سبد حذف شد"); }}
                        aria-label={`حذف ${i.title} از سبد`}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden />
                      </Button>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>

        {/* inquiry form */}
        <aside className="h-fit space-y-4 rounded-2xl border bg-card p-5 shadow-soft lg:sticky lg:top-24" aria-label="فرم استعلام خرید">
          <div>
            <h2 className="font-bold">ثبت استعلام خرید</h2>
            <p className="mt-1 text-xs leading-6 text-muted-foreground">
              برای هر فروشنده یک استعلام با کد پیگیری جداگانه صادر می‌شود. پرداخت آنلاین وجود ندارد.
            </p>
          </div>
          <div>
            <label htmlFor="inq-name" className="mb-1.5 block text-sm font-medium">نام و نام خانوادگی <span className="text-destructive">*</span></label>
            <Input id="inq-name" value={buyerName} onChange={(e) => setBuyerName(e.target.value)} placeholder="مثلاً: علی محمدی" />
          </div>
          <div>
            <label htmlFor="inq-phone" className="mb-1.5 block text-sm font-medium">شماره موبایل <span className="text-destructive">*</span></label>
            <Input id="inq-phone" dir="ltr" className="text-left" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="09xxxxxxxxx" inputMode="tel" />
          </div>
          <div>
            <label htmlFor="inq-city" className="mb-1.5 block text-sm font-medium">شهر تحویل</label>
            <Select value={citySlug} onValueChange={setCitySlug}>
              <SelectTrigger id="inq-city" className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                {cities.map((c) => (
                  <SelectItem key={c.id} value={c.slug}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label htmlFor="inq-note" className="mb-1.5 block text-sm font-medium">توضیحات (اختیاری)</label>
            <Textarea id="inq-note" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="آدرس کارگاه، برند خاص، زمان تحویل…" />
          </div>
          <div className="rounded-xl border border-mat-border bg-mat-surface p-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-mat-ink/80">جمع کل سبد</span>
              <strong className="text-base text-mat-primary">{faNum(total)} تومان</strong>
            </div>
            <p className="mt-1 flex items-center gap-1 text-[11px] text-mat-ink/70">
              <MapPin className="h-3 w-3" aria-hidden />
              هزینه حمل توسط فروشنده اعلام می‌شود
            </p>
          </div>
          <Button
            onClick={submit}
            disabled={submitting}
            className="h-12 w-full gap-2 rounded-full bg-mat-primary text-base font-bold text-white shadow-cta hover:bg-mat-strong"
          >
            {submitting ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
                در حال ثبت…
              </>
            ) : (
              <>
                <Send className="h-5 w-5" aria-hidden />
                ارسال استعلام خرید
              </>
            )}
          </Button>
        </aside>
      </div>
    </div>
  );
}
