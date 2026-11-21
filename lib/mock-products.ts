import type { Product, ProductColor, ProductVariant } from "./types";

/**
 * Sample products shown when PRINTIFY_API_TOKEN is not set (so the preview renders immediately).
 * They use the exact same shape as real Printify products after normalisation.
 */

type ColorKey = "black" | "bone" | "grey" | "forest" | "rust";

const COLORS: Record<ColorKey, ProductColor> = {
  black: { id: "black", name: "Black", hex: ["#161413"] },
  bone: { id: "bone", name: "Bone", hex: ["#E8E1D1"] },
  grey: { id: "grey", name: "Washed Grey", hex: ["#8C8A85"] },
  forest: { id: "forest", name: "Forest", hex: ["#2E4034"] },
  rust: { id: "rust", name: "Rust", hex: ["#9B4A2C"] },
};

let nextVariantId = 9000;

function build(opts: {
  id: string;
  slug: string;
  title: string;
  description: string;
  tags: string[];
  colors: ColorKey[];
  sizes: string[];
  priceCents: number;
  /** "color:size" pairs that should show as sold out */
  soldOut?: string[];
  badge?: string;
}): Product {
  const variants: ProductVariant[] = [];
  for (const c of opts.colors) {
    for (const size of opts.sizes) {
      variants.push({
        id: nextVariantId++,
        title: `${COLORS[c].name} / ${size}`,
        price: opts.priceCents + (size === "2XL" ? 200 : 0),
        size,
        colorId: c,
        available: !opts.soldOut?.includes(`${c}:${size}`),
      });
    }
  }

  const images: Record<string, string[]> = {};
  for (const c of opts.colors) {
    images[c] = [`/mock/${opts.slug}-${c}-front.svg`, `/mock/${opts.slug}-${c}-back.svg`];
  }

  return {
    id: opts.id,
    title: opts.title,
    description: opts.description,
    tags: opts.tags,
    colors: opts.colors.map((c) => COLORS[c]),
    sizes: opts.sizes,
    variants,
    images,
    badge: opts.badge,
  };
}

const S_XL = ["S", "M", "L", "XL"];
const S_2XL = ["S", "M", "L", "XL", "2XL"];

export const MOCK_PRODUCTS: Product[] = [
  build({
    id: "mock-static-tee",
    slug: "static-tee",
    title: "Static Heavyweight Tee",
    description:
      "A 240gsm heavyweight cotton tee with a dropped shoulder and a ribbed collar that holds its shape. Small chest wordmark on the front, full statement print on the back.\n\nPrinted on demand. Pre-shrunk. Relaxed fit — size down for a closer cut.",
    tags: ["Tees", "Heavyweight"],
    colors: ["black", "bone", "grey"],
    sizes: S_XL,
    priceCents: 3800,
    soldOut: ["black:XL"],
    badge: "New",
  }),
  build({
    id: "mock-midnight-hoodie",
    slug: "midnight-hoodie",
    title: "Midnight Oversized Hoodie",
    description:
      "Brushed-back fleece, double-layer hood and a deep kangaroo pocket. Cut oversized through the body with ribbed cuffs and hem.\n\nPrinted on demand. Garment-dyed for a lived-in finish.",
    tags: ["Hoodies", "Oversized"],
    colors: ["black", "forest", "bone"],
    sizes: S_2XL,
    priceCents: 8900,
    soldOut: ["forest:S", "forest:2XL"],
    badge: "New",
  }),
  build({
    id: "mock-district-boxy",
    slug: "district-boxy",
    title: "District Boxy Tee",
    description:
      "A cropped, boxy-fit tee in a soft mid-weight jersey. Wider through the chest, shorter in the body, built to sit above the waistband.\n\nPrinted on demand.",
    tags: ["Tees", "Boxy"],
    colors: ["bone", "rust", "black"],
    sizes: S_XL,
    priceCents: 4200,
  }),
  build({
    id: "mock-archive-crew",
    slug: "archive-crew",
    title: "Archive Crewneck",
    description:
      "A midweight loopback crewneck with a flat ribbed collar and a clean front wordmark. The everyday layer.\n\nPrinted on demand.",
    tags: ["Sweatshirts"],
    colors: ["grey", "black", "forest"],
    sizes: S_2XL,
    priceCents: 7200,
    soldOut: ["black:S"],
  }),
  build({
    id: "mock-concrete-long",
    slug: "concrete-long",
    title: "Concrete Longsleeve",
    description:
      "Long sleeves in a dense cotton jersey, with a quiet chest hit and a loud back print. Layers under everything.\n\nPrinted on demand.",
    tags: ["Longsleeves"],
    colors: ["black", "bone"],
    sizes: S_XL,
    priceCents: 5400,
  }),
  build({
    id: "mock-offline-hoodie",
    slug: "offline-hoodie",
    title: "Offline Mode Hoodie",
    description:
      "The Midnight silhouette in two limited colourways. Heavy fleece, oversized body, statement print across the back.\n\nPrinted on demand.",
    tags: ["Hoodies", "Limited"],
    colors: ["rust", "black"],
    sizes: S_XL,
    priceCents: 9200,
  }),
];
