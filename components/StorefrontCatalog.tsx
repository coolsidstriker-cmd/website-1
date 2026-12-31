"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import type { CatalogResult } from "@/lib/types";
import { CATEGORIES, type Category } from "@/lib/categories";
import { prefersReducedMotion, usePageTransition } from "./PageTransition";
import ShopSection from "./ShopSection";

/* ------------------------------ Burst effect ------------------------------ */

// Timeline (ms from the click). The glitch wipe itself lives in PageTransition.tsx.
const WIPE_START = 450; // particle burst plays first, then the screen wipes and the page changes
const BURST_END = 900; // particles are finished, remove the burst

// Deterministic pseudo-random so the burst looks the same on every render.
function seeded(i: number, n: number): number {
  const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

const PALETTE = ["#22d3ee", "#c084fc", "#818cf8"];

const PARTICLES = Array.from({ length: 30 }, (_, i) => ({
  angle: Math.round((i / 30) * 360 + seeded(i, 1) * 10),
  distance: 110 + Math.round(seeded(i, 2) * 170),
  size: 3 + Math.round(seeded(i, 3) * 4),
  color: PALETTE[i % PALETTE.length],
  delay: Math.round(seeded(i, 4) * 140),
}));

/** Cyan / magenta particle burst that fires off the clicked circle. */
function Burst() {
  return (
    <span aria-hidden="true" className="burst">
      <span className="burst-flash" />
      <span className="burst-rays" />
      <span className="burst-rays burst-rays-alt" />
      {PARTICLES.map((p, i) => (
        <span
          key={i}
          className="burst-p"
          style={
            {
              "--a": `${p.angle}deg`,
              "--d": `${p.distance}px`,
              "--s": `${p.size}px`,
              "--c": p.color,
              animationDelay: `${p.delay}ms`,
            } as CSSProperties
          }
        />
      ))}
    </span>
  );
}

/* -------------------------------- Component -------------------------------- */

export default function StorefrontCatalog({ catalog }: { catalog: CatalogResult }) {
  const { go } = usePageTransition();
  const [burstKey, setBurstKey] = useState<string | null>(null);
  const busy = useRef(false);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((id) => window.clearTimeout(id));
  }, []);

  function later(fn: () => void, ms: number) {
    timers.current.push(window.setTimeout(fn, ms));
  }

  function onCircleClick(e: MouseEvent<HTMLAnchorElement>, cat: Category) {
    // Ctrl/Cmd/Shift/middle-click keep their normal browser behaviour (open in a new tab, etc.).
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    if (busy.current) return;

    const href = `/collections/${cat.key}`;

    // Reduce motion: skip the burst and wipe, just open the page.
    if (prefersReducedMotion()) {
      go(href);
      return;
    }

    busy.current = true;
    setBurstKey(cat.key);
    later(() => go(href), WIPE_START);
    later(() => setBurstKey(null), BURST_END);
    later(() => {
      busy.current = false;
    }, 6500);
  }

  return (
    <div
      id="categories"
      className="flex min-h-[calc(100svh-5rem)] w-full flex-col justify-between overflow-x-clip px-6 py-10 sm:px-12 lg:px-20"
    >
      {/* Top Half: 3 Category Circles (each opens its own page) */}
      <section aria-label="Product categories" className="my-auto w-full py-4">
        <div className="grid grid-cols-1 justify-items-center gap-8 sm:grid-cols-3 sm:gap-12">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.key}
              href={`/collections/${cat.key}`}
              onClick={(e) => onCircleClick(e, cat)}
              className="group flex flex-col items-center text-center focus-visible:outline-none"
            >
              <div className="relative">
                <div className="relative size-48 overflow-hidden rounded-full bg-[#050508] opacity-90 transition-all duration-300 group-hover:opacity-100 group-hover:shadow-[0_0_35px_rgba(34,211,238,0.45)] sm:size-52 lg:size-60">
                  <Image
                    src={cat.image}
                    alt={cat.label}
                    fill
                    unoptimized
                    sizes="240px"
                    className="scale-[1.45] object-cover object-center"
                  />
                </div>
                {burstKey === cat.key && <Burst />}
              </div>
              <span className="display mt-4 text-sm tracking-[0.18em] text-foreground group-hover:text-accent sm:text-base">
                {cat.label}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Bottom Half: ALL DROPS + Live Printify Grid */}
      <ShopSection catalog={catalog} products={catalog.products} title="ALL DROPS" />
    </div>
  );
}
