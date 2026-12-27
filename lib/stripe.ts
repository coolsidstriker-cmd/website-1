import "server-only";

import Stripe from "stripe";

let client: Stripe | null = null;

/** Lazily created so a missing key fails the checkout request, not the whole site. */
export function getStripe(): Stripe {
  if (client) return client;
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) throw new Error("STRIPE_SECRET_KEY is not set.");
  client = new Stripe(key);
  return client;
}
