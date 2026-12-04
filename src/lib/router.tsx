"use client";

import { useEffect, useCallback, useSyncExternalStore, createContext, useContext } from "react";

export type RouteInfo = {
  path: string; // e.g. "/services/bazsazi/takab"
  segments: string[];
  query: URLSearchParams;
};

function parseHashFrom(raw: string): RouteInfo {
  let h = raw || "#/";
  h = h.slice(1);
  const [pathPart, queryPart] = h.split("?");
  const path = pathPart === "" ? "/" : pathPart;
  const segments = path.split("/").filter(Boolean).map(decodeURIComponent);
  return { path, segments, query: new URLSearchParams(queryPart || "") };
}

// Referentially-stable snapshot cache (required by useSyncExternalStore)
let lastRaw: string | null = null;
let lastSnapshot: RouteInfo | null = null;

function subscribeHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

function getHashSnapshot(): RouteInfo {
  const raw = window.location.hash;
  if (raw !== lastRaw || !lastSnapshot) {
    lastRaw = raw;
    lastSnapshot = parseHashFrom(raw);
  }
  return lastSnapshot;
}

// Referentially-stable server snapshot (required by useSyncExternalStore:
// getServerSnapshot must return the same object across calls to avoid
// an infinite re-render loop during hydration).
const EMPTY_SEGMENTS: string[] = [];

const SERVER_SNAPSHOT: RouteInfo = Object.freeze({
  path: "/",
  segments: EMPTY_SEGMENTS,
  query: new URLSearchParams(""),
});

function getServerSnapshot(): RouteInfo {
  return SERVER_SNAPSHOT;
}

export function navigate(to: string, opts?: { replace?: boolean }) {
  const target = to.startsWith("#") ? to : `#${to}`;
  if (opts?.replace) {
    window.history.replaceState(null, "", target);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  } else {
    window.location.hash = target;
  }
}

// ---------------------------------------------------------------- deep links
// SEO deep-link support: the sitemap and JSON-LD use canonical paths without
// a hash (/services/bazsazi/takab). The SPA proxy (src/proxy.ts) serves the
// app shell for such paths; the hash-router then adopts the path as the
// initial route. This MUST run after hydration — Next.js's own hydration
// replaceState strips any hash set earlier at module-init time.
let deepPathAdopted = false;

export function adoptDeepPath() {
  if (deepPathAdopted || typeof window === "undefined") return;
  deepPathAdopted = true;
  if (window.location.hash) return; // already a hash URL — nothing to adopt
  const p = window.location.pathname;
  if (!p || p === "/") return;
  window.history.replaceState(null, "", `/#${p}${window.location.search}`);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

export function useRoute(): RouteInfo {
  const route = useSyncExternalStore(subscribeHash, getHashSnapshot, getServerSnapshot);

  // Adopt a canonical deep-link path once, after hydration, so sitemap URLs
  // render their target page (see adoptDeepPath above).
  useEffect(() => {
    adoptDeepPath();
  }, []);

  const key = route.path + (route.query.toString() ? `?${route.query.toString()}` : "");
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [key]);
  return route;
}

export function Link({
  href,
  children,
  className,
  onClick,
  ariaLabel,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  ariaLabel?: string;
}) {
  const handle = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      onClick?.();
      navigate(href);
    },
    [href, onClick]
  );
  return (
    <a href={`#${href}`} onClick={handle} className={className} aria-label={ariaLabel}>
      {children}
    </a>
  );
}

export default Link;
