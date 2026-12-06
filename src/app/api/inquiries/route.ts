import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { guardRateLimit } from "@/lib/rate-limit";
import { loadTaxonomy, effectiveCommission } from "@/lib/server-taxonomy";

export const dynamic = "force-dynamic";

// Rate limit (audit C1 hardening): public write endpoint — 10 purchase
// inquiries per hour per IP. See src/lib/rate-limit.ts for the full table.
const INQUIRY_POINTS = 10;
const INQUIRY_WINDOW = 60 * 60; // 1 hour

const bodySchema = z.object({
  buyerName: z.string().trim().min(2, "نام را کامل وارد کنید").max(60),
  phone: z.string().trim().regex(/^09\d{9}$/, "شماره موبایل معتبر نیست"),
  citySlug: z.string().trim().min(1),
  note: z.string().trim().max(500).optional().nullable(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        qty: z.number().int().min(1).max(100000),
      }),
    )
    .min(1, "سبد خرید خالی است")
    .max(40),
});

/** Unique tracking code for material inquiries («M» prefix, distinct from service leads). */
async function generateInquiryCode(): Promise<string> {
  for (let i = 0; i < 20; i++) {
    const code = `M${Math.floor(100000 + Math.random() * 900000)}`;
    const exists = await db.materialInquiry.findUnique({ where: { trackingCode: code } });
    if (!exists) return code;
  }
  return `M${Date.now()}`.slice(0, 7);
}

export async function POST(req: NextRequest) {
  const limited = await guardRateLimit(req, "inquiries", INQUIRY_POINTS, INQUIRY_WINDOW);
  if (limited) return limited;
  try {
    const parsed = bodySchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "داده نامعتبر" },
        { status: 400 },
      );
    }
    const { buyerName, phone, citySlug, note, items } = parsed.data;

    const city = await db.city.findUnique({ where: { slug: citySlug }, select: { id: true } });
    if (!city) return NextResponse.json({ error: "شهر معتبر نیست" }, { status: 400 });

    // Server-side recompute: never trust client prices. Group items per seller
    // (per-lead commission model — one inquiry per seller).
    const ids = [...new Set(items.map((i) => i.productId))];
    const products = await db.materialProduct.findMany({
      where: { id: { in: ids }, isActive: true, seller: { isActive: true, verified: true } },
      include: {
        seller: { select: { id: true, title: true } },
        city: { select: { id: true } },
      },
    });
    if (products.length === 0) {
      return NextResponse.json({ error: "هیچ محصول معتبری در سبد نیست" }, { status: 400 });
    }

    const qtyByProduct = new Map(items.map((i) => [i.productId, i.qty]));
    const bySeller = new Map<string, typeof products>();
    for (const p of products) {
      const arr = bySeller.get(p.seller.id) ?? [];
      arr.push(p);
      bySeller.set(p.seller.id, arr);
    }

    const taxonomy = await loadTaxonomy();

    const results: { trackingCode: string; sellerTitle: string; total: number; itemCount: number }[] = [];
    for (const [sellerId, sellerProducts] of bySeller) {
      const lines = sellerProducts.map((p) => {
        const qty = Math.min(qtyByProduct.get(p.id) ?? p.minOrder, Math.max(p.stock, 1));
        return { productId: p.id, title: p.title, qty, unit: p.unit, price: p.price };
      });
      const total = lines.reduce((a, l) => a + l.qty * l.price, 0);
      // flat per-lead commission from the seller's first product category chain
      const commissionAmount = effectiveCommission(taxonomy, sellerProducts[0].categoryId);
      const trackingCode = await generateInquiryCode();
      await db.materialInquiry.create({
        data: {
          trackingCode,
          sellerId,
          buyerName,
          phone,
          cityId: city.id,
          note: note ?? null,
          itemsJson: JSON.stringify(lines),
          totalAmount: total,
          commissionAmount,
        },
      });
      results.push({
        trackingCode,
        sellerTitle: sellerProducts[0].seller.title,
        total,
        itemCount: lines.length,
      });
    }

    return NextResponse.json({ ok: true, inquiries: results });
  } catch {
    return NextResponse.json({ error: "خطا در ثبت استعلام خرید" }, { status: 500 });
  }
}
