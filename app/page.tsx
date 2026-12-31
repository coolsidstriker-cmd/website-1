  import Image from "next/image";
import Header from "@/components/Header";
import StorefrontCatalog from "@/components/StorefrontCatalog";
import { getCatalog } from "@/lib/printify";
import { SITE } from "@/lib/site";

export const revalidate = 60;

export default async function Home() {
  const catalog = await getCatalog();

  return (
    <>
      <Header />

      <main id="top">
        {/* Slide 1: Full-Viewport Hero Image Fitted Below Navbar */}
        <section className="relative w-full overflow-hidden border-b border-border/60 bg-[#050508]">
          <div className="relative mx-auto h-[calc(100svh-5rem)] min-h-[520px] max-h-[900px] w-full max-w-[1920px]">
            <Image
              src="/image_0a897ba5.jpg"
              alt="NOCTURN cyberpunk alleyway streetwear banner"
              fill
              priority
              unoptimized
              sizes="100vw"
              className="object-cover object-center"
            />
            <h1 className="sr-only">{SITE.name}</h1>

            {/* Clickable hotspot scrolling directly to the 3 category bubbles */}
            <a
              href="#categories"
              aria-label="Shop Now"
              className="absolute bottom-[12.6%] right-[12.5%] h-[11.6%] w-[24.7%] rounded-full transition-all duration-300 hover:bg-cyan-400/10 hover:shadow-[0_0_40px_rgba(34,211,238,0.85),0_0_80px_rgba(192,132,252,0.65)] focus-visible:outline-2 focus-visible:outline-accent"
            />
          </div>
        </section>

        {/* Slides 2 & 3: Categories & Live Printify Grid */}
        <StorefrontCatalog catalog={catalog} />
      </main>

      {/* Slide 4: Seamless Chrome NOCTURN Footer */}
      <footer className="relative overflow-hidden border-t border-border/60 bg-[#050508]">
        <div className="mx-auto max-w-6xl px-6 pb-10 pt-8 sm:px-12 lg:px-20">
          {/* Blended full-width chrome NOCTURN banner with soft edge vignette */}
          <div className="relative mx-auto h-32 w-full max-w-4xl overflow-hidden sm:h-40">
            <Image
              src="/make_this_a_2d_photo_807ad389.jpg"
              alt={SITE.name}
              fill
              unoptimized
              style={{ objectPosition: "50% 24%" }}
              className="scale-[1.35] object-cover brightness-110 contrast-125 mix-blend-lighten"
            />
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_42%,#050508_88%)]" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#050508] to-transparent" />
          </div>

          <div className="mt-6 grid grid-cols-1 gap-8 border-t border-border/60 pt-10 text-center sm:grid-cols-3 sm:text-left">
            <div>
              <h2 className="display text-xs tracking-[0.22em] text-foreground">COLLECTIONS</h2>
              <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
                <li><a href="#categories" className="transition-colors hover:text-accent">T-Shirts</a></li>
                <li><a href="#categories" className="transition-colors hover:text-accent">Hoodies</a></li>
                <li><a href="#categories" className="transition-colors hover:text-accent">Outerwear</a></li>
                <li><a href="#categories" className="transition-colors hover:text-accent">Household Items</a></li>
              </ul>
            </div>

            <div className="sm:mx-auto">
              <h2 className="display text-xs tracking-[0.22em] text-foreground">SUPPORT</h2>
              <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
                <li><a href="#shop" className="transition-colors hover:text-accent">FAQ</a></li>
                <li><a href="#shop" className="transition-colors hover:text-accent">Shipping</a></li>
                <li><a href="#shop" className="transition-colors hover:text-accent">Returns</a></li>
                <li><a href="#shop" className="transition-colors hover:text-accent">Contact</a></li>
              </ul>
            </div>

            <div className="sm:ml-auto">
              <h2 className="display text-xs tracking-[0.22em] text-foreground">LEGAL &amp; SOCIALS</h2>
              <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
                <li><a href="#top" className="transition-colors hover:text-accent">Privacy Policy</a></li>
                <li><a href="#top" className="transition-colors hover:text-accent">Terms of Service</a></li>
                <li><a href="#top" className="transition-colors hover:text-accent">Instagram</a></li>
                <li><a href="#top" className="transition-colors hover:text-accent">TikTok</a></li>
              </ul>
            </div>
          </div>

          <p className="label-mono mt-12 text-center text-xs text-muted-foreground/70">
            © {new Date().getFullYear()} {SITE.name}. ALL RIGHTS RESERVED.
          </p>
        </div>
      </footer>
    </>
  );
}
