import Image from "next/image";
import type { CSSProperties } from "react";
import Header from "@/components/Header";
import ProductCard from "@/components/ProductCard";
import { ArrowRightIcon } from "@/components/icons";
import { formatPrice } from "@/lib/format";
import { getCatalog } from "@/lib/printify";
import { SITE } from "@/lib/site";
import type { CatalogResult, Product } from "@/lib/types";

// Re-fetch Printify at most once a minute, so newly published products appear automatically.
export const revalidate = 60;

function featuredImage(product?: Product): string | undefined {
  if (!product) return undefined;
  return Object.values(product.images).find((list) => list.length > 0)?.[0];
}

function startingPrice(product: Product): number {
  return Math.min(...product.variants.map((v) => v.price));
}

function PreviewNotice({ catalog }: { catalog: CatalogResult }) {
  if (catalog.source !== "mock") return null;
  return (
    <div role="note" className="mb-10 border border-dashed border-accent bg-muted p-4 sm:p-5">
      <p className="label-mono text-accent">Preview mode</p>
      {catalog.error ? (
        <p className="mt-2 max-w-3xl text-sm">
          Couldn&apos;t load your Printify products: {catalog.error} Showing sample products instead.
        </p>
      ) : (
        <p className="mt-2 max-w-3xl text-sm">
          These are sample products. Add your <code className="font-mono">PRINTIFY_API_TOKEN</code> to{" "}
          <code className="font-mono">.env.local</code> and restart the dev server to load your real Printify
          catalogue.
        </p>
      )}
    </div>
  );
}

function EmptyState({ catalog }: { catalog: CatalogResult }) {
  const failed = catalog.source === "error";
  return (
    <div className="border border-border p-8 sm:p-12">
      <p className="display text-4xl sm:text-6xl">{failed ? "Back shortly." : "Nothing live yet."}</p>
      <p className="mt-4 max-w-xl text-muted-foreground">
        {failed
          ? "The shop is taking a moment to load. Please check back soon."
          : "Publish a product in Printify and it will appear here automatically within a minute."}
      </p>
    </div>
  );
}

export default async function Home() {
  const catalog = await getCatalog();
  const { products } = catalog;
  const hero = products.find((p) => featuredImage(p));
  const heroImage = featuredImage(hero);

  return (
    <>
      <a
        href="#shop"
        className="absolute left-4 top-4 z-50 -translate-y-24 bg-foreground px-4 py-3 font-mono text-sm uppercase tracking-[0.14em] text-background focus:translate-y-0"
      >
        Skip to products
      </a>

      <div className="bg-inverse text-on-inverse">
        <p className="label-mono mx-auto max-w-7xl px-4 py-2.5 text-center sm:px-6 lg:px-8">
          Printed on demand · Made to order
        </p>
      </div>

      <Header />

      <main id="top" className="hero-glow">
        {/* ------------------------------ Hero ------------------------------ */}
        <section className="mx-auto grid max-w-7xl gap-12 px-4 pb-16 pt-12 sm:px-6 sm:pt-16 lg:grid-cols-12 lg:items-end lg:gap-8 lg:px-8 lg:pb-24 lg:pt-20">
          <div className="lg:col-span-7">
            <p className="label-mono text-muted-foreground">Collection 01</p>
            <h1 className="display mt-6 text-[clamp(3.5rem,13vw,10.5rem)]">
              Wear the <em className="brand-text font-black italic">noise.</em>
            </h1>
            <p className="mt-8 max-w-md text-lg text-muted-foreground">{SITE.description}</p>
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
              <a
                href="#shop"
                className="inline-flex min-h-12 items-center gap-3 bg-primary px-7 font-mono text-sm uppercase tracking-[0.14em] text-on-primary transition-colors duration-200 hover:bg-accent hover:text-on-accent"
              >
                Shop the drop
                <ArrowRightIcon />
              </a>
              <a
                href="#story"
                className="label-mono inline-flex min-h-11 items-center underline decoration-1 underline-offset-8 transition-colors duration-200 hover:text-accent"
              >
                Our story
              </a>
            </div>
          </div>

          {heroImage && hero && (
            <a
              href="#shop"
              className="group relative block lg:col-span-5"
              aria-label={`${hero.title}, from ${formatPrice(startingPrice(hero))} — jump to the shop`}
            >
              <div className="relative aspect-[4/5] overflow-hidden bg-stage shadow-[0_0_90px_-25px_rgba(129,140,248,0.65)]">
                <Image
                  src={heroImage}
                  alt=""
                  fill
                  preload
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  className="object-contain p-8 mix-blend-multiply transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              </div>
              <div className="mt-3 flex items-baseline justify-between gap-4 border-b border-foreground pb-3">
                <span className="label-mono">01 — {hero.title}</span>
                <span className="font-mono text-sm tabular-nums">{formatPrice(startingPrice(hero))}</span>
              </div>
            </a>
          )}
        </section>

        {/* Static facts strip (no auto-moving content) */}
        <div className="border-y border-foreground">
          <ul className="label-mono mx-auto grid max-w-7xl grid-cols-1 divide-y divide-border px-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-6 lg:px-8">
            <li className="py-4 sm:px-6 sm:first:pl-0">Printed on demand</li>
            <li className="py-4 sm:px-6">Made to order</li>
            <li className="py-4 sm:px-6 sm:last:pr-0">New drops, small runs</li>
          </ul>
        </div>

        {/* ------------------------------ Shop ------------------------------ */}
        <section id="shop" aria-labelledby="shop-title" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4 lg:mb-14">
            <h2 id="shop-title" className="display text-[clamp(3rem,9vw,7.5rem)]">
              The drop
            </h2>
            <p className="label-mono pb-2 text-muted-foreground">
              {String(products.length).padStart(2, "0")} {products.length === 1 ? "piece" : "pieces"}
            </p>
          </div>

          <PreviewNotice catalog={catalog} />

          {products.length === 0 ? (
            <EmptyState catalog={catalog} />
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {products.map((product, i) => (
                <ProductCard key={product.id} product={product} index={i} />
              ))}
            </div>
          )}
        </section>

        {/* ------------------------------ Story ------------------------------ */}
        <section id="story" data-surface="inverse" className="story-glow bg-inverse text-on-inverse">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-32">
            <p className="label-mono opacity-70">Our story</p>
            <h2 className="display mt-6 max-w-5xl text-[clamp(2.5rem,8vw,7rem)]">
              Nothing sits on a shelf. Everything is <em className="brand-text font-black italic">made for you.</em>
            </h2>
            <p className="mt-10 max-w-xl text-lg opacity-80">
              Every piece is printed the moment you order it, so there&apos;s no warehouse of unsold stock and no
              restock lottery. Drops stay small because that&apos;s the point.
            </p>
          </div>
        </section>
      </main>

      <footer className="overflow-hidden border-t border-border">
        <div className="mx-auto max-w-7xl px-4 pb-6 pt-12 sm:px-6 lg:px-8">
          <Image
            src="/logo-mark.png"
            alt={`${SITE.name} logo`}
            width={72}
            height={72}
            unoptimized
            className="mb-6 size-[72px] rounded-xl ring-1 ring-border"
          />
          <p
            aria-hidden="true"
            className="display brand-text select-none text-[clamp(3.5rem,19vw,15rem)] leading-[0.8] tracking-[-0.06em]"
          >
            {SITE.name}
          </p>
          <div className="label-mono mt-8 flex flex-wrap items-center justify-between gap-4 text-muted-foreground">
            <p>© {new Date().getFullYear()} {SITE.name}</p>
            <p>Printed &amp; fulfilled on demand</p>
          </div>
        </div>
      </footer>
    </>
  );
}
