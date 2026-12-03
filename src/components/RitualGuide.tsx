"use client";
import type { Product, Locale } from "../lib/commerce/types";
import { useState } from "react";
import Image from "next/image";
import Botanical from "./Botanical";
import styles from "./Explore.module.css";

export default function RitualGuide({ products, locale = "id" }: { products: Product[]; locale?: Locale }) {
  const en = locale === "en";
  const [selected, setSelected] = useState("");
  const product = products.find((item) => item.id === selected) ?? products[0];
  if (!product) return null;
  return (
    <section
      className={`container section ${styles.ritual}`}
      aria-labelledby="ritual-title"
    >
      <div className={styles.ritualArt}>
        <div className={`${styles.ritualPaper} ${product.color}`}>
          <span>
            {en ? "Take a moment" : "Pelan-pelan,"}
            <br />
            {en ? "for yourself." : "rawat dirimu."}
          </span>
          <Image
            key={product.id}
            src={product.image}
            alt={product.imageAlt}
            width={460}
            height={460}
            sizes="(max-width:700px) 240px, 350px"
          />
          <Botanical name="flower" className={styles.ritualFlower} />
          <div className={styles.ritualLabel}>{product.shortName || product.name}</div>
        </div>
      </div>
      <div className={styles.ritualCopy}>
        <span className="eyebrow">{en ? "A LITTLE TIME FOR YOURSELF" : "MOMEN KECIL UNTUK DIRIMU"}</span>
        <h2 id="ritual-title">
          {en ? "Simple steps for" : "Sesederhana"}
          <br />
          <em>{en ? "everyday care." : "merawat dengan cinta."}</em>
        </h2>
        <p>
          {en ? "Start with small steps you can take each day." : "Tak perlu rumit. Mulai dari langkah kecil yang bisa kamu lakukan setiap hari."}
        </p>
        <label htmlFor="ritual-product" className="sr-label">
          {en ? "Guide for" : "Panduan untuk"}
        </label>
        <select
          id="ritual-product"
          value={product.id}
          onChange={(e) => setSelected(e.target.value)}
          className={styles.ritualSelect}
        >
          {products.map((p) => (
            <option value={p.id} key={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <ol className={styles.steps} aria-live="polite" aria-atomic="true">
          {product.steps.map((step, i) => (
            <li key={`${product.id}-${i}`}>
              <span>{i + 1}</span>
              <div>
                {step.title && <h3>{step.title}</h3>}
                <p>{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <noscript>
          <p className="no-js-copy">
            {en ? "See individual product pages for directions." : "Panduan setiap produk juga tersedia di halaman detailnya."}
          </p>
        </noscript>
      </div>
    </section>
  );
}
