"use client";

/* ---------------------------------------------------------------------------
 * «بازار مصالح» — materials marketplace.
 *
 * Cherry-pick notes (audit approved):
 *   - vercel/commerce (MIT): AddToCart pill with out-of-stock disabled state +
 *     aria-live status, product page composition (h1 + price pill + description
 *     + buy block), cart entry point with count badge → adapted for RTL
 *     Persian + toman pricing + zustand-persisted cart.
 *   - Business model adaptation: no payment integration. The cart converts
 *     into a per-seller «استعلام خرید» (purchase inquiry) = per-lead commission.
 *   - Section visual identity: warm clay/copper palette (--mat-* tokens),
 *     brick-bond pattern — distinct from the teal services identity.
 * ------------------------------------------------------------------------- */

import { memo, useCallback, useMemo, useState } from "react";
import {
  Package, PackageCheck, Search, ShoppingCart, Store, MapPin, ChevronLeft,
  BadgeCheck, Minus, Plus, Layers, ArrowRight, Ban, Info,
} from "lucide-react";
import Link from "@/lib/router";
import { useRoute, navigate } from "@/lib/router";
import { api } from "@/lib/api";
import { useFetch } from "@/components/site/use-fetch";
import { useBootstrap } from "@/components/site/bootstrap-context";
import { CitySelect } from "@/components/site/city-select";
import { Spinner, EmptyState } from "@/components/site/shared";
import { toFa, faNum, money, faDate } from "@/lib/format";
import { useCart } from "@/lib/cart-store";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// ---------------------------------------------------------------- shared types
export type MarketProduct = {
  id: string; slug: string; title: string; description: string;
  price: number; unit: string; minOrder: number; stock: number;
  image: string | null; brand: string | null;
  sellerId: string; sellerTitle: string; sellerSlug: string; sellerVerified: boolean;
  cityName: string; citySlug: string;
  categoryName: string; categorySlug: string; createdAt: string;
};

// ---------------------------------------------------------------- product card
function ProductImage({ image, title, className }: { image: string | null; title: string; className?: string }) {
  if (image) {
    return (
      <img
        src={image}
        alt={title}
        loading="lazy"
        className={`h-full w-full object-cover ${className ?? ""}`}
      />
    );
  }
  return (
    <div className={`flex h-full w-full items-center justify-center bg-mat-surface ${className ?? ""}`}>
      <Package className="h-10 w-10 text-mat-primary/50" aria-hidden />
    </div>
  );
}

function StockChip({ stock }: { stock: number }) {
  return stock > 0 ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
      <PackageCheck className="h-3 w-3" aria-hidden />
      موجود در انبار
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-bold text-muted-foreground">
      <Ban className="h-3 w-3" aria-hidden />
      ناموجود
    </span>
  );
}

function AddToCartButton({ product, qty = 0, full = false }: { product: MarketProduct; qty?: number; full?: boolean }) {
  const addItem = useCart((s) => s.addItem);
  const [justAdded, setJustAdded] = useState(false);
  const outOfStock = product.stock <= 0;
  const quantity = qty > 0 ? qty : Math.max(product.minOrder, 1);

  // vercel/commerce pattern: aria-live polite status announcement (adapted, RTL)
  const statusId = `cart-status-${product.id}`;

  return (
    <>
      <Button
        size="sm"
        disabled={outOfStock}
        aria-describedby={statusId}
        onClick={() => {
          addItem(
            {
              productId: product.id, slug: product.slug, title: product.title,
              price: product.price, unit: product.unit, image: product.image,
              minOrder: product.minOrder, stock: product.stock,
              sellerId: product.sellerId, sellerTitle: product.sellerTitle,
              cityName: product.cityName,
            },
            quantity,
          );
          toast.success(`«${product.title}» به سبد اضافه شد`);
          setJustAdded(true);
          window.setTimeout(() => setJustAdded(false), 1600);
        }}
        className={`gap-1.5 rounded-full bg-mat-primary font-bold text-white hover:bg-mat-strong ${full ? "h-11 w-full text-sm" : ""}`}
      >
        {justAdded ? (
          <>
            <BadgeCheck className="h-4 w-4" aria-hidden />
            افزوده شد
          </>
        ) : (
          <>
            <ShoppingCart className="h-4 w-4" aria-hidden />
            افزودن به سبد
          </>
        )}
      </Button>
      <p aria-live="polite" role="status" className="sr-only">
        {justAdded ? `${product.title} به سبد خرید اضافه شد` : ""}
      </p>
    </>
  );
}

// memo: the `product` prop is referentially stable between fetches, so parent
// re-renders (router context churn, cart toasts, qty-stepper state) skip the
// whole card subtree. content-visibility:auto makes below-fold cards skip
// style/layout/paint until scrolled near; `contain-intrinsic-size:auto H`
// remembers the real height after first paint, so there is no scrollbar shift.
export const ProductCard = memo(function ProductCard({ product }: { product: MarketProduct }) {
  return (
    <article className="card-lift [content-visibility:auto] [contain-intrinsic-size:auto_400px] flex flex-col overflow-hidden rounded-2xl border border-mat-border bg-card shadow-soft">
      <Link href={`/market/product/${product.slug}`} className="relative block aspect-[4/3] overflow-hidden" ariaLabel={`مشاهده ${product.title}`}>
        <ProductImage image={product.image} title={product.title} className="transition-transform duration-500 hover:scale-105" />
        <span className="absolute top-2 start-2 rounded-full bg-mat-surface/95 px-2.5 py-1 text-[11px] font-extrabold text-mat-ink shadow-soft">
          {faNum(product.price)} تومان / {product.unit}
        </span>
        {product.stock <= 0 && (
          <span className="absolute inset-0 flex items-center justify-center bg-background/60 text-sm font-extrabold text-foreground">
            ناموجود
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <Link href={`/market/product/${product.slug}`} className="line-clamp-2 font-bold leading-6 text-foreground hover:text-mat-strong">
          {product.title}
        </Link>
        <p className="flex items-center gap-1 text-xs text-muted-foreground">
          <Store className="h-3.5 w-3.5 shrink-0 text-mat-primary" aria-hidden />
          <span className="truncate">{product.sellerTitle}</span>
          {product.sellerVerified && <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-label="فروشنده تأییدشده" />}
        </p>
        <p className="flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
          {product.cityName}
        </p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-1">
          <StockChip stock={product.stock} />
          <AddToCartButton product={product} />
        </div>
      </div>
    </article>
  );
});

// ---------------------------------------------------------------- marketplace listing
const SORTS = [
  { key: "newest", label: "جدیدترین" },
  { key: "price-asc", label: "ارزان‌ترین" },
  { key: "price-desc", label: "گران‌ترین" },
];

export function MarketView() {
  const route = useRoute();
  const { data: boot } = useBootstrap();
  const categories = boot.categories;
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);

  const category = route.query.get("category") || "";
  const city = route.query.get("city") || "";
  const sort = route.query.get("sort") || "newest";

  // route.query comes from a cached snapshot (referentially stable until the
  // hash changes), so this handler stays stable across filter keystrokes.
  const setParam = useCallback(
    (key: string, value: string) => {
      const sp = new URLSearchParams(route.query.toString());
      if (value) sp.set(key, value);
      else sp.delete(key);
      setPage(1);
      navigate(`/market?${sp.toString()}`, { replace: false });
    },
    [route.query],
  );

  const url = `/api/products?category=${encodeURIComponent(category)}&city=${encodeURIComponent(city)}&sort=${encodeURIComponent(sort)}&q=${encodeURIComponent(q)}&page=${page}&pageSize=12`;
  const { data, loading } = useFetch<{
    items: MarketProduct[]; total: number; page: number; pageSize: number; sellersCount: number;
  }>(url);

  // material branch chips (level-2 nodes under material roots)
  const materialBranches = useMemo(() => {
    const roots = categories.filter((c) => c.type === "material" && c.level === 1);
    const branchIds = new Set(categories.filter((c) => c.type === "material" && c.level === 2).map((c) => c.id));
    return roots.flatMap((r) =>
      categories.filter((c) => branchIds.has(c.id) && c.parentId === r.id).map((c) => ({ id: c.id, slug: c.slug, name: c.name, root: r.name })),
    );
  }, [categories]);

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  // Memoized card rows: while `data` is unchanged the grid JSX keeps its
  // reference, so unrelated re-renders (router churn, cart store updates,
  // search keystrokes) bail out of re-rendering the 12 ProductCards.
  // No TanStack virtualization here: the API is server-paginated at
  // pageSize=12 (≤24), so all cards must stay in the DOM anyway and a
  // virtualizer would only add complexity (grid columns + RTL offset math).
  const productGrid = useMemo(
    () =>
      data && data.items.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {data.items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : null,
    [data],
  );

  return (
    <div>
      {/* identity hero — clay gradient + brick-bond pattern */}
      <section className="identity-materials relative overflow-hidden text-white" aria-label="سرمایه بازار مصالح">
        <div className="bg-bond absolute inset-0" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:py-14">
          <p className="text-xs font-bold tracking-wide text-white/80">همیارساختمان · بازار مصالح</p>
          <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
            خرید مصالح ساختمانی از فروشندگان تأییدشده تکاب
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-white/90 sm:text-base">
            قیمت روز سیمان، گچ، آجر، میلگرد، کاشی، سنگ و ماسه را ببینید؛ سبد خرید را بسازید و یکجا
            «استعلام خرید» برای فروشنده‌ها بفرستید — بدون پرداخت آنلاین، با کد پیگیری برای هر فروشنده.
          </p>
          <div className="mt-5 flex flex-wrap gap-2 text-xs font-bold" aria-label="آمار بازار">
            <span className="rounded-full bg-white/15 px-3 py-1.5">{data ? `${toFa(data.total)} محصول` : "…"}</span>
            <span className="rounded-full bg-white/15 px-3 py-1.5">{data ? `${toFa(data.sellersCount)} فروشنده تأییدشده` : "…"}</span>
            <span className="rounded-full bg-white/15 px-3 py-1.5">پرداخت حضوری / هنگام تحویل</span>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8">
        {/* category rail */}
        <nav className="mb-4 flex gap-2 overflow-x-auto pb-1" aria-label="شاخه‌های مصالح">
          <button
            type="button"
            onClick={() => setParam("category", "")}
            className={`shrink-0 rounded-full border px-3.5 py-2 text-xs font-bold transition-colors ${
              !category ? "border-mat-primary bg-mat-primary text-white" : "border-mat-border bg-mat-surface text-mat-ink hover:bg-mat-muted"
            }`}
          >
            همه مصالح
          </button>
          {materialBranches.map((b) => (
            <button
              key={b.slug}
              type="button"
              onClick={() => setParam("category", b.slug)}
              className={`shrink-0 rounded-full border px-3.5 py-2 text-xs font-bold transition-colors ${
                category === b.slug ? "border-mat-primary bg-mat-primary text-white" : "border-mat-border bg-mat-surface text-mat-ink hover:bg-mat-muted"
              }`}
            >
              {b.name}
            </button>
          ))}
        </nav>

        {/* filters — city via the shared CitySelect pattern (Wave 2 t2) */}
        <div className="mb-6 flex flex-wrap items-center gap-3 rounded-2xl border bg-card p-4 shadow-soft">
          <CitySelect
            value={city || "all"}
            onValueChange={(v) => setParam("city", v === "all" ? "" : v)}
            className="w-40"
            ariaLabel="انتخاب شهر"
          />
          <Select value={sort} onValueChange={(v) => setParam("sort", v)}>
            <SelectTrigger className="w-36" aria-label="ترتیب نمایش"><SelectValue /></SelectTrigger>
            <SelectContent>
              {SORTS.map((s) => (
                <SelectItem key={s.key} value={s.key}>{s.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex min-w-56 flex-1 gap-2">
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && setPage(1)}
              placeholder="جستجوی محصول، برند یا فروشگاه…"
              aria-label="جستجوی محصولات"
            />
            <Button variant="outline" size="icon" aria-label="جستجو" onClick={() => setPage(1)}>
              <Search className="h-4 w-4" aria-hidden />
            </Button>
          </div>
        </div>

        {loading ? (
          <Spinner />
        ) : productGrid ? (
          <>
            {productGrid}
            {totalPages > 1 && (
              <nav className="mt-6 flex items-center justify-center gap-3" aria-label="صفحه‌بندی محصولات">
                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>قبلی</Button>
                <span className="text-sm text-muted-foreground">صفحه {toFa(page)} از {toFa(totalPages)}</span>
                <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>بعدی</Button>
              </nav>
            )}
          </>
        ) : (
          <EmptyState
            title="محصولی یافت نشد"
            description="فیلترها را تغییر دهید یا عبارت دیگری جستجو کنید."
          />
        )}

        {/* trust note */}
        <div className="mt-8 flex items-start gap-2 rounded-2xl border border-mat-border bg-mat-surface p-4 text-sm leading-7 text-mat-ink">
          <Info className="mt-1 h-4 w-4 shrink-0 text-mat-primary" aria-hidden />
          <p>
            <strong>چطور کار می‌کند؟</strong> محصول را به سبد اضافه کنید و فرم استعلام را بفرستید؛ برای هر فروشنده
            یک کد پیگیری جداگانه صادر می‌شود. فروشنده با شما تماس می‌گیرد، قیمت نهایی و هزینه حمل را اعلام می‌کند و
            پرداخت حضوری یا هنگام تحویل انجام می‌شود. هیچ پرداخت آنلاینی در همیارساختمان انجام نمی‌شود.
          </p>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- product page
type ProductDetail = {
  id: string; slug: string; title: string; description: string;
  price: number; unit: string; minOrder: number; stock: number;
  image: string | null; brand: string | null; createdAt: string;
  seller: { id: string; title: string; slug: string; verified: boolean; ratingAvg: number; ratingCount: number };
  cityName: string; citySlug: string;
  categoryPath: { name: string; slug: string; level: number }[];
};

export function MarketProductView({ slug }: { slug: string }) {
  const addItem = useCart((s) => s.addItem);
  // qty keyed by product id — resets automatically when navigating to another
  // product (render-phase adjustment, no setState-in-effect).
  const [qtyState, setQtyState] = useState<{ id: string; qty: number }>({ id: "", qty: 0 });
  const { data, loading, error } = useFetch<{ product: ProductDetail; related: MarketProduct[] }>(
    `/api/products/${encodeURIComponent(slug)}`,
  );

  // Related-products rows are memoized on the fetched payload: qty-stepper
  // clicks and local state churn no longer re-create/re-render related cards.
  const relatedGrid = useMemo(
    () =>
      data && data.related.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {data.related.map((r) => (
            <ProductCard key={r.id} product={r} />
          ))}
        </div>
      ) : null,
    [data],
  );

  const product = data?.product;
  const productId = product?.id ?? "";
  const minQty = Math.max(product?.minOrder ?? 1, 1);
  const maxQty = Math.max(product?.stock ?? 1, 1);
  const qty = qtyState.id === productId ? Math.min(Math.max(qtyState.qty, minQty), maxQty) : minQty;
  const setQty = (v: number) => setQtyState({ id: productId, qty: v });

  // Viewport-tall loading shell (Wave 3 CLS pattern) — the Spinner→content
  // swap must not drag the footer through the viewport.
  if (loading) {
    return (
      <div className="min-h-screen" aria-busy="true">
        <Spinner />
      </div>
    );
  }
  if (error || !product) {
    return <EmptyState title="محصول یافت نشد" description="ممکن است محصول حذف یا غیرفعال شده باشد." />;
  }

  const outOfStock = product.stock <= 0;
  const clampedQty = qty;
  const lineTotal = clampedQty * product.price;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {/* breadcrumbs (5-level taxonomy path) */}
      <nav aria-label="مسیر دسته‌بندی" className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
        <Link href="/market" className="font-bold text-mat-primary hover:underline">بازار مصالح</Link>
        {product.categoryPath.map((c) => (
          <span key={c.slug} className="flex items-center gap-1.5">
            <ChevronLeft className="h-3 w-3" aria-hidden />
            <Link href={`/market?category=${c.slug}`} className="hover:text-mat-strong hover:underline">{c.name}</Link>
          </span>
        ))}
        <ChevronLeft className="h-3 w-3" aria-hidden />
        <span className="font-medium text-foreground">{product.title}</span>
      </nav>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* gallery */}
        <div className="overflow-hidden rounded-3xl border border-mat-border shadow-soft-lg">
          <div className="aspect-[4/3]">
            <ProductImage image={product.image} title={product.title} />
          </div>
        </div>

        {/* buy block — vercel/commerce composition adapted */}
        <div className="flex flex-col gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <StockChip stock={product.stock} />
              {product.brand && (
                <span className="rounded-full bg-mat-muted px-2 py-0.5 text-[11px] font-bold text-mat-ink">
                  برند: {product.brand}
                </span>
              )}
            </div>
            <h1 className="mt-2 text-2xl font-extrabold leading-9 text-foreground">{product.title}</h1>
          </div>

          {/* price pill (commerce price component, toman) */}
          <div className="flex flex-wrap items-baseline justify-between gap-3 rounded-2xl border border-mat-border bg-mat-surface p-4">
            <div>
              <p className="text-xs text-mat-ink/80">قیمت هر {product.unit}</p>
              <p className="mt-1 text-2xl font-extrabold text-mat-primary">{faNum(product.price)} تومان</p>
            </div>
            <p className="text-xs text-mat-ink/80">
              حداقل سفارش: <strong className="text-mat-ink">{toFa(product.minOrder)} {product.unit}</strong>
            </p>
          </div>

          {/* quantity stepper */}
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center rounded-xl border border-mat-border bg-card" role="group" aria-label="انتخاب مقدار">
              <button
                type="button"
                onClick={() => setQty(clampedQty + 1)}
                disabled={outOfStock || clampedQty >= product.stock}
                className="flex h-10 w-10 items-center justify-center text-mat-primary disabled:opacity-40"
                aria-label="افزایش مقدار"
              >
                <Plus className="h-4 w-4" aria-hidden />
              </button>
              <span className="w-16 text-center text-sm font-extrabold" aria-live="polite">
                {toFa(clampedQty)} {product.unit}
              </span>
              <button
                type="button"
                onClick={() => setQty(Math.max(clampedQty - 1, product.minOrder))}
                disabled={outOfStock || clampedQty <= product.minOrder}
                className="flex h-10 w-10 items-center justify-center text-mat-primary disabled:opacity-40"
                aria-label="کاهش مقدار"
              >
                <Minus className="h-4 w-4" aria-hidden />
              </button>
            </div>
            <p className="text-sm text-muted-foreground">
              جمع: <strong className="text-foreground">{faNum(lineTotal)} تومان</strong>
            </p>
          </div>

          {/* add to cart — commerce pill, out-of-stock disabled */}
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              size="lg"
              disabled={outOfStock}
              onClick={() => {
                addItem(
                  {
                    productId: product.id, slug: product.slug, title: product.title,
                    price: product.price, unit: product.unit, image: product.image,
                    minOrder: product.minOrder, stock: product.stock,
                    sellerId: product.seller.id, sellerTitle: product.seller.title,
                    cityName: product.cityName,
                  },
                  clampedQty,
                );
                toast.success(`${toFa(clampedQty)} ${product.unit} «${product.title}» به سبد اضافه شد`);
              }}
              className="h-12 flex-1 gap-2 rounded-full bg-mat-primary text-base font-bold text-white shadow-cta hover:bg-mat-strong"
            >
              <ShoppingCart className="h-5 w-5" aria-hidden />
              افزودن به سبد خرید
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-12 gap-2 rounded-full border-mat-border text-mat-ink hover:bg-mat-muted"
              onClick={() => navigate("/cart")}
            >
              مشاهده سبد
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Button>
          </div>
          <p aria-live="polite" role="status" className="sr-only">
            {outOfStock ? "این محصول موجود نیست" : `مقدار ${toFa(clampedQty)} ${product.unit} انتخاب شد`}
          </p>

          {/* seller card — no phone: inquiry flow is the lead */}
          <div className="rounded-2xl border bg-card p-4 shadow-soft">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">فروشنده</p>
                <p className="mt-0.5 flex items-center gap-1.5 font-bold text-foreground">
                  <Store className="h-4 w-4 shrink-0 text-mat-primary" aria-hidden />
                  {product.seller.title}
                  {product.seller.verified && <BadgeCheck className="h-4 w-4 shrink-0 text-emerald-600" aria-label="تأییدشده" />}
                </p>
                <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5" aria-hidden />
                  {product.cityName}
                </p>
              </div>
              <div className="text-end">
                <p className="text-xs text-muted-foreground">امتیاز فروشنده</p>
                <p className="text-lg font-extrabold text-mat-strong">{toFa(product.seller.ratingAvg.toFixed(1))}</p>
                <p className="text-[11px] text-muted-foreground">({toFa(product.seller.ratingCount)} نظر)</p>
              </div>
            </div>
            <p className="mt-3 rounded-xl bg-mat-surface p-3 text-xs leading-6 text-mat-ink">
              شماره تماس فروشنده پس از ارسال استعلام خرید و تماس فروشنده در اختیار شما قرار می‌گیرد؛
              این سیاست از تماس‌های ناخواسته جلوگیری می‌کند.
            </p>
          </div>
        </div>
      </div>

      {/* description + specs */}
      <section className="mt-8 grid gap-4 lg:grid-cols-3" aria-label="مشخصات محصول">
        <div className="rounded-2xl border bg-card p-5 shadow-soft lg:col-span-2">
          <h2 className="text-sm font-bold text-foreground">توضیحات محصول</h2>
          <p className="mt-3 text-sm leading-8 text-muted-foreground">{product.description}</p>
        </div>
        <dl className="rounded-2xl border bg-card p-5 text-sm shadow-soft">
          <h2 className="text-sm font-bold text-foreground">مشخصات</h2>
          <div className="mt-3 space-y-2.5">
            {[
              ["دسته‌بندی", product.categoryPath.map((c) => c.name).join(" ← ")],
              ["واحد فروش", product.unit],
              ["حداقل سفارش", `${toFa(product.minOrder)} ${product.unit}`],
              ["موجودی انبار", `${toFa(product.stock)} ${product.unit}`],
              ["شهر فروشنده", product.cityName],
              ["تاریخ ثبت", faDate(product.createdAt)],
            ].map(([k, v]) => (
              <div key={k} className="flex items-start justify-between gap-3 border-b border-dashed pb-2 last:border-0 last:pb-0">
                <dt className="text-xs text-muted-foreground">{k}</dt>
                <dd className="text-end font-medium text-foreground">{v}</dd>
              </div>
            ))}
          </div>
        </dl>
      </section>

      {/* related products */}
      {relatedGrid && (
        <section className="mt-8" aria-label="محصولات مرتبط">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-bold text-foreground">
            <Layers className="h-4 w-4 text-mat-primary" aria-hidden />
            محصولات مرتبط
          </h2>
          {relatedGrid}
        </section>
      )}
    </div>
  );
}
