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

export default function Home() {
  return (
    <main id="main-content" tabIndex={-1}>
      <Hero />
      <ProductSection />
      <Comparison />
      <IngredientExplorer />
      <Story />
      <RitualGuide />
      <Faq />
      <ContactBanner />
    </main>
  );
}
