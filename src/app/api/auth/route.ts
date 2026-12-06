import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { guardRateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

// In-memory OTP store (demo). In production, Supabase Auth magic-link handles this.
const globalOtp = globalThis as unknown as { __hs_otp?: Map<string, { code: string; exp: number }> };
const otpStore = globalOtp.__hs_otp ?? new Map<string, { code: string; exp: number }>();
globalOtp.__hs_otp = otpStore;

const emailSchema = z.string().email("ایمیل معتبر وارد کنید");

/**
 * Rate limit windows (audit C1 — see src/lib/rate-limit.ts for the full table):
 *  - request-code: 5 per 10 min per IP+email, plus a 20 per 10 min per-IP cap
 *    across different emails (enumeration / bombing guard).
 *  - verify: 10 per 10 min per IP+email (6-digit OTP brute-force guard).
 */
const REQ_CODE_POINTS = 5;
const REQ_CODE_WINDOW = 10 * 60; // 10 minutes
const REQ_CODE_IP_POINTS = 20;
const VERIFY_POINTS = 10;
const VERIFY_WINDOW = 10 * 60; // 10 minutes

export async function GET(req: NextRequest) {
  try {
    // C2 fix: token comes from the HttpOnly cookie session first;
    // Bearer header kept only as a legacy fallback during transition.
    let token: string | null = null;
    try {
      const cookieSession = await getSession();
      token = cookieSession.token ?? null;
    } catch {
      // no cookie store in context → fall through
    }
    if (!token) {
      const header = req.headers.get("authorization") || "";
      token = header.startsWith("Bearer ") ? header.slice(7) : null;
    }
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

      // C1 fix: rate limit code issuance (email-bombing / enumeration guard).
      const limited = await guardRateLimit(
        req, "auth-req-code", REQ_CODE_POINTS, REQ_CODE_WINDOW, email
      );
      if (limited) return limited;
      const ipLimited = await guardRateLimit(
        req, "auth-req-code-ip", REQ_CODE_IP_POINTS, REQ_CODE_WINDOW
      );
      if (ipLimited) return ipLimited;

      const code = String(Math.floor(100000 + Math.random() * 900000));
      otpStore.set(email, { code, exp: Date.now() + 10 * 60 * 1000 });

      // C1 (audit): the OTP code must NEVER leak in API responses in production.
      // It is returned ONLY in dev/sandbox (demo: true) so the flow is testable
      // without an email provider. In production the code is delivered out of
      // band (Supabase Auth magic link / transactional email).
      const isProd = process.env.NODE_ENV === "production";
      return NextResponse.json({
        ok: true,
        demo: !isProd,
        ...(isProd ? {} : { code }),
      });
    }

    if (action === "verify") {
      const email = emailSchema.parse(String(body.email || "").trim().toLowerCase());
      const code = String(body.code || "").trim();

      // C1 fix: cap verification attempts (6-digit OTP brute force).
      const limited = await guardRateLimit(
        req, "auth-verify", VERIFY_POINTS, VERIFY_WINDOW, email
      );
      if (limited) return limited;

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

      // C2 fix: the session travels in an encrypted HttpOnly cookie — NOT in
      // the JSON body. The DB Session row above remains the revocation path.
      const cookieSession = await getSession();
      cookieSession.token = token;
      cookieSession.profileId = profile.id;
      cookieSession.role = profile.role;
      await cookieSession.save();

      return NextResponse.json({
        ok: true,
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
      // C2 fix: destroy the cookie session; also delete the backing DB Session
      // row (revocation). Bearer fallback kept for legacy clients.
      const cookieSession = await getSession();
      const cookieToken = cookieSession.token ?? null;
      const header = req.headers.get("authorization") || "";
      const bearerToken = header.startsWith("Bearer ") ? header.slice(7) : null;
      const stale = cookieToken ?? bearerToken;
      if (stale) await db.session.deleteMany({ where: { id: stale } });
      cookieSession.destroy();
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
