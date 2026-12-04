"use client";

/* ---------------------------------------------------------------------------
 * Cart store for «بازار مصالح» (materials marketplace).
 * Pattern adapted from vercel/commerce (MIT) cart-provider: optimistic add,
 * quantity editing, remove + clear — implemented as a zustand persisted store
 * (no payment; the cart converts into a per-seller purchase inquiry, which is
 * the platform's per-lead commission model).
 * ------------------------------------------------------------------------- */

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
  productId: string;
  slug: string;
  title: string;
  price: number; // per unit, toman
  unit: string;
  image: string | null;
  minOrder: number;
  stock: number;
  sellerId: string;
  sellerTitle: string;
  cityName: string;
  qty: number;
};

type CartState = {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "qty">, qty?: number) => void;
  setQty: (productId: string, qty: number) => void;
  removeItem: (productId: string) => void;
  clearSeller: (sellerId: string) => void;
  clear: () => void;
};

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (item, qty = Math.max(item.minOrder, 1)) =>
        set((state) => {
          const existing = state.items.find((i) => i.productId === item.productId);
          if (existing) {
            const next = Math.min(existing.qty + qty, item.stock);
            return {
              items: state.items.map((i) =>
                i.productId === item.productId ? { ...i, qty: next } : i,
              ),
            };
          }
          return { items: [...state.items, { ...item, qty }] };
        }),
      setQty: (productId, qty) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.productId === productId
              ? { ...i, qty: Math.min(Math.max(qty, i.minOrder), i.stock) }
              : i,
          ),
        })),
      removeItem: (productId) =>
        set((state) => ({ items: state.items.filter((i) => i.productId !== productId) })),
      clearSeller: (sellerId) =>
        set((state) => ({ items: state.items.filter((i) => i.sellerId !== sellerId) })),
      clear: () => set({ items: [] }),
    }),
    { name: "hs-materials-cart" },
  ),
);

// ------------------------------------------------------------------ selectors
export function cartCount(items: CartItem[]): number {
  return items.reduce((a, i) => a + i.qty, 0);
}

export function cartTotal(items: CartItem[]): number {
  return items.reduce((a, i) => a + i.qty * i.price, 0);
}

export function groupBySeller(items: CartItem[]): Map<string, CartItem[]> {
  const map = new Map<string, CartItem[]>();
  for (const i of items) {
    const arr = map.get(i.sellerId) ?? [];
    arr.push(i);
    map.set(i.sellerId, arr);
  }
  return map;
}
