import { catalog } from "../lib/commerce/catalog";
import { HomeContent } from "../components/commerce/Storefront";
import Hero from "../components/Hero";
import ProductSection from "../components/ProductSection";
import Comparison from "../components/Comparison";
import IngredientExplorer from "../components/IngredientExplorer";
import Story from "../components/Story";
import RitualGuide from "../components/RitualGuide";
import Faq from "../components/Faq";
import { ContactBanner } from "../components/Footer";
import { pageMetadata } from "../lib/seo";

export const metadata = pageMetadata(
  "Tallow Skincare untuk Keluarga",
  "Kenali tallow balm dan sabun Tallownara. Perawatan berbasis tallow Nusantara, kisah seorang ibu, dan kebaikan kecil untuk kulit keluarga.",
  "/",
  "home",
);

export default async function Home() {
  const products = await catalog();
  return (
    <main id="main-content" tabIndex={-1}>
      <Hero />
      <ProductSection products={products} />
      <Comparison products={products} />
      <IngredientExplorer products={products} />
      <Story />
      <RitualGuide products={products} />
      <Faq />
      <HomeContent />
      <ContactBanner />
    </main>
  );
}
