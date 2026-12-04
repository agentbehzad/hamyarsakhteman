import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

// In-memory OTP store (demo). In production, Supabase Auth magic-link handles this.
const globalOtp = globalThis as unknown as { __hs_otp?: Map<string, { code: string; exp: number }> };
const otpStore = globalOtp.__hs_otp ?? new Map<string, { code: string; exp: number }>();
globalOtp.__hs_otp = otpStore;

const emailSchema = z.string().email("ایمیل معتبر وارد کنید");

export async function GET(req: NextRequest) {
  try {
    const header = req.headers.get("authorization") || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) return NextResponse.json({ profile: null });

    const session = await db.session.findUnique({ where: { id: token } });
    if (!session || session.expiresAt < new Date()) {
      return NextResponse.json({ profile: null });
    }
    const profile = await db.profile.findUnique({
      where: { id: session.userId },
      include: { pro: true },
    });
    if (!profile) return NextResponse.json({ profile: null });

    return NextResponse.json({
      profile: {
        id: profile.id,
        email: profile.email,
        role: profile.role,
        fullName: profile.fullName,
        phone: profile.phone,
        proSlug: profile.pro?.slug ?? null,
        proVerified: profile.pro?.verified ?? false,
      },
    });
  } catch (e) {
    console.error("auth me error", e);
    return NextResponse.json({ profile: null });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = body?.action;

    if (action === "request-code") {
      const email = emailSchema.parse(String(body.email || "").trim().toLowerCase());
      const code = String(Math.floor(100000 + Math.random() * 900000));
      otpStore.set(email, { code, exp: Date.now() + 10 * 60 * 1000 });
      // Demo mode: return the code so the flow is testable without an email provider.
      // In production, send it via transactional email (Supabase Auth magic link / OTP).
      return NextResponse.json({ ok: true, code, demo: true });
    }

    if (action === "verify") {
      const email = emailSchema.parse(String(body.email || "").trim().toLowerCase());
      const code = String(body.code || "").trim();
      const entry = otpStore.get(email);
      if (!entry || entry.exp < Date.now() || entry.code !== code) {
        return NextResponse.json({ error: "کد تأیید نامعتبر یا منقضی است" }, { status: 400 });
      }
      otpStore.delete(email);

      let profile = await db.profile.findUnique({ where: { email }, include: { pro: true } });
      if (!profile) {
        profile = await db.profile.create({
          data: { email, role: "user" },
          include: { pro: true },
        });
      }

      const token = `${crypto.randomUUID()}${crypto.randomUUID()}`.replace(/-/g, "").slice(0, 48);
      await db.session.create({
        data: {
          id: token,
          userId: profile.id,
          expiresAt: new Date(Date.now() + 30 * 24 * 3600 * 1000),
        },
      });

      return NextResponse.json({
        token,
        profile: {
          id: profile.id,
          email: profile.email,
          role: profile.role,
          fullName: profile.fullName,
          phone: profile.phone,
          proSlug: profile.pro?.slug ?? null,
          proVerified: profile.pro?.verified ?? false,
        },
      });
    }

    if (action === "logout") {
      const header = req.headers.get("authorization") || "";
      const token = header.startsWith("Bearer ") ? header.slice(7) : null;
      if (token) await db.session.deleteMany({ where: { id: token } });
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "عملیات نامشخص" }, { status: 400 });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: e.issues[0]?.message || "ورودی نامعتبر" }, { status: 400 });
    }
    console.error("auth error", e);
    return NextResponse.json({ error: "خطا در احراز هویت" }, { status: 500 });
  }
}
