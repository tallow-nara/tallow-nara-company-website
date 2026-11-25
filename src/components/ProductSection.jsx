import Link from "next/link";
import { products } from "../data/products";
import ProductCard from "./ProductCard";
import Icon from "./Icon";
import styles from "./Products.module.css";

export default function ProductSection({ relatedTo }) {
  const list = relatedTo
    ? products.filter((p) => p.id !== relatedTo)
    : products;
  return (
    <section className="section container" aria-labelledby="collection-title">
      <div className="section-heading">
        <div>
          <span className="eyebrow">
            {relatedTo ? "LENGKAPI RUTINITASMU" : "KENALAN DENGAN TALLOWNARA"}
          </span>
          <h2 id="collection-title">
            {relatedTo ? (
              "Masih ada kebaikan lainnya."
            ) : (
              <>
                Tiga pilihan.
                <br className={styles.mobileBreak} /> Banyak cerita{" "}
                <em>kebaikan.</em>
              </>
            )}
          </h2>
        </div>
        <Link href="/shop" className="text-link">
          Lihat semua produk
          <Icon name="arrow" size={18} />
        </Link>
      </div>
      <div className={`${styles.grid} ${relatedTo ? styles.related : ""}`}>
        {list.map((product, index) => (
          <ProductCard key={product.id} product={product} index={index} />
        ))}
      </div>
    </section>
  );
}
