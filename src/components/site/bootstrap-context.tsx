"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { PublicCity, PublicCategory, ProCardData, PostCardData, ProjectData, CategoryCount } from "@/lib/types";

export type BootstrapData = {
  cities: PublicCity[];
  categories: PublicCategory[];
  categoryCounts: CategoryCount[]; // direct pro count per categoryId
  settings: Record<string, string>;
  featuredPros: ProCardData[];
  recentPosts: PostCardData[];
  recentProjects: ProjectData[];
  stats: { prosCount: number; leadsCount: number; citiesCount: number };
};

const empty: BootstrapData = {
  cities: [],
  categories: [],
  categoryCounts: [],
  settings: {},
  featuredPros: [],
  recentPosts: [],
  recentProjects: [],
  stats: { prosCount: 0, leadsCount: 0, citiesCount: 0 },
};

const Ctx = createContext<{ data: BootstrapData; loading: boolean }>({
  data: empty,
  loading: true,
});

export function BootstrapProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<BootstrapData>(empty);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    api
      .get<BootstrapData>("/api/bootstrap")
      .then((d) => alive && setData(d))
      .catch(() => {})
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  return <Ctx.Provider value={{ data, loading }}>{children}</Ctx.Provider>;
}

export function useBootstrap() {
  return useContext(Ctx);
}
