import type Stripe from "stripe";

type AllowedCountry = Stripe.Checkout.SessionCreateParams.ShippingAddressCollection.AllowedCountry;

/** EU-27 plus nearby European countries we ship to. Edit this list to change where customers can order from. */
export const SHIPPING_COUNTRIES: AllowedCountry[] = [
  // European Union
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE",
  "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE",
  // EEA, UK, Switzerland and microstates
  "NO", "IS", "LI", "GB", "CH", "MC", "AD", "SM",
];

/** Flat-rate shipping shown in Stripe Checkout. Amounts are in euro cents. */
export const SHIPPING_RATES = [
  {
    name: "Standard shipping",
    amount: 495,
    minBusinessDays: 5,
    maxBusinessDays: 10,
  },
  {
    name: "Express shipping",
    amount: 1295,
    minBusinessDays: 2,
    maxBusinessDays: 5,
  },
] as const;
