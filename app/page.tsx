import Image from "next/image";
import Header from "@/components/Header";
import StorefrontCatalog from "@/components/StorefrontCatalog";
import { ArrowRightIcon } from "@/components/icons";
import { getCatalog } from "@/lib/printify";
import { SITE } from "@/lib/site";

export const revalidate = 60;

export default async function Home() {
  const catalog = await getCatalog();

  return (
    <>
      <Header />

      <main id="top">
        {/* Slide 1: Split Cyberpunk Hero using slide-1.png */}
        <section className="relative min-h-[82vh] overflow-hidden border-b border-border/60">
          <div className="pointer-events-none absolute inset-y-0 left-0 w-full lg:w-[60%]">
            <Image
              src="/slide-1.png"
              alt="NOCTURN streetwear hoodie in neon alleyway"
              fill
              priority
              unoptimized
              sizes="(min-width: 1024px) 60vw, 100vw"
              className="object-cover object-left"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#050508]/60 to-[#050508]" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050508] via-transparent to-[#050508]/30" />
          </div>

          <div className="relative mx-auto grid min-h-[82vh] max-w-7xl items-center px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="hidden lg:col-span-6 lg:block" />
            <div className="flex flex-col items-center text-center lg:col-span-6">
              <Image
                src="/logo-mark.png"
                alt={`${SITE.name} 3D emblem`}
                width={260}
                height={260}
                unoptimized
                className="size-44 object-contain sm:size-56 lg:size-64"
              />
              <h1 className="display mt-4 text-3xl tracking-[0.28em] text-foreground sm:text-5xl">
                {SITE.name}
              </h1>
              <a
                href="#shop"
                className="cyber-ring display mt-8 inline-flex items-center gap-3 rounded-full px-8 py-3.5 text-xs tracking-[0.2em] text-foreground shadow-[0_0_30px_rgba(34,211,238,0.3)] hover:text-accent sm:text-sm"
              >
                SHOP NOW
                <ArrowRightIcon />
              </a>
            </div>
          </div>
        </section>

        {/* Slides 2 & 3: Categories & Live Printify Grid */}
        <StorefrontCatalog catalog={catalog} />
      </main>

      {/* Slide 4: Chrome Footer using slide-4.png */}
      <footer className="border-t border-border bg-[#050508]">
        <div className="mx-auto max-w-7xl px-4 pb-12 pt-14 sm:px-6 lg:px-8">
          <div className="relative mx-auto h-28 w-full max-w-3xl overflow-hidden border-b border-border/80 pb-10 sm:h-36">
            <Image
              src="/slide-4.png"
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
