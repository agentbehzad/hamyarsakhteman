import { NextResponse, type NextRequest } from "next/server";

/**
 * SPA fallback for SEO deep links.
 *
 * The sitemap and JSON-LD reference canonical paths without a hash
 * (e.g. /services/bazsazi/takab, /pros/{slug}). This proxy rewrites such
 * requests to the app shell ("/") — the client hash-router
 * (src/lib/router.tsx) then adopts the original path as the initial hash
 * route on load, so crawlers (Google via sitemap) and visitors always land
 * on the correct page while the URL stays canonical.
 *
 * Excluded from the fallback (matcher): /api routes, Next internals (_next),
 * and anything containing a dot (sitemap.xml, robots.txt, favicon.ico,
 * /images, /fonts, static assets).
 */
export default function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === "/") return NextResponse.next();
  return NextResponse.rewrite(new URL("/", req.url));
}

export const config = {
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
