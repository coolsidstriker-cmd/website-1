import "server-only";

import {
  ALL_IMAGES_KEY,
  type CatalogResult,
  type Product,
  type ProductColor,
  type ProductVariant,
} from "./types";
import { MOCK_PRODUCTS } from "./mock-products";

/**
 * Printify integration. This file only ever runs on the server (see "server-only" above),
 * so PRINTIFY_API_TOKEN can never be sent to the browser.
 */

const API = "https://api.printify.com";
const PAGE_SIZE = 50; // Printify's maximum
const MAX_PAGES = 10; // safety cap: 500 products
const REVALIDATE_SECONDS = 60; // new products appear within ~1 minute

/* ----------------------------- Printify types ----------------------------- */

type PrintifyShop = { id: number; title: string; sales_channel?: string };

type PrintifyOptionValue = { id: number; title: string; colors?: string[] };
type PrintifyOption = { name: string; type: string; values: PrintifyOptionValue[] };

type PrintifyVariant = {
  id: number;
  title: string;
  price: number;
  is_enabled: boolean;
  is_available?: boolean;
  options?: number[];
};

type PrintifyImage = {
  src: string;
  variant_ids?: number[];
  position?: string;
  is_default?: boolean;
  is_selected_for_publishing?: boolean;
};

type PrintifyProduct = {
  id: string;
  title: string;
  description?: string;
  tags?: string[];
  options?: PrintifyOption[];
  variants?: PrintifyVariant[];
  images?: PrintifyImage[];
  created_at?: string;
  visible?: boolean;
};

type PrintifyPage = {
  current_page: number;
  last_page: number;
  data: PrintifyProduct[];
};

/* --------------------------------- Errors --------------------------------- */

export class PrintifyError extends Error {
  constructor(
    message: string,
    public status?: number,
  ) {
    super(message);
    this.name = "PrintifyError";
  }
}

/* ---------------------------------- Token --------------------------------- */

/** Reads the token and tolerates quotes / a pasted "Bearer " prefix. */
export function readToken(): string | null {
  let token = process.env.PRINTIFY_API_TOKEN?.trim() ?? "";
  token = token.replace(/^["']|["']$/g, "").replace(/^Bearer\s+/i, "").trim();
  return token.length > 0 ? token : null;
}

/* --------------------------------- Fetching -------------------------------- */

async function printifyGet<T>(path: string, token: string): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API}${path}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
        "User-Agent": "streetwear-storefront",
      },
      // Cache on the server for a minute so we stay well inside Printify's rate limits.
      next: { revalidate: REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    throw new PrintifyError("Couldn't reach Printify. Check your internet connection and try again.");
  }

  if (res.status === 401 || res.status === 403) {
    throw new PrintifyError(
      "Printify rejected the API token. Re-copy the full token, and make sure it has the shops.read and products.read permissions.",
      res.status,
    );
  }
  if (res.status === 429) {
    throw new PrintifyError("Printify is rate-limiting requests. Wait a minute and refresh.", 429);
  }
  if (!res.ok) {
    throw new PrintifyError(`Printify returned an unexpected error (HTTP ${res.status}).`, res.status);
  }
  return (await res.json()) as T;
}

/** Step 1: grab the first shop. Step 2: fetch every page of that shop's products. */
async function fetchFirstShopProducts(token: string) {
  const shops = await printifyGet<PrintifyShop[]>("/v1/shops.json", token);
  const shop = Array.isArray(shops) ? shops[0] : undefined;
  if (!shop) {
    throw new PrintifyError(
      "No shops were found on this Printify account. Create a shop in Printify first, then refresh.",
    );
  }

  const products: PrintifyProduct[] = [];
  let page = 1;
  let lastPage = 1;
  do {
    const data = await printifyGet<PrintifyPage>(
      `/v1/shops/${shop.id}/products.json?limit=${PAGE_SIZE}&page=${page}`,
      token,
    );
    products.push(...(data.data ?? []));
    lastPage = data.last_page ?? 1;
    page += 1;
  } while (page <= lastPage && page <= MAX_PAGES);

  return { shop, products };
}

/* ------------------------------ Normalisation ------------------------------ */

const SIZE_ORDER = ["XXS", "XS", "S", "M", "L", "XL", "2XL", "XXL", "3XL", "XXXL", "4XL", "5XL"];

function sizeRank(size: string): number {
  const i = SIZE_ORDER.indexOf(size.toUpperCase());
  return i === -1 ? 999 : i;
}

const POSITION_RANK: Record<string, number> = { front: 0, back: 1 };

/** Printify descriptions are HTML. We render plain text only (React escapes it), never raw HTML. */
export function htmlToText(html: string): string {
  return html
    .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<\s*br\s*\/?>/gi, "\n")
    .replace(/<li[^>]*>/gi, "• ")
    .replace(/<\/(p|div|li|h[1-6]|ul|ol)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function isRecent(createdAt?: string): boolean {
  if (!createdAt) return false;
  const t = Date.parse(createdAt.replace(" ", "T"));
  return Number.isFinite(t) && Date.now() - t < 14 * 24 * 60 * 60 * 1000;
}

export function normalizeProduct(p: PrintifyProduct): Product | null {
  // Hidden products (visible: false) are treated as "not published".
  if (p.visible === false) return null;

  const enabled = (p.variants ?? []).filter((v) => v.is_enabled);
  if (enabled.length === 0) return null;

  // option value id -> {type, value}
  const lookup = new Map<number, { type: string; value: PrintifyOptionValue }>();
  for (const opt of p.options ?? []) {
    for (const value of opt.values ?? []) lookup.set(value.id, { type: opt.type, value });
  }

  const variants: ProductVariant[] = enabled.map((v) => {
    let size: string | undefined;
    let colorId: string | undefined;
    for (const id of v.options ?? []) {
      const hit = lookup.get(id);
      if (!hit) continue;
      if (hit.type === "size") size = hit.value.title;
      else if (hit.type === "color") colorId = String(hit.value.id);
    }
    return {
      id: v.id,
      title: v.title,
      price: v.price,
      size,
      colorId,
      available: v.is_available !== false,
    };
  });

  // Colours, in the order Printify lists them, limited to colours that still have enabled variants.
  const usedColorIds = new Set(variants.map((v) => v.colorId).filter(Boolean) as string[]);
  const colors: ProductColor[] = [];
  for (const opt of p.options ?? []) {
    if (opt.type !== "color") continue;
    for (const value of opt.values ?? []) {
      const id = String(value.id);
      if (!usedColorIds.has(id)) continue;
      const hex = (value.colors ?? []).filter(Boolean).slice(0, 2);
      colors.push({ id, name: value.title, hex: hex.length ? hex : ["#9ca3af"] });
    }
  }

  const sizes = Array.from(new Set(variants.map((v) => v.size).filter(Boolean) as string[])).sort(
    (a, b) => sizeRank(a) - sizeRank(b),
  );

  // Images: group by colour, front first, then back, then everything else (max 4 per colour).
  const allImages = (p.images ?? []).filter(
    (img) => img.src && img.is_selected_for_publishing !== false,
  );
  const rank = (img: PrintifyImage) =>
    img.is_default ? -1 : (POSITION_RANK[(img.position ?? "").toLowerCase()] ?? 2);
  const sortImages = (list: PrintifyImage[]) =>
    list
      .map((img, i) => ({ img, i }))
      .sort((a, b) => rank(a.img) - rank(b.img) || a.i - b.i)
      .map((x) => x.img.src)
      .filter((src, i, arr) => arr.indexOf(src) === i)
      .slice(0, 4);

  const images: Record<string, string[]> = {};
  const fallback = sortImages(allImages);
  if (colors.length === 0) {
    images[ALL_IMAGES_KEY] = fallback;
  } else {
    for (const color of colors) {
      const ids = new Set(variants.filter((v) => v.colorId === color.id).map((v) => v.id));
      const own = sortImages(allImages.filter((img) => img.variant_ids?.some((id) => ids.has(id))));
      images[color.id] = own.length ? own : fallback;
    }
  }

  const available = variants.some((v) => v.available);
  return {
    id: p.id,
    title: p.title,
    description: htmlToText(p.description ?? ""),
    tags: p.tags ?? [],
    colors,
    sizes,
    variants,
    images,
    badge: !available ? "Sold out" : isRecent(p.created_at) ? "New" : undefined,
  };
}

/* --------------------------------- Public API -------------------------------- */

/**
 * Returns the live Printify catalogue, or sample products when no token is set.
 * Used by both the homepage (server component) and GET /api/products.
 */
export async function getCatalog(): Promise<CatalogResult> {
  const token = readToken();

  if (!token) {
    return { source: "mock", products: MOCK_PRODUCTS, missingToken: true };
  }

  try {
    const { shop, products } = await fetchFirstShopProducts(token);

    const normalized = products
      .map(normalizeProduct)
      .filter((p): p is Product => p !== null);

    return { source: "printify", products: normalized, shopTitle: shop.title };
  } catch (err) {
    const message =
      err instanceof PrintifyError ? err.message : "Something went wrong while loading products from Printify.";
    // Log the reason only (never the token) for your terminal.
    console.error(`[printify] ${message}`);

    // While developing, keep the page useful by falling back to sample products.
    // In production we never show fake products to real customers.
    if (process.env.NODE_ENV !== "production") {
      return { source: "mock", products: MOCK_PRODUCTS, error: message };
    }
    return { source: "error", products: [], error: message };
  }
}
