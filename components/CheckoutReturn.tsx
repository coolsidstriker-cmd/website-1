"use client";

import { useEffect, useState } from "react";
import { useCart } from "./CartProvider";

type Outcome = "success" | "cancelled" | null;

/** Handles the redirect back from Stripe Checkout: empties the bag after a paid order and says so. */
export default function CheckoutReturn() {
  const { clearCart } = useCart();
  const [outcome, setOutcome] = useState<Outcome>(null);

  useEffect(() => {
    const url = new URL(window.location.href);
    const value = url.searchParams.get("checkout");
    if (value !== "success" && value !== "cancelled") return;

    setOutcome(value);
    if (value === "success") clearCart();
    url.searchParams.delete("checkout");
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
  }, [clearCart]);

  if (!outcome) return null;

  return (
    <div
      role="status"
      className="fixed inset-x-0 top-0 z-[90] flex items-center justify-between gap-4 border-b border-accent bg-muted px-5 py-3"
    >
      <p className="text-sm">
        {outcome === "success"
          ? "Thank you — your order is confirmed. A receipt is on its way to your inbox."
          : "Checkout cancelled. Your bag is still saved."}
      </p>
      <button
        type="button"
        onClick={() => setOutcome(null)}
        className="min-h-11 px-2 font-mono text-xs uppercase tracking-[0.14em] underline underline-offset-4 decoration-1 transition-colors duration-200 hover:text-accent"
      >
        Dismiss
      </button>
    </div>
  );
}
