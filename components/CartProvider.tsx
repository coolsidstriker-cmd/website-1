"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { SITE } from "@/lib/site";

export type CartLine = {
  /** `${productId}:${variantId}` — Printify variant ids repeat across products, so both are needed. */
  key: string;
  productId: string;
  variantId: number;
  title: string;
  colorName?: string;
  size?: string;
  /** cents */
  price: number;
  image?: string;
  qty: number;
};

export type NewCartItem = Omit<CartLine, "key" | "qty">;

type CartContextValue = {
  lines: CartLine[];
  count: number;
  /** cents */
  subtotal: number;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: NewCartItem) => void;
  setQty: (key: string, qty: number) => void;
  removeItem: (key: string) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = `${SITE.name.toLowerCase()}-cart-v1`;
const MAX_QTY = 10;

function isLine(x: unknown): x is CartLine {
  if (!x || typeof x !== "object") return false;
  const l = x as Record<string, unknown>;
  return (
    typeof l.key === "string" &&
    typeof l.productId === "string" &&
    typeof l.variantId === "number" &&
    typeof l.title === "string" &&
    typeof l.price === "number" &&
    typeof l.qty === "number"
  );
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Load the saved bag after mount (avoids a server/client hydration mismatch).
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) setLines(parsed.filter(isLine));
      }
    } catch {
      /* storage unavailable or corrupt — start with an empty bag */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      /* ignore (private mode / quota) */
    }
  }, [lines, hydrated]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const addItem = useCallback((item: NewCartItem) => {
    const key = `${item.productId}:${item.variantId}`;
    setLines((prev) => {
      const existing = prev.find((l) => l.key === key);
      if (existing) {
        return prev.map((l) => (l.key === key ? { ...l, qty: Math.min(MAX_QTY, l.qty + 1) } : l));
      }
      return [...prev, { ...item, key, qty: 1 }];
    });
    setIsOpen(true);
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setLines((prev) =>
      prev.map((l) => (l.key === key ? { ...l, qty: Math.max(1, Math.min(MAX_QTY, qty)) } : l)),
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    setLines((prev) => prev.filter((l) => l.key !== key));
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      count: lines.reduce((n, l) => n + l.qty, 0),
      subtotal: lines.reduce((sum, l) => sum + l.price * l.qty, 0),
      isOpen,
      openCart,
      closeCart,
      addItem,
      setQty,
      removeItem,
    }),
    [lines, isOpen, openCart, closeCart, addItem, setQty, removeItem],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
