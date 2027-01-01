"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import type { CatalogResult } from "@/lib/types";
import { CATEGORIES, type Category } from "@/lib/categories";
import { prefersReducedMotion, usePageTransition } from "./PageTransition";
import ShopSection from "./ShopSection";

/* ------------------------------ Ink burst effect ------------------------------ */

// Timeline (ms from the click). The page whip + dark gap live in PageTransition.tsx.
const GO_AT = 450; // the burst plays first, then the page whips away to the right
const BURST_END = 1000; // burst is finished, remove it

// Deterministic pseudo-random so the burst looks the same on every render.
function seeded(i: number, n: number): number {
  const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

const r1 = (n: number) => Math.round(n * 10) / 10;

const CYAN = "#22d3ee";
const MAGENTA = "#c084fc";
const VIOLET = "#818cf8";

// Curling "ink" tendrils. Drawn in a 200x200 box; the circle itself has a radius of about 24 in it.
const TENDRILS = Array.from({ length: 30 }, (_, i) => {
  const a = (i / 30) * Math.PI * 2 + (seeded(i, 11) - 0.5) * 0.2;
  const dir = [Math.cos(a), Math.sin(a)];
  const perp = [-dir[1], dir[0]];
  const start = 27;
  const end = 44 + seeded(i, 12) * 34;
  const side = (i % 2 === 0 ? 1 : -1) * (6 + seeded(i, 13) * 12);
  const at = (d: number, off: number) => [100 + dir[0] * d + perp[0] * off, 100 + dir[1] * d + perp[1] * off];
  const p0 = at(start, 0);
  const c1 = at(start + (end - start) * 0.35, side * 0.6);
  const c2 = at(start + (end - start) * 0.8, -side * 0.9);
  const p1 = at(end, side * 0.3);
  return {
    d: `M${r1(p0[0])} ${r1(p0[1])} C${r1(c1[0])} ${r1(c1[1])} ${r1(c2[0])} ${r1(c2[1])} ${r1(p1[0])} ${r1(p1[1])}`,
    width: r1(0.8 + seeded(i, 14) * 1.2),
    color: i % 2 === 0 ? CYAN : MAGENTA,
    delay: Math.round(seeded(i, 15) * 90),
  };
});

// Small droplets thrown outward.
const DROPLETS = Array.from({ length: 150 }, (_, i) => ({
  angle: Math.round(seeded(i, 21) * 360),
  from: 13 + Math.round(seeded(i, 22) * 4),
  to: 19 + Math.round(seeded(i, 23) * 29), // percent of the burst width
  size: 2 + Math.round(seeded(i, 24) * 5),
  color: [CYAN, MAGENTA, VIOLET, CYAN][i % 4],
  delay: 40 + Math.round(seeded(i, 25) * 200),
}));

/** Big cyan / magenta ink splash that fires off the clicked circle. */
function InkBurst() {
  return (
    <span aria-hidden="true" className="ink-burst">
      <span className="ink-flash" />
      <span className="ink-rays" />
      <span className="ink-rays ink-rays-alt" />

      <svg className="ink-tendrils" viewBox="0 0 200 200" focusable="false">
        {TENDRILS.map((t, i) => (
          <path
            key={i}
            d={t.d}
            pathLength={100}
            className="ink-t"
            style={{ stroke: t.color, color: t.color, strokeWidth: t.width, animationDelay: `${t.delay}ms` }}
          />
        ))}
      </svg>

      {DROPLETS.map((p, i) => (
        <span
          key={i}
          className="ink-p"
          style={
            {
              "--a": `${p.angle}deg`,
              "--r0": p.from,
              "--r": p.to,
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

    // Reduce motion: skip the burst and the whip, just open the page.
    if (prefersReducedMotion()) {
      go(href);
      return;
    }

    busy.current = true;
    setBurstKey(cat.key);
    later(() => go(href), GO_AT);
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
                {burstKey === cat.key && <InkBurst />}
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
