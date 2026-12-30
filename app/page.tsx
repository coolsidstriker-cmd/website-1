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

            {/* Clickable hotspot aligned directly over the SHOP NOW pill with hover glow */}
            <a
              href="#shop"
              aria-label="Shop Now"
              className="absolute bottom-[13%] right-[12.5%] h-[11%] w-[26.5%] rounded-full border border-transparent transition-all duration-300 hover:scale-[1.02] hover:border-cyan-300/60 hover:bg-cyan-400/10 hover:shadow-[0_0_32px_rgba(34,211,238,0.65),0_0_60px_rgba(192,132,252,0.45)] focus-visible:outline-2 focus-visible:outline-accent"
            />
          </div>
        </section>

        {/* Slides 2 & 3: Categories & Live Printify Grid */}
        <StorefrontCatalog catalog={catalog} />
      </main>

      {/* Slide 4: Chrome Footer */}
      <footer className="border-t border-border bg-[#050508]">
        <div className="mx-auto max-w-7xl px-4 pb-12 pt-14 sm:px-6 lg:px-8">
          <div className="relative mx-auto h-28 w-full max-w-3xl overflow-hidden border-b border-border/80 pb-10 sm:h-36">
            <Image
              src="/make_this_a_2d_photo_8a63aa5f.jpg"
              alt={SITE.name}
              fill
              unoptimized
              style={{ objectPosition: "50% 24%" }}
              className="scale-[1.35] object-cover mix-blend-lighten"
            />
          </div>

          <div className="mt-12 grid grid-cols-1 gap-10 sm:grid-cols-3">
            <div>
              <h2 className="display text-sm tracking-[0.2em] text-foreground">COLLECTIONS</h2>
              <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
                <li><a href="#categories" className="hover:text-accent">T-Shirts</a></li>
                <li><a href="#categories" className="hover:text-accent">Hoodies</a></li>
                <li><a href="#categories" className="hover:text-accent">Outerwear</a></li>
                <li><a href="#categories" className="hover:text-accent">Household Items</a></li>
              </ul>
            </div>

            <div>
              <h2 className="display text-sm tracking-[0.2em] text-foreground">SUPPORT</h2>
              <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
                <li><a href="#shop" className="hover:text-accent">FAQ</a></li>
                <li><a href="#shop" className="hover:text-accent">Shipping</a></li>
                <li><a href="#shop" className="hover:text-accent">Returns</a></li>
                <li><a href="#shop" className="hover:text-accent">Contact</a></li>
              </ul>
            </div>

            <div>
              <h2 className="display text-sm tracking-[0.2em] text-foreground">LEGAL &amp; SOCIALS</h2>
              <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
                <li><a href="#top" className="hover:text-accent">Privacy Policy</a></li>
                <li><a href="#top" className="hover:text-accent">Terms of Service</a></li>
                <li><a href="#top" className="hover:text-accent">Instagram</a></li>
                <li><a href="#top" className="hover:text-accent">TikTok</a></li>
              </ul>
            </div>
          </div>

          <p className="label-mono mt-14 text-center text-muted-foreground">
            © {new Date().getFullYear()} {SITE.name}. ALL RIGHTS RESERVED.
          </p>
        </div>
      </footer>
    </>
  );
}
