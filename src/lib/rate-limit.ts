/**
 * Rate limiting (audit item C1 hardening).
 *
 * Sandbox/dev: in-memory `RateLimiterMemory` from rate-limiter-flexible — no
 * external store. The limiter instances are cached on `globalThis` so Next.js
 * dev-server module reloads (HMR) do not reset the counters (same pattern as
 * the OTP store in api/auth).
 *
 * Production target (Supabase): swap `getLimiter` for a Redis/Upstash-backed
 * limiter (`RateLimiterRedis`) — call sites (`guardRateLimit`) stay unchanged.
 *
 * Windows used across the app (kept in one place for the audit doc):
 *  - POST /api/auth  request-code : 5 per 10 min per IP+email  + 20 per 10 min
 *    per IP across different emails (enumeration / bombing guard)
 *  - POST /api/auth  verify       : 10 per 10 min per IP+email (6-digit OTP
 *    brute-force guard; 1M combos → 10 tries is a negligible leak)
 *  - POST /api/register-pro       : 10 per hour per IP
 *  - POST /api/leads              : 10 per hour per IP
 *  - POST /api/inquiries          : 10 per hour per IP
 */
import { RateLimiterMemory, type RateLimiterRes } from "rate-limiter-flexible";
import { NextRequest, NextResponse } from "next/server";

const globalStore = globalThis as unknown as {
  __hs_rate_limiters?: Map<string, RateLimiterMemory>;
};
const limiters = globalStore.__hs_rate_limiters ?? new Map<string, RateLimiterMemory>();
globalStore.__hs_rate_limiters = limiters;

function getLimiter(points: number, durationSec: number): RateLimiterMemory {
  // One shared instance per (points, duration) pair; keys are namespaced by
  // route/client via `clientKey`, so sharing an instance is safe.
  const cacheKey = `${points}:${durationSec}`;
  let limiter = limiters.get(cacheKey);
  if (!limiter) {
    limiter = new RateLimiterMemory({ points, duration: durationSec, keyPrefix: "hs" });
    limiters.set(cacheKey, limiter);
  }
  return limiter;
}

/** First public IP (x-forwarded-for) + logical route name → limiter key. */
export function clientKey(req: NextRequest, route: string): string {
  const xff = req.headers.get("x-forwarded-for") || "";
  const ip =
    xff.split(",")[0]?.trim() || req.headers.get("x-real-ip")?.trim() || "unknown-ip";
  return `${route}:${ip}`;
}

export type RateLimitResult = {
  allowed: boolean;
  /** Seconds the client should wait before retrying (for Retry-After). */
  retryAfterSec: number;
};

/**
 * Consume 1 point for `key`. Never throws: if the store itself fails we
 * fail-open so rate limiting cannot take the app down.
 */
export async function checkRateLimit(
  key: string,
  points: number,
  durationSec: number
): Promise<RateLimitResult> {
  try {
    await getLimiter(points, durationSec).consume(key, 1);
    return { allowed: true, retryAfterSec: 0 };
  } catch (rej) {
    const ms = (rej as RateLimiterRes)?.msBeforeNext ?? 60_000;
    return { allowed: false, retryAfterSec: Math.max(1, Math.ceil(ms / 1000)) };
  }
}

/** 429 response with a Persian message + Retry-After header. */
export function rateLimitedResponse(retryAfterSec: number): NextResponse {
  return NextResponse.json(
    { error: "تلاش بیش از حد؛ کمی بعد دوباره امتحان کنید" },
    {
      status: 429,
      headers: { "Retry-After": String(Math.max(1, retryAfterSec)) },
    }
  );
}

/**
 * Convenience guard for route handlers.
 * Returns `null` when the request may proceed, otherwise a ready-to-return
 * 429 NextResponse. `extraKey` (e.g. email/phone) scopes the counter per
 * identity inside a route: final key = route:ip:extraKey.
 */
export async function guardRateLimit(
  req: NextRequest,
  route: string,
  points: number,
  durationSec: number,
  extraKey?: string
): Promise<NextResponse | null> {
  const key = extraKey
    ? `${clientKey(req, route)}:${extraKey}`
    : clientKey(req, route);
  const res = await checkRateLimit(key, points, durationSec);
  return res.allowed ? null : rateLimitedResponse(res.retryAfterSec);
}
