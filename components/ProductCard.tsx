"use client";

import Image from "next/image";
import { useId, useRef, useState, type CSSProperties } from "react";
import { formatPrice } from "@/lib/format";
import { ALL_IMAGES_KEY, type Product, type ProductColor } from "@/lib/types";
import { useCart } from "./CartProvider";
import { BagIcon, SwapIcon } from "./icons";

function swatchBackground(color: ProductColor): string {
  const [a, b] = color.hex;
  return b ? `linear-gradient(135deg, ${a} 50%, ${b} 50%)` : a;
}

export default function ProductCard({ product, index }: { product: Product; index: number }) {
  const uid = useId();
  const { addItem } = useCart();
  const sizeGroupRef = useRef<HTMLFieldSetElement>(null);

  const hasColors = product.colors.length > 0;
  const hasSizes = product.sizes.length > 0;

  const firstColor =
    product.colors.find((c) => product.variants.some((v) => v.colorId === c.id && v.available)) ??
    product.colors[0];

  const [colorId, setColorId] = useState<string>(firstColor?.id ?? ALL_IMAGES_KEY);
  const [size, setSize] = useState<string | null>(null);
  const [showAlt, setShowAlt] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeColor = product.colors.find((c) => c.id === colorId);
  const images = product.images[hasColors ? colorId : ALL_IMAGES_KEY] ?? [];
  const primary = images[0];
  const alternate = images[1];

  const colorVariants = product.variants.filter((v) => !hasColors || v.colorId === colorId);
  const variantForSize = (s: string) => colorVariants.find((v) => v.size === s);

  const selectedVariant = hasSizes
    ? size
      ? variantForSize(size)
      : undefined
    : (colorVariants.find((v) => v.available) ?? colorVariants[0]);

  const allSoldOut = product.variants.every((v) => !v.available);

  // Price: exact when a variant is chosen, otherwise "From …" if sizes/colours differ in price.
  const pool = colorVariants.filter((v) => v.available);
  const prices = (pool.length ? pool : colorVariants).map((v) => v.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const priceLabel = selectedVariant
    ? formatPrice(selectedVariant.price)
    : min === max
      ? formatPrice(min)
      : `From ${formatPrice(min)}`;

  const teaser = product.description.split("\n").find((line) => line.trim().length > 0) ?? "";
  const colorLabel = activeColor ? ` in ${activeColor.name}` : "";

  function chooseColor(id: string) {
    setColorId(id);
    setShowAlt(false);
    // If the chosen size doesn't exist in the new colour, clear it rather than keep a stale choice.
    if (size) {
      const next = product.variants.find((v) => v.colorId === id && v.size === size);
      if (!next?.available) setSize(null);
    }
  }

  function handleAdd() {
    if (allSoldOut) return;
    if (hasSizes && !size) {
      setError("Select a size to add this to your bag.");
      sizeGroupRef.current?.querySelector<HTMLInputElement>("input:not(:disabled)")?.focus();
      return;
    }
    if (!selectedVariant || !selectedVariant.available) {
      setError("That option is sold out. Try another size or colour.");
      return;
    }
    setError(null);
    addItem({
      productId: product.id,
      variantId: selectedVariant.id,
      title: product.title,
      colorName: activeColor?.name,
      size: selectedVariant.size,
      price: selectedVariant.price,
      image: primary,
    });
  }

  return (
    <article
      className="reveal flex flex-col border border-border bg-card text-card-foreground transition-colors duration-200 hover:border-accent"
      style={{ "--i": Math.min(index, 5) } as CSSProperties}
    >
      {/* Image stage — hover swaps to the alternate view; a button covers touch + keyboard */}
      <div className="group/img relative aspect-[4/5] overflow-hidden bg-stage">
        {primary && (
          <Image
            src={primary}
            alt={`${product.title}${colorLabel}, front view`}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
            className={`object-contain p-6 mix-blend-multiply transition-opacity duration-300 ${
              alternate
                ? showAlt
                  ? "opacity-0"
                  : "opacity-100 group-hover/img:opacity-0"
                : "opacity-100"
            }`}
          />
        )}
        {alternate && (
          <Image
            src={alternate}
            alt={`${product.title}${colorLabel}, alternate view`}
            aria-hidden={!showAlt}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
            className={`object-contain p-6 mix-blend-multiply transition-opacity duration-300 ${
              showAlt ? "opacity-100" : "opacity-0 group-hover/img:opacity-100"
            }`}
          />
        )}

        {product.badge && (
          <span className="label-mono absolute left-0 top-0 bg-foreground px-3 py-1.5 text-background">
            {product.badge}
          </span>
        )}

        {alternate && (
          <button
            type="button"
            onClick={() => setShowAlt((v) => !v)}
            aria-pressed={showAlt}
            aria-label={`Show alternate view of ${product.title}`}
            className="absolute bottom-3 right-3 grid size-11 place-items-center border border-control bg-background text-foreground opacity-0 transition-opacity duration-200 focus-visible:opacity-100 group-hover/img:opacity-100 [@media(hover:none)]:opacity-100"
          >
            <SwapIcon />
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-start justify-between gap-4">
          <h3 className="font-display text-2xl font-black leading-[1.05] tracking-[-0.025em]">{product.title}</h3>
          <p className="whitespace-nowrap pt-1 font-mono text-base tabular-nums" aria-live="polite">
            {priceLabel}
          </p>
        </div>

        {teaser && <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{teaser}</p>}

        {hasColors && (
          <fieldset className="mt-5">
            <legend className="label-mono mb-1 flex w-full items-center justify-between text-muted-foreground">
              <span>Colour</span>
              <span className="text-foreground">{activeColor?.name}</span>
            </legend>
            <div className="-ml-2 flex flex-wrap">
              {product.colors.map((color) => {
                const soldOut = !product.variants.some((v) => v.colorId === color.id && v.available);
                const id = `${uid}-color-${color.id}`;
                return (
                  <div key={color.id} className="group/sw relative">
                    <input
                      type="radio"
                      id={id}
                      name={`${uid}-color`}
                      value={color.id}
                      checked={colorId === color.id}
                      disabled={soldOut}
                      onChange={() => chooseColor(color.id)}
                      className="peer sr-only"
                    />
                    <label htmlFor={id} className="grid size-11 place-items-center">
                      <span
                        className="relative block size-7 rounded-full border border-control ring-offset-2 ring-offset-card transition-shadow duration-200 group-has-[:checked]/sw:ring-2 group-has-[:checked]/sw:ring-foreground group-has-[:focus-visible]/sw:outline-2 group-has-[:focus-visible]/sw:outline-offset-4 group-has-[:focus-visible]/sw:outline-ring"
                        style={{ background: swatchBackground(color) }}
                      >
                        {soldOut && (
                          <span className="absolute left-1/2 top-1/2 h-px w-9 -translate-x-1/2 -translate-y-1/2 -rotate-45 bg-foreground" />
                        )}
                      </span>
                      <span className="sr-only">
                        {color.name}
                        {soldOut ? " (sold out)" : ""}
                      </span>
                    </label>
                  </div>
                );
              })}
            </div>
          </fieldset>
        )}

        {hasSizes && (
          <fieldset ref={sizeGroupRef} className="mt-4" aria-describedby={error ? `${uid}-error` : undefined}>
            <legend className="label-mono mb-2 text-muted-foreground">Size</legend>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((s) => {
                const ok = !!variantForSize(s)?.available;
                const id = `${uid}-size-${s}`;
                return (
                  <div key={s} className="relative">
                    <input
                      type="radio"
                      id={id}
                      name={`${uid}-size`}
                      value={s}
                      checked={size === s}
                      disabled={!ok}
                      onChange={() => {
                        setSize(s);
                        setError(null);
                      }}
                      className="peer sr-only"
                    />
                    <label
                      htmlFor={id}
                      className="flex min-h-11 min-w-11 items-center justify-center border border-control px-3 font-mono text-sm uppercase transition-colors duration-200 hover:border-foreground peer-checked:border-foreground peer-checked:bg-foreground peer-checked:text-background peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring peer-disabled:border-dashed peer-disabled:text-muted-foreground peer-disabled:line-through peer-disabled:hover:border-control"
                    >
                      {s}
                      {!ok && <span className="sr-only"> (sold out)</span>}
                    </label>
                  </div>
                );
              })}
            </div>
          </fieldset>
        )}

        <div className="mt-auto pt-1">
        <p id={`${uid}-error`} role="alert" className="mt-3 min-h-5 text-sm font-medium text-destructive">
          {error}
        </p>

        <button
          type="button"
          onClick={handleAdd}
          disabled={allSoldOut}
          className="mt-2 flex min-h-12 w-full items-center justify-center gap-2 bg-primary px-6 font-mono text-sm uppercase tracking-[0.14em] text-on-primary transition-colors duration-200 hover:bg-accent hover:text-on-accent active:translate-y-px disabled:bg-muted disabled:text-muted-foreground disabled:hover:bg-muted disabled:hover:text-muted-foreground"
        >
          <BagIcon />
          {allSoldOut ? "Sold out" : "Add to bag"}
        </button>

        {product.description && (
          <details className="group mt-4 border-t border-border pt-1">
            <summary className="label-mono flex min-h-11 items-center justify-between">
              <span>Details</span>
              <span aria-hidden="true" className="text-lg leading-none group-open:hidden">+</span>
              <span aria-hidden="true" className="hidden text-lg leading-none group-open:inline">−</span>
            </summary>
            <p className="whitespace-pre-line pb-3 text-sm leading-relaxed text-muted-foreground">
              {product.description}
            </p>
          </details>
        )}
        </div>
      </div>
    </article>
  );
}
