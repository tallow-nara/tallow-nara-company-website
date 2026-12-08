import type { CatalogProduct, Locale } from "../lib/commerce/types";
import { NavigationLink as Link } from "@/components/ui/navigation-progress";

import ProductCard from "./ProductCard";
import { localPath } from "../lib/commerce/ui";
import Icon from "./Icon";
import styles from "./Products.module.css";

export default function ProductSection({ relatedTo, products, locale = "id" }: { relatedTo?: string; products: CatalogProduct[]; locale?: Locale }) {
  const en = locale === "en";
  const list = relatedTo
    ? products.filter((p) => p.id !== relatedTo)
    : products;
  if (!list.length) return null;
  return (
    <section className="section container" aria-labelledby="collection-title">
      <div className="section-heading">
        <div>
          <h2 id="collection-title">{relatedTo
            ? (en ? "Explore other products" : "Jelajahi produk lainnya")
            : (en ? "Our " : "Koleksi ")}{!relatedTo && <em>{en ? "collection" : "Tallownara"}</em>}</h2>
        </div>
        <Link href={localPath(locale, "/shop")} className="text-link">
          {en ? "See all products" : "Lihat semua produk"}
          <Icon name="arrow" size={18} />
        </Link>
      </div>
      <div className={`${styles.grid} ${relatedTo ? styles.related : ""}`}>
        {list.map((product) => (
          <ProductCard key={product.id} product={product} locale={locale} />
        ))}
      </div>
    </section>
  );
}
