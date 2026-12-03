import { catalog } from "../../lib/commerce/catalog";
import styles from "../../components/Products.module.css";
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

export default async function Shop() {
  const products = await catalog();
  return (
    <main id="main-content" tabIndex={-1}>
      <div className={`container ${styles.shopPage}`}>
        <Breadcrumbs
          items={[
            { href: "/", label: "Beranda" },
            { href: "/shop", label: "Produk" },
          ]}
        />
        <section className={styles.shopIntro}>
          <h1>Koleksi <em>Tallownara</em></h1>
          <p>Temukan tallow balm dan sabun untuk rutinitas perawatan harianmu.</p>
        </section>
        <ProductCatalog products={products} />
      </div>
      <Comparison products={products} />
      <div style={{ height: 65 }} />
      <ContactBanner />
    </main>
  );
}
