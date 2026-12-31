import type { Product } from "./types";

export type CategoryKey = "tshirts" | "hoodies" | "household";

export type Category = {
  key: CategoryKey;
  label: string;
  image: string;
  keywords: string[];
};

export const CATEGORIES: Category[] = [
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

export function getCategory(key: string): Category | undefined {
  return CATEGORIES.find((c) => c.key === key);
}

export function matchesCategory(product: Product, category: Category): boolean {
  const haystack = `${product.title} ${product.description ?? ""}`.toLowerCase();
  return category.keywords.some((kw) => haystack.includes(kw));
}
