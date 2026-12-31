import Image from "next/image";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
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
      <Footer />
    </>
  );
}
