"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useTransition } from "react";
import { createCheckoutSession } from "@/app/actions/checkout";
import { formatPrice } from "@/lib/format";
import { useCart } from "./CartProvider";
import { CloseIcon, MinusIcon, PlusIcon } from "./icons";

export default function CartDrawer() {
  const { lines, count, subtotal, isOpen, closeCart, setQty, removeItem } = useCart();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [notice, setNotice] = useState("");
  const [fallbackUrl, setFallbackUrl] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleCheckout() {
    setNotice("");
    setFallbackUrl(null);

    // Stripe Checkout can't render inside an iframe (e.g. an embedded preview), so open it in a new tab there.
    // The tab is opened synchronously so popup blockers treat it as part of the click.
    const isFramed = window.self !== window.top;
    const popup = isFramed ? window.open("", "_blank") : null;

    startTransition(async () => {
      const result = await createCheckoutSession(
        lines.map(({ productId, variantId, qty }) => ({ productId, variantId, qty })),
      );

      if (!result.ok) {
        popup?.close();
        setNotice(result.error);
        return;
      }

      if (!isFramed) {
        window.location.assign(result.url);
      } else if (popup) {
        popup.location.href = result.url;
        setNotice("Checkout opened in a new tab.");
      } else {
        setNotice("Your browser blocked the checkout window.");
        setFallbackUrl(result.url);
      }
    });
  }

  // Accessibility: while open, (1) move focus into the drawer, (2) make the rest of the page
  // inert so Tab can't leave it, (3) close on Escape, (4) give focus back to what opened it.
  useEffect(() => {
    if (!isOpen) return;

    const site = document.getElementById("site");
    const opener = document.activeElement as HTMLElement | null;
    site?.setAttribute("inert", "");
    document.body.style.overflow = "hidden";
    const raf = requestAnimationFrame(() => closeButtonRef.current?.focus());

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeCart();
        return;
      }
      if (e.key !== "Tab") return;

      // Keep Tab / Shift+Tab cycling inside the drawer.
      const panel = panelRef.current;
      if (!panel) return;
      const focusable = panel.querySelectorAll<HTMLElement>(
        'button:not(:disabled), a[href], input:not(:disabled), [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (!panel.contains(active)) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKeyDown);
      site?.removeAttribute("inert");
      document.body.style.overflow = "";
      setNotice("");
      setFallbackUrl(null);
      opener?.focus?.();
    };
  }, [isOpen, closeCart]);

  return (
    <div className="fixed inset-0 z-[100]" style={{ pointerEvents: isOpen ? "auto" : "none" }}>
      {/* Overlay: blur/dim is used only to signal "background is dismissed" */}
      <div
        className="drawer-overlay absolute inset-0 bg-black/60"
        data-open={isOpen}
        onClick={closeCart}
        aria-hidden="true"
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="bag-title"
        data-open={isOpen}
        inert={!isOpen}
        className="drawer-panel absolute right-0 top-0 flex h-dvh w-full max-w-md flex-col bg-background text-foreground shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-baseline gap-3">
            <h2 id="bag-title" className="font-display text-3xl font-black tracking-[-0.03em]">
              Your bag
            </h2>
            <span className="label-mono text-muted-foreground">
              {count} {count === 1 ? "item" : "items"}
            </span>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={closeCart}
            aria-label="Close bag"
            className="grid size-11 place-items-center border border-control transition-colors duration-200 hover:bg-foreground hover:text-background"
          >
            <CloseIcon />
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-start justify-center gap-6 px-5">
            <p className="display text-5xl">Nothing here yet.</p>
            <p className="max-w-xs text-muted-foreground">
              Pick a size, add a piece, and it will show up here.
            </p>
            <button
              type="button"
              onClick={closeCart}
              className="min-h-12 border border-foreground px-6 font-mono text-sm uppercase tracking-[0.14em] transition-colors duration-200 hover:bg-foreground hover:text-background"
            >
              Keep shopping
            </button>
          </div>
        ) : (
          <>
            <ul className="flex-1 overflow-y-auto overscroll-contain px-5">
              {lines.map((line) => (
                <li key={line.key} className="flex gap-4 border-b border-border py-5">
                  <div className="relative h-28 w-24 shrink-0 bg-stage">
                    {line.image && (
                      <Image
                        src={line.image}
                        alt={`${line.title}${line.colorName ? `, ${line.colorName}` : ""}`}
                        fill
                        sizes="96px"
                        className="object-contain p-1 mix-blend-multiply"
                      />
                    )}
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-display text-lg font-black leading-tight tracking-[-0.02em]">
                        {line.title}
                      </h3>
                      <p className="font-mono text-sm tabular-nums">{formatPrice(line.price * line.qty)}</p>
                    </div>
                    <p className="label-mono mt-1 text-muted-foreground">
                      {[line.colorName, line.size].filter(Boolean).join(" / ")}
                    </p>

                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="flex items-center border border-control">
                        <button
                          type="button"
                          onClick={() => setQty(line.key, line.qty - 1)}
                          disabled={line.qty <= 1}
                          aria-label={`Decrease quantity of ${line.title}`}
                          className="grid size-11 place-items-center transition-colors duration-200 hover:bg-foreground hover:text-background disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-foreground"
                        >
                          <MinusIcon width={16} height={16} />
                        </button>
                        <output
                          aria-label={`Quantity of ${line.title}`}
                          className="min-w-8 text-center font-mono text-sm tabular-nums"
                        >
                          {line.qty}
                        </output>
                        <button
                          type="button"
                          onClick={() => setQty(line.key, line.qty + 1)}
                          disabled={line.qty >= 10}
                          aria-label={`Increase quantity of ${line.title}`}
                          className="grid size-11 place-items-center transition-colors duration-200 hover:bg-foreground hover:text-background disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-foreground"
                        >
                          <PlusIcon width={16} height={16} />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(line.key)}
                        aria-label={`Remove ${line.title} from bag`}
                        className="min-h-11 px-2 font-mono text-xs uppercase tracking-[0.14em] underline underline-offset-4 decoration-1 transition-colors duration-200 hover:text-accent"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t border-border px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5">
              <div className="flex items-baseline justify-between">
                <span className="label-mono">Subtotal</span>
                <span className="font-mono text-xl tabular-nums">{formatPrice(subtotal)}</span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">Shipping and taxes are calculated at checkout.</p>
              <button
                type="button"
                onClick={handleCheckout}
                disabled={isPending}
                aria-busy={isPending}
                className="mt-4 min-h-12 w-full bg-primary px-6 font-mono text-sm uppercase tracking-[0.14em] text-on-primary transition-colors duration-200 hover:bg-accent hover:text-on-accent disabled:opacity-60"
              >
                {isPending ? "Redirecting…" : "Checkout"}
              </button>
              <p role="status" className="mt-3 text-sm text-muted-foreground">
                {notice}{" "}
                {fallbackUrl && (
                  <a
                    href={fallbackUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-4 hover:text-accent"
                  >
                    Open checkout
                  </a>
                )}
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
