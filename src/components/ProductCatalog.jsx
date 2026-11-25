"use client";
import { useState } from "react";
import { products } from "../data/products";
import ProductCard from "./ProductCard";
import styles from "./Products.module.css";

export default function ProductCatalog() {
  const [category, setCategory] = useState("Semua");
  const filtered = products.filter(
    (p) => category === "Semua" || p.category === category,
  );
  return (
    <section className={styles.catalog} aria-labelledby="catalog-title">
      <h2 id="catalog-title" className="visually-hidden">
        Katalog produk Tallownara
      </h2>
      <div className={styles.filterRow}>
        <div
          role="group"
          aria-label="Filter kategori produk"
          className={styles.filters}
        >
          {["Semua", "Balm", "Sabun"].map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              aria-pressed={c === category}
              aria-controls="product-results"
            >
              {c}
              <span>
                {c === "Semua"
                  ? products.length
                  : products.filter((p) => p.category === c).length}
              </span>
            </button>
          ))}
        </div>
        <p aria-live="polite">{filtered.length} produk untuk dijelajahi</p>
      </div>
      <div id="product-results" className={styles.grid}>
        {filtered.map((p) => (
          <ProductCard key={p.id} product={p} index={products.indexOf(p)} />
        ))}
      </div>
    </section>
  );
}
