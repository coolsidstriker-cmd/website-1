"use server";

import { headers } from "next/headers";
import type Stripe from "stripe";
import { getCatalog } from "@/lib/printify";
import { SHIPPING_COUNTRIES, SHIPPING_RATES } from "@/lib/shipping";
import { SITE } from "@/lib/site";
import { getStripe } from "@/lib/stripe";

export type CheckoutItemInput = {
  productId: string;
  variantId: number;
  qty: number;
};

export type CheckoutResult = { ok: true; url: string } | { ok: false; error: string };

const MAX_QTY_PER_LINE = 10;
const MAX_LINES = 25;
const MAX_TOTAL_ITEMS = 50;

/** Only the IDs and quantities come from the browser; names and prices are looked up on the server. */
function parseItems(raw: unknown): Map<string, CheckoutItemInput> | string {
  if (!Array.isArray(raw) || raw.length === 0) return "Your bag is empty.";
  if (raw.length > MAX_LINES) return `You can check out up to ${MAX_LINES} different items at once.`;

  const merged = new Map<string, CheckoutItemInput>();
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") return "Your bag contains an invalid item.";
    const { productId, variantId, qty } = entry as Record<string, unknown>;
    if (typeof productId !== "string" || productId.length === 0 || productId.length > 64) {
      return "Your bag contains an invalid item.";
    }
    if (typeof variantId !== "number" || !Number.isSafeInteger(variantId) || variantId <= 0) {
      return "Your bag contains an invalid item.";
    }
    if (typeof qty !== "number" || !Number.isInteger(qty) || qty < 1) {
      return "Your bag contains an invalid quantity.";
    }

    const key = `${productId}:${variantId}`;
    const total = (merged.get(key)?.qty ?? 0) + qty;
    if (total > MAX_QTY_PER_LINE) return `You can order up to ${MAX_QTY_PER_LINE} of each item.`;
    merged.set(key, { productId, variantId, qty: total });
  }

  const totalItems = Array.from(merged.values()).reduce((n, i) => n + i.qty, 0);
  if (totalItems > MAX_TOTAL_ITEMS) return `You can order up to ${MAX_TOTAL_ITEMS} items per order.`;
  return merged;
}

async function getOrigin(): Promise<string> {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/$/, "");

  const h = await headers();
  // Next.js rejects Server Action requests whose Origin doesn't match the Host, so this is the site itself.
  const origin = h.get("origin");
  if (origin) return origin;
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "https";
  if (!host) throw new Error("Could not determine the site URL.");
  return `${proto}://${host}`;
}

export async function createCheckoutSession(rawItems: unknown): Promise<CheckoutResult> {
  const items = parseItems(rawItems);
  if (typeof items === "string") return { ok: false, error: items };

  const catalog = await getCatalog();
  if (catalog.source === "error" || (catalog.source === "mock" && process.env.NODE_ENV === "production")) {
    return { ok: false, error: "The shop is temporarily unavailable. Please try again in a minute." };
  }

  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];
  for (const item of items.values()) {
    const product = catalog.products.find((p) => p.id === item.productId);
    const variant = product?.variants.find((v) => v.id === item.variantId);
    if (!product || !variant) {
      return { ok: false, error: "An item in your bag is no longer available. Please remove it and try again." };
    }
    if (!variant.available) {
      return { ok: false, error: `${product.title} (${variant.title}) just sold out. Please remove it to continue.` };
    }
    if (!Number.isInteger(variant.price) || variant.price <= 0) {
      return { ok: false, error: `${product.title} can't be purchased right now.` };
    }

    lineItems.push({
      quantity: item.qty,
      price_data: {
        currency: "eur",
        unit_amount: variant.price,
        product_data: {
          name: product.title,
          description: variant.title,
          metadata: {
            printify_product_id: product.id,
            printify_variant_id: String(variant.id),
          },
        },
      },
    });
  }

  try {
    const origin = await getOrigin();
    const session = await getStripe().checkout.sessions.create({
      mode: "payment",
      ui_mode: "hosted_page",
      currency: "eur",
      line_items: lineItems,
      // No payment_method_types: Stripe shows every method enabled in the Dashboard that fits the
      // customer's country, currency and device (cards, Apple Pay, Google Pay, PayPal, Klarna, Bancontact, iDEAL…).
      shipping_address_collection: { allowed_countries: SHIPPING_COUNTRIES },
      shipping_options: SHIPPING_RATES.map((rate) => ({
        shipping_rate_data: {
          type: "fixed_amount",
          display_name: rate.name,
          fixed_amount: { amount: rate.amount, currency: "eur" },
          delivery_estimate: {
            minimum: { unit: "business_day", value: rate.minBusinessDays },
            maximum: { unit: "business_day", value: rate.maxBusinessDays },
          },
        },
      })),
      billing_address_collection: "auto",
      locale: "auto",
      metadata: { store: SITE.name, catalog_source: catalog.source },
      success_url: `${origin}/?checkout=success`,
      cancel_url: `${origin}/?checkout=cancelled`,
    });

    if (!session.url) return { ok: false, error: "Stripe didn't return a checkout page. Please try again." };
    return { ok: true, url: session.url };
  } catch (err) {
    console.error("[checkout] Failed to create Stripe Checkout session:", err instanceof Error ? err.message : err);
    return { ok: false, error: "We couldn't start checkout. Please try again in a moment." };
  }
}
