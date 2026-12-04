"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { api, getToken, setToken } from "./api";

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
  login: (token: string) => Promise<SessionProfile>;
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
    if (!getToken()) {
      setProfile(null);
      setLoading(false);
      return;
    }
    try {
      const data = await api.get<{ profile: SessionProfile | null }>("/api/auth");
      setProfile(data.profile);
    } catch {
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (token: string) => {
    setToken(token);
    const data = await api.get<{ profile: SessionProfile | null }>("/api/auth");
    if (!data.profile) throw new Error("ورود ناموفق بود");
    setProfile(data.profile);
    return data.profile;
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setProfile(null);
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
