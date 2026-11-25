import ProductCatalog from "../../components/ProductCatalog";
import Comparison from "../../components/Comparison";
import Breadcrumbs from "../../components/Breadcrumbs";
import { ContactBanner } from "../../components/Footer";
import { pageMetadata } from "../../lib/seo";

export const metadata = pageMetadata(
  "Produk Tallow Balm & Sabun",
  "Jelajahi Luxury Calendula Tallow Balm, Tallow Balm Multifungsi, dan Nourishing Tallow Liquid Soap. Bandingkan bahan dan kenali rutinitas pemakaiannya.",
  "/shop",
  "shop",
);

export default function Shop() {
  return (
    <main id="main-content" tabIndex={-1}>
      <div className="container">
        <Breadcrumbs
          items={[
            { href: "/", label: "Beranda" },
            { href: "/shop", label: "Produk" },
          ]}
        />
        <section className="page-intro">
          <span className="eyebrow">RAK KEBAIKAN TALLOWNARA</span>
          <h1>
            Teman kecil untuk
            <br />
            <em>rutinitas yang berarti.</em>
          </h1>
          <p className="lede">
            Tiga pilihan perawatan berbasis tallow. Kenali bahan, karakter, dan
            cara pakainya sebelum memilih teman rutinitasmu.
          </p>
        </section>
        <ProductCatalog />
      </div>
      <Comparison />
      <div style={{ height: 65 }} />
      <ContactBanner />
    </main>
  );
}
