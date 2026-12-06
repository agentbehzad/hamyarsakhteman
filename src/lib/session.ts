/**
 * HttpOnly cookie session (audit fix C2).
 *
 * Design:
 *  - The 48-hex DB session token is no longer exposed to client JS (no
 *    localStorage, no `Authorization: Bearer` header). It travels ONLY inside
 *    an encrypted, HttpOnly cookie managed by iron-session.
 *  - The DB `Session` table keeps working: the same token is stored there
 *    (revocation path + Supabase-parity during migration).
 *  - Server-side, `getAuthUser` reads this cookie first and falls back to the
 *    Bearer header only for backward compatibility during the transition.
 *
 * iron-session v9 in Next.js App Router: `getIronSession(await cookies(), opts)`
 * — the shape of `await cookies()` from `next/headers` is exactly the
 * `CookieStore` interface iron-session expects, and cookie writes made through
 * it inside Route Handlers are attached to the outgoing response.
 */
import { getIronSession, type IronSession, type SessionOptions } from "iron-session";
import { cookies } from "next/headers";

export type SessionData = {
  /** 48-hex DB session token (also kept in the `Session` table). */
  token?: string;
  /** Profile id the token belongs to (informational, DB is source of truth). */
  profileId?: string;
  /** 'user' | 'pro' | 'admin' (informational, DB is source of truth). */
  role?: string;
};

const isProd = process.env.NODE_ENV === "production";

// SECURITY: in production SESSION_SECRET (>= 32 chars) MUST be set — it is the
// encryption password of the session cookie. Fail closed rather than silently
// running production with a known constant.
if (isProd && !process.env.SESSION_SECRET) {
  throw new Error(
    "SESSION_SECRET env var is required in production (iron-session cookie password, >= 32 chars)"
  );
}

// Dev/sandbox fallback only — never used when NODE_ENV === "production".
const DEV_FALLBACK_SECRET = "hs-sandbox-dev-secret-0123456789abcdef!!";

export const sessionOptions: SessionOptions = {
  cookieName: "hs_session",
  password: process.env.SESSION_SECRET ?? DEV_FALLBACK_SECRET,
  // 30 days — mirrors the DB Session.expiresAt window (30 days at login).
  // iron-session derives the cookie max-age from ttl automatically (ttl - 60s).
  ttl: 30 * 24 * 3600,
  cookieOptions: {
    httpOnly: true, // unreadable from JS → token not exposed to XSS (C2)
    sameSite: "lax", // CSRF-hardened default; sent on same-site navigations
    secure: isProd, // HTTPS-only cookie in production
  },
};

/** Session bound to Next's cookie store — use inside Route Handlers. */
export async function getSession(): Promise<IronSession<SessionData>> {
  return getIronSession<SessionData>(await cookies(), sessionOptions);
}
