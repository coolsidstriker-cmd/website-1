import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ShopSection from "@/components/ShopSection";
import NeonTitle from "@/components/NeonTitle";
import { CATEGORIES, getCategory, matchesCategory } from "@/lib/categories";
import { getCatalog } from "@/lib/printify";
import { SITE } from "@/lib/site";

export const revalidate = 60;

type Props = { params: Promise<{ category: string }> };

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ category: c.key }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const cat = getCategory(category);
  return { title: cat ? `${cat.label} — ${SITE.name}` : SITE.name };
}

export default async function CategoryPage({ params }: Props) {
  const { category } = await params;
  const cat = getCategory(category);
  if (!cat) notFound();

  const catalog = await getCatalog();
  const products = catalog.products.filter((p) => matchesCategory(p, cat));

  return (
    <>
      <Header />

      <main id="top">
        <div className="min-h-[calc(100svh-5rem)] w-full px-6 py-10 sm:px-12 lg:px-20">
          <ShopSection
            catalog={catalog}
            products={products}
            heading={<NeonTitle label={cat.label} />}
            reveal
            emptyHint="Nothing in this category yet. Try another collection from the home page."
          />
        </div>
      </main>

      <Footer />
    </>
  );
}
