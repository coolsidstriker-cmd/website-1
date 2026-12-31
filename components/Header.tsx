"use client";

import Image from "next/image";
import Link from "next/link";
import { SITE } from "@/lib/site";
import { useCart } from "./CartProvider";
import { BagIcon } from "./icons";

export default function Header() {
  const { count, openCart } = useCart();

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/#top" className="display flex items-center gap-3 text-xl tracking-[0.22em] text-foreground sm:text-2xl">
          <Image
            src="/logo-mark.png"
            alt=""
            width={44}
            height={44}
            unoptimized
            className="size-10 object-contain sm:size-11"
          />
          {SITE.name}
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-2 sm:gap-4">
          <Link href="/#categories" className="label-mono px-2 py-2 text-muted-foreground hover:text-accent">
            Collections
          </Link>
          <Link href="/#shop" className="label-mono px-2 py-2 text-muted-foreground hover:text-accent">
            Shop
          </Link>
          <button
            type="button"
            onClick={openCart}
            aria-label={`Open bag, ${count} ${count === 1 ? "item" : "items"}`}
            aria-haspopup="dialog"
            className="cyber-ring relative ml-1 grid size-11 place-items-center rounded-full text-foreground hover:text-accent"
          >
            <BagIcon />
            {count > 0 && (
              <span
                aria-hidden="true"
                className="absolute -right-1.5 -top-1.5 grid min-w-5 place-items-center rounded-full bg-accent px-1 font-mono text-xs font-bold leading-5 text-on-accent"
              >
                {count}
              </span>
            )}
          </button>
        </nav>
      </div>
    </header>
  );
}
