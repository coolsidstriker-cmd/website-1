import { Inter, JetBrains_Mono, Playfair_Display } from "next/font/google";

// Self-hosted by Next at build time (no external font requests for your visitors).
// Pairing from ui-ux-pro-max "Classic Elegant" (Playfair Display + Inter),
// plus a mono face for prices, sizes and labels (tabular figures).

export const display = Playfair_Display({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

export const sans = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});
