"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { api } from "./api";

export type SessionProfile = {
  id: string;
  email: string;
  role: "user" | "pro" | "admin";
  fullName: string | null;
  phone: string | null;
  proSlug: string | null;
  proVerified: boolean;
};

type AuthCtx = {
  profile: SessionProfile | null;
  loading: boolean;
  refresh: () => Promise<void>;
  /**
   * Signature kept for backward compatibility with existing call sites
   * (`login(res.token)` in views). Since the C2 fix the verify/register
   * responses set the session cookie server-side and the token is no longer
   * returned in the body, so the argument is accepted but no longer used.
   */
  login: (token?: string) => Promise<SessionProfile>;
  logout: () => void;
};

const Ctx = createContext<AuthCtx>({
  profile: null,
  loading: true,
  refresh: async () => {},
  login: async () => {
    throw new Error("not implemented");
  },
  logout: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<SessionProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    // C2 fix: the session lives in an HttpOnly cookie, so the client cannot
    // know locally whether it is signed in — always ask the server (the GET
    // returns { profile: null } for anonymous visitors).
    try {
      const data = await api.get<{ profile: SessionProfile | null }>("/api/auth");
      setProfile(data.profile);
    } catch {
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (_legacyToken?: string) => {
    // `_legacyToken` is accepted for call-site compatibility only; the session
    // now rides the HttpOnly cookie set by the verify/register handlers.
    void _legacyToken;
    const data = await api.get<{ profile: SessionProfile | null }>("/api/auth");
    if (!data.profile) throw new Error("ورود ناموفق بود");
    setProfile(data.profile);
    return data.profile;
  }, []);

  const logout = useCallback(() => {
    setProfile(null);
    // Server clears the HttpOnly cookie + deletes the backing DB session row.
    api.post("/api/auth", { action: "logout" }).catch(() => {});
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <Ctx.Provider value={{ profile, loading, refresh, login, logout }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  return useContext(Ctx);
}
