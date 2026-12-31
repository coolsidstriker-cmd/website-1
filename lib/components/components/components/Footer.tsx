import Image from "next/image";
import Link from "next/link";
import { SITE } from "@/lib/site";

/** Same footer as before, moved out of app/page.tsx so the category pages can use it too. */
export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-border/60">
      <div className="mx-auto max-w-6xl px-6 pb-12 pt-10 sm:px-12 lg:px-20">
        {/* Full uncropped 3D chrome wordmark blended seamlessly with mix-blend-lighten */}
        <div className="relative mx-auto flex justify-center pb-8">
          <Image
            src="/NOCTURN_liquid_chrome_typography…_7f8f86ee.jpg"
            alt={SITE.name}
            width={1200}
            height={360}
            unoptimized
            className="h-auto w-full max-w-2xl object-contain mix-blend-lighten"
          />
        </div>

        <div className="grid grid-cols-1 gap-8 border-t border-border/60 pt-10 text-center sm:grid-cols-3 sm:text-left">
          <div>
            <h2 className="display text-xs tracking-[0.22em] text-foreground">COLLECTIONS</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              <li><Link href="/#categories" className="transition-colors hover:text-accent">T-Shirts</Link></li>
              <li><Link href="/#categories" className="transition-colors hover:text-accent">Hoodies</Link></li>
              <li><Link href="/#categories" className="transition-colors hover:text-accent">Outerwear</Link></li>
              <li><Link href="/#categories" className="transition-colors hover:text-accent">Household Items</Link></li>
            </ul>
          </div>

          <div className="sm:mx-auto">
            <h2 className="display text-xs tracking-[0.22em] text-foreground">SUPPORT</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              <li><Link href="/#shop" className="transition-colors hover:text-accent">FAQ</Link></li>
              <li><Link href="/#shop" className="transition-colors hover:text-accent">Shipping</Link></li>
              <li><Link href="/#shop" className="transition-colors hover:text-accent">Returns</Link></li>
              <li><Link href="/#shop" className="transition-colors hover:text-accent">Contact</Link></li>
            </ul>
          </div>

          <div className="sm:ml-auto">
            <h2 className="display text-xs tracking-[0.22em] text-foreground">LEGAL &amp; SOCIALS</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              <li><Link href="/#top" className="transition-colors hover:text-accent">Privacy Policy</Link></li>
              <li><Link href="/#top" className="transition-colors hover:text-accent">Terms of Service</Link></li>
              <li><Link href="/#top" className="transition-colors hover:text-accent">Instagram</Link></li>
              <li><Link href="/#top" className="transition-colors hover:text-accent">TikTok</Link></li>
            </ul>
          </div>
        </div>

        <p className="label-mono mt-12 text-center text-xs text-muted-foreground/70">
          © {new Date().getFullYear()} {SITE.name}. ALL RIGHTS RESERVED.
        </p>
      </div>
    </footer>
  );
}
