/** Normalised product shape used by the UI (identical for Printify and sample products). */

export type ProductColor = {
  id: string;
  name: string;
  /** One or two CSS colours (two = split swatch). */
  hex: string[];
};

export type ProductVariant = {
  id: number;
  title: string;
  /** Price in cents. */
  price: number;
  size?: string;
  colorId?: string;
  /** false = sold out / unavailable at the print provider. */
  available: boolean;
};

export type Product = {
  id: string;
  title: string;
  /** Plain text (HTML from Printify is stripped on the server). */
  description: string;
  tags: string[];
  colors: ProductColor[];
  /** Sizes in canonical order (XS, S, M, L, XL, 2XL …). Empty if the product has no size option. */
  sizes: string[];
  variants: ProductVariant[];
  /** Mockup image URLs per colour id. "_all" is used when the product has no colour option. */
  images: Record<string, string[]>;
  badge?: string;
};

export type CatalogSource = "printify" | "mock" | "error";

export type CatalogResult = {
  source: CatalogSource;
  products: Product[];
  shopTitle?: string;
  /** Human-readable reason shown in the preview banner. Never contains secrets. */
  error?: string;
  /** True when no token is configured. */
  missingToken?: boolean;
};

export const ALL_IMAGES_KEY = "_all";
