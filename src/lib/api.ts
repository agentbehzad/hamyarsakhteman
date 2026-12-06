"use client";

/**
 * Central fetch helper.
 *
 * C2 fix: the session token lives ONLY in an HttpOnly cookie (hs_session).
 * There is no Authorization header and no localStorage token anymore —
 * `credentials: "include"` is explicit (same-origin fetch would send cookies
 * by default, but being explicit documents the contract and keeps the helper
 * correct if it is ever pointed at another origin).
 */
async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  const res = await fetch(path, {
    ...options,
    credentials: "include",
    headers: { ...headers, ...(options?.headers as Record<string, string>) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = (data as { error?: string })?.error || "خطا در ارتباط با سرور";
    throw new Error(message);
  }
  return data as T;
}

export const api = {
  get: <T,>(path: string) => request<T>(path),
  post: <T,>(path: string, body: unknown) =>
    request<T>(path, { method: "POST", body: JSON.stringify(body) }),
};
