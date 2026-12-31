import type { Metadata, Viewport } from "next";
import { display, mono, sans } from "./fonts";
import { SITE } from "@/lib/site";
import { CartProvider } from "@/components/CartProvider";
import CartDrawer from "@/components/CartDrawer";
import { TransitionProvider } from "@/components/PageTransition";
import "./globals.css";

export const metadata: Metadata = {
  title: `${SITE.name} — ${SITE.tagline}`,
  description: SITE.description,
};

// Zoom is never disabled (accessibility).
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "dark",
  themeColor: "#0a0a12",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body>
        <CartProvider>
          <TransitionProvider>
            {/* Everything inside #site becomes inert while the cart drawer is open (focus trap). */}
            <div id="site">{children}</div>
          </TransitionProvider>
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
