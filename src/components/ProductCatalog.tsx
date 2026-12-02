"use client";
import type { CatalogProduct, Locale } from "../lib/commerce/types";
import { useState } from "react";
import { Button } from "./ui/button";
import ProductCard from "./ProductCard";
import styles from "./Products.module.css";

export default function ProductCatalog({ products, locale = "id" }: { products: CatalogProduct[]; locale?: Locale }) {
  const en = locale === "en";
  const [category, setCategory] = useState("");
  const categories = ["", ...new Set(products.map((product) => product.category).filter(Boolean))];
  const filtered = products.filter((product) => !category || product.category === category);
  return (
    <section className={styles.catalog} aria-labelledby="catalog-title">
      <h2 id="catalog-title" className="visually-hidden">{en ? "Tallownara catalogue" : "Katalog produk Tallownara"}</h2>
      <div className={styles.filterRow}>
        <div role="group" aria-label={en ? "Product categories" : "Filter kategori produk"} className={styles.filters}>
          {categories.map((item) => (
            <Button variant="outline" type="button" key={item} onClick={() => setCategory(item)} aria-pressed={item === category} aria-controls="product-results">
              {item || (en ? "All" : "Semua")}
              <span>{item ? products.filter((product) => product.category === item).length : products.length}</span>
            </Button>
          ))}
        </div>
        <p aria-live="polite">{filtered.length} {en ? "products" : "produk"}</p>
      </div>
      <div id="product-results" className={styles.grid}>
        {filtered.map((product) => <ProductCard key={product.id} product={product} locale={locale} />)}
      </div>
    </section>
  );
}
