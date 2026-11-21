"use client";

import Image from "next/image";
import { SITE } from "@/lib/site";
import { useCart } from "./CartProvider";
import { BagIcon } from "./icons";

export default function Header() {
  const { count, openCart } = useCart();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <a href="#top" className="flex items-center gap-2 font-display sm:gap-3 text-2xl font-black tracking-[-0.05em]">
          <Image src="/logo-mark.png" alt="" width={56} height={56} unoptimized className="size-11 shrink-0 rounded-lg ring-1 ring-border sm:size-14 sm:rounded-xl" />
          {SITE.name}
        </a>

        <nav aria-label="Primary" className="flex items-center gap-1">
          <a href="#shop" className="label-mono flex min-h-11 items-center px-2 transition sm:px-3-colors duration-200 hover:text-accent">
            Shop
          </a>
          <a href="#story" className="label-mono flex min-h-11 items-center px-2 transition sm:px-3-colors duration-200 hover:text-accent">
            Story
          </a>
          <button
            type="button"
            onClick={openCart}
            aria-label={`Open bag, ${count} ${count === 1 ? "item" : "items"}`}
            aria-haspopup="dialog"
            className="relative ml-1 grid size-11 place-items-center border border-control transition-colors duration-200 hover:bg-foreground hover:text-background"
          >
            <BagIcon />
            {count > 0 && (
              <span
                aria-hidden="true"
                className="absolute -right-2 -top-2 grid min-w-5 place-items-center bg-accent px-1 font-mono text-xs font-medium leading-5 text-on-accent"
              >
                {count}
              </span>
            )}
          </button>
          {/* Announces changes ("2 items in your bag") without moving focus */}
          <span className="sr-only" role="status" aria-live="polite">
            {count === 0 ? "Your bag is empty" : `${count} ${count === 1 ? "item" : "items"} in your bag`}
          </span>
        </nav>
      </div>
    </header>
  );
}
