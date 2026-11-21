import { SITE } from "./site";

const formatter = new Intl.NumberFormat(SITE.locale, {
  style: "currency",
  currency: SITE.currency,
});

/** cents -> "$38.00" */
export function formatPrice(cents: number): string {
  return formatter.format(cents / 100);
}
