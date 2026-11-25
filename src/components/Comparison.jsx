"use client";
import { useState } from "react";
import Link from "next/link";
import { products, comparisonRows } from "../data/products";
import Icon from "./Icon";
import styles from "./Explore.module.css";

const comparisonSlots = ["first", "second"];

function value(product, field) {
  return Array.isArray(product[field])
    ? product[field].join(", ")
    : product[field];
}

export default function Comparison() {
  const [pair, setPair] = useState([products[0].id, products[1].id]);
  return (
    <section
      className={`container ${styles.compare}`}
      aria-labelledby="compare-title"
    >
      <div className={styles.compareHeading}>
        <div>
          <span className="eyebrow">TEMUKAN TEMAN RUTINITASMU</span>
          <h2 id="compare-title">
            Yang mana untuk <em>kamu?</em>
          </h2>
        </div>
        <p>
          Kenali perbedaannya.
          <br />
          Pilih sesuai kebutuhan perawatanmu.
        </p>
      </div>
      <div className={styles.desktopComparison}>
        <table>
          <caption className="visually-hidden">
            Perbandingan tiga produk Tallownara
          </caption>
          <thead>
            <tr>
              <th scope="col">Kenali produknya</th>
              {products.map((p) => (
                <th scope="col" key={p.id}>
                  {p.shortName}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {comparisonRows.map((row) => (
              <tr key={row.field}>
                <th scope="row">{row.label}</th>
                {products.map((p) => (
                  <td key={p.id}>{value(p, row.field)}</td>
                ))}
              </tr>
            ))}
            <tr>
              <th scope="row">
                <span className="visually-hidden">Detail produk</span>
              </th>
              {products.map((p) => (
                <td key={p.id}>
                  <Link className="text-link" href={`/products/${p.slug}`}>
                    Lihat detail
                    <Icon name="arrow" size={15} />
                    <span className="visually-hidden"> {p.name}</span>
                  </Link>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <div className={styles.mobileComparison}>
        <div className={styles.pairSelectors}>
          {comparisonSlots.map((slot, index) => (
            <div key={slot}>
              <label htmlFor={`compare-${index}`} className="sr-label">
                Produk {index + 1}
              </label>
              <select
                id={`compare-${index}`}
                value={pair[index]}
                onChange={(e) =>
                  setPair(
                    pair.map((id, i) => (i === index ? e.target.value : id)),
                  )
                }
              >
                {products.map((p) => (
                  <option
                    key={p.id}
                    value={p.id}
                    disabled={pair[1 - index] === p.id}
                  >
                    {p.shortName}
                  </option>
                ))}
              </select>
              <h3>{products.find((p) => p.id === pair[index]).shortName}</h3>
            </div>
          ))}
        </div>
        <dl className={styles.mobileRows} aria-live="polite" aria-atomic="true">
          {comparisonRows.map((row) => (
            <div key={row.field}>
              <dt>{row.label}</dt>
              {comparisonSlots.map((slot, index) => (
                <dd key={slot}>
                  {value(
                    products.find((p) => p.id === pair[index]),
                    row.field,
                  )}
                </dd>
              ))}
            </div>
          ))}
        </dl>
        <div className={styles.pairLinks}>
          {pair.map((id) => {
            const p = products.find((product) => product.id === id);
            return (
              <Link key={id} className="text-link" href={`/products/${p.slug}`}>
                Lihat detail
                <Icon name="arrow" size={14} />
                <span className="visually-hidden"> {p.name}</span>
              </Link>
            );
          })}
        </div>
      </div>
      <noscript>
        <p className="no-js-copy">
          Untuk melihat seluruh pilihan,{" "}
          <Link href="/shop" className="text-link">
            jelajahi ketiga produk
          </Link>
          .
        </p>
      </noscript>
    </section>
  );
}
