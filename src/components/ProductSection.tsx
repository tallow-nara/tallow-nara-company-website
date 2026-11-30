import type { CatalogProduct, Locale } from "../lib/commerce/types";
import Link from "next/link";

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
          <span className="eyebrow">
            {relatedTo ? (en ? "COMPLETE YOUR ROUTINE" : "LENGKAPI RUTINITASMU") : (en ? "MEET TALLOWNARA" : "KENALAN DENGAN TALLOWNARA")}
          </span>
          <h2 id="collection-title">
            {relatedTo ? (
              en ? "More to explore." : "Masih ada kebaikan lainnya."
            ) : (
              <>
                {en ? "Our collection." : "Produk pilihan."}
                <br className={styles.mobileBreak} /> {en ? "Made for " : "Banyak cerita "}
                <em>{en ? "everyday care." : "kebaikan."}</em>
              </>
            )}
          </h2>
        </div>
        <Link href={localPath(locale, "/shop")} className="text-link">
          {en ? "See all products" : "Lihat semua produk"}
          <Icon name="arrow" size={18} />
        </Link>
      </div>
      <div className={`${styles.grid} ${relatedTo ? styles.related : ""}`}>
        {list.map((product, index) => (
          <ProductCard key={product.id} product={product} index={index} locale={locale} />
        ))}
      </div>
    </section>
  );
}
