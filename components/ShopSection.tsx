import type { ReactNode } from "react";
import type { CatalogResult, Product } from "@/lib/types";
import ProductCard from "./ProductCard";

/**
 * The product grid block (title + item count + preview notice + cards).
 * Shared by the home page ("ALL DROPS") and the category pages, so both look identical.
 */
export default function ShopSection({
  catalog,
  products,
  title,
  heading,
  reveal = false,
  emptyHint = "Try selecting another category above or view all items.",
}: {
  catalog: CatalogResult;
  products: Product[];
  title?: string;
  /** Replaces the small title row (used by the big neon title on category pages). It must contain the h2 with id="shop-title". */
  heading?: ReactNode;
  /** Play the staggered card entrance (used on category pages). */
  reveal?: boolean;
  emptyHint?: string;
}) {
  return (
    <section id="shop" aria-labelledby="shop-title" className="w-full pt-6">
      {heading ? (
        <div className="mb-6">{heading}</div>
      ) : (
        <div className="mb-5 flex items-center justify-between border-b border-border pb-3">
          <h2 id="shop-title" className="display text-lg tracking-[0.2em] sm:text-xl">
            {title}
          </h2>
          <p className="label-mono text-muted-foreground">{String(products.length).padStart(2, "0")} ITEMS</p>
        </div>
      )}

      {catalog.source === "mock" && (
        <div role="note" className="mb-5 border border-dashed border-accent/60 bg-card p-4 text-sm text-muted-foreground">
          <span className="label-mono mr-2 text-accent">Preview mode:</span>
          {catalog.error
            ? `Couldn't load Printify products (${catalog.error}). Showing sample items.`
            : "Showing sample products. Add PRINTIFY_API_TOKEN to your environment variables to sync your live Printify shop."}
        </div>
      )}

      {products.length === 0 ? (
        <div className="border border-border bg-card p-10 text-center">
          <p className="display text-xl">
            {catalog.products.length === 0 ? "NOTHING LIVE YET" : "NO ITEMS IN THIS CATEGORY"}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {catalog.products.length === 0
              ? "Publish a product in Printify and it will appear here automatically within a minute."
              : emptyHint}
          </p>
        </div>
      ) : (
        <div className={`grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4${reveal ? " reveal-grid" : ""}`}>
          {products.map((product, i) => (
            <ProductCard key={product.id} product={product} index={i} />
          ))}
        </div>
      )}
    </section>
  );
}
