"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import type { CatalogResult, Product } from "@/lib/types";
import ProductCard from "./ProductCard";

type CategoryKey = "all" | "tshirts" | "hoodies" | "household";

const CATEGORIES: {
  key: Exclude<CategoryKey, "all">;
  label: string;
  image: string;
  keywords: string[];
}[] = [
  {
    key: "tshirts",
    label: "TSHIRTS",
    image: "/Website_badge_featuring_t-shirt_53021aab.jpg",
    keywords: ["tee", "t-shirt", "tshirt", "shirt", "top"],
  },
  {
    key: "hoodies",
    label: "HOODIES",
    image: "/Circular_hoodie_website_badge_67b1e741.jpg",
    keywords: ["hoodie", "sweatshirt", "crewneck", "pullover", "fleece", "jacket"],
  },
  {
    key: "household",
    label: "HOUSEHOLD ITEMS",
    image: "/Circular_badge_with_HOME_text_b45c304c.jpg",
    keywords: ["mug", "cup", "bottle", "pillow", "blanket", "poster", "canvas", "mat", "candle", "towel", "home"],
  },
];

function matchesCategory(product: Product, category: CategoryKey): boolean {
  if (category === "all") return true;
  const cat = CATEGORIES.find((c) => c.key === category);
  if (!cat) return true;
  const haystack = `${product.title} ${product.description ?? ""}`.toLowerCase();
  return cat.keywords.some((kw) => haystack.includes(kw));
}

export default function StorefrontCatalog({ catalog }: { catalog: CatalogResult }) {
  const [selected, setSelected] = useState<CategoryKey>("all");

  const filteredProducts = useMemo(
    () => catalog.products.filter((p) => matchesCategory(p, selected)),
    [catalog.products, selected],
  );

  const toggleCategory = (key: Exclude<CategoryKey, "all">) => {
    setSelected((prev) => (prev === key ? "all" : key));
  };

  return (
    <div id="categories" className="flex min-h-[calc(100svh-5rem)] w-full flex-col justify-between px-6 py-10 sm:px-12 lg:px-20">
      {/* Top Half: 3 Category Circles */}
      <section aria-label="Product categories" className="my-auto w-full py-4">
        <div className="grid grid-cols-1 justify-items-center gap-8 sm:grid-cols-3 sm:gap-12">
          {CATEGORIES.map((cat) => {
            const active = selected === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => toggleCategory(cat.key)}
                aria-pressed={active}
                className="group flex flex-col items-center text-center focus-visible:outline-none"
              >
                <div
                  className={`relative size-48 overflow-hidden rounded-full bg-[#050508] transition-all duration-300 sm:size-52 lg:size-60 ${
                    active
                      ? "shadow-[0_0_45px_rgba(34,211,238,0.6),0_0_75px_rgba(192,132,252,0.45)]"
                      : "opacity-90 group-hover:opacity-100 group-hover:shadow-[0_0_35px_rgba(34,211,238,0.45)]"
                  }`}
                >
                  <Image
                    src={cat.image}
                    alt={cat.label}
                    fill
                    unoptimized
                    sizes="240px"
                    className="scale-[1.45] object-cover object-center"
                  />
                </div>
                <span
                  className={`display mt-4 text-sm tracking-[0.18em] sm:text-base ${
                    active ? "text-accent" : "text-foreground group-hover:text-accent"
                  }`}
                >
                  {cat.label}
                </span>
              </button>
            );
          })}
        </div>

        {selected !== "all" && (
          <div className="mt-5 flex justify-center">
            <button
              type="button"
              onClick={() => setSelected("all")}
              className="label-mono border border-border bg-card px-4 py-1.5 text-muted-foreground hover:border-accent hover:text-foreground"
            >
              Show all items ({catalog.products.length})
            </button>
          </div>
        )}
      </section>

      {/* Bottom Half: ALL DROPS + Live Printify Grid */}
      <section id="shop" aria-labelledby="shop-title" className="w-full pt-6">
        <div className="mb-5 flex items-center justify-between border-b border-border pb-3">
          <h2 id="shop-title" className="display text-lg tracking-[0.2em] sm:text-xl">
            {selected === "all" ? "ALL DROPS" : CATEGORIES.find((c) => c.key === selected)?.label}
          </h2>
          <p className="label-mono text-muted-foreground">
            {String(filteredProducts.length).padStart(2, "0")} ITEMS
          </p>
        </div>

        {catalog.source === "mock" && (
          <div role="note" className="mb-5 border border-dashed border-accent/60 bg-card p-4 text-sm text-muted-foreground">
            <span className="label-mono mr-2 text-accent">Preview mode:</span>
            {catalog.error
              ? `Couldn't load Printify products (${catalog.error}). Showing sample items.`
              : "Showing sample products. Add PRINTIFY_API_TOKEN to your environment variables to sync your live Printify shop."}
          </div>
        )}

        {filteredProducts.length === 0 ? (
          <div className="border border-border bg-card p-10 text-center">
            <p className="display text-xl">
              {catalog.products.length === 0 ? "NOTHING LIVE YET" : "NO ITEMS IN THIS CATEGORY"}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              {catalog.products.length === 0
                ? "Publish a product in Printify and it will appear here automatically within a minute."
                : "Try selecting another category above or view all items."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filteredProducts.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
