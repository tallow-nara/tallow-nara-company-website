"use client";
import { useState } from "react";
import Image from "next/image";
import { products } from "../data/products";
import Botanical from "./Botanical";
import styles from "./Explore.module.css";

export default function RitualGuide() {
  const [selected, setSelected] = useState(products[0].id);
  const product = products.find((p) => p.id === selected);
  return (
    <section
      className={`container section ${styles.ritual}`}
      aria-labelledby="ritual-title"
    >
      <div className={styles.ritualArt}>
        <div className={`${styles.ritualPaper} ${product.color}`}>
          <span>
            Pelan-pelan,
            <br />
            rawat dirimu.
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
          <div className={styles.ritualLabel}>{product.shortName}</div>
        </div>
      </div>
      <div className={styles.ritualCopy}>
        <span className="eyebrow">MOMEN KECIL UNTUK DIRIMU</span>
        <h2 id="ritual-title">
          Sesederhana
          <br />
          <em>merawat dengan cinta.</em>
        </h2>
        <p>
          Tak perlu rumit. Mulai dari langkah kecil yang bisa kamu lakukan
          setiap hari.
        </p>
        <label htmlFor="ritual-product" className="sr-label">
          Panduan untuk
        </label>
        <select
          id="ritual-product"
          value={selected}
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
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <noscript>
          <p className="no-js-copy">
            Panduan untuk setiap varian juga tersedia di halaman detail
            produknya.
          </p>
        </noscript>
      </div>
    </section>
  );
}
