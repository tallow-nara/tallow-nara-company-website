"use client";
import type { Product, Locale } from "../lib/commerce/types";
import { useState } from "react";
import { NavigationLink as Link } from "@/components/ui/navigation-progress";
import { comparisonRows } from "../data/products";
import { localPath } from "../lib/commerce/ui";
import Icon from "./Icon";
import styles from "./Explore.module.css";

const comparisonSlots = ["first", "second"];

function value(product: Product | undefined, field: (typeof comparisonRows)[number]["field"]) {
  const entry = product?.[field];
  return Array.isArray(entry) ? entry.join(", ") : entry || "—";
}

export default function Comparison({ products, locale = "id" }: { products: Product[]; locale?: Locale }) {
  const en = locale === "en";
  const rows = en ? comparisonRows.map((row, index) => ({ ...row, label: ["Product type", "Texture and use", "Routine", "Featured ingredients"][index] })) : comparisonRows;
  const [selection, setPair] = useState<string[] | null>(null);
  if (products.length < 2) return null;
  const pair = selection?.every((id) => products.some((product) => product.id === id))
    ? selection : [products[0].id, products[1].id];
  const names = new Map(products.map((product) => [product.id, product.shortName || product.name]));
  return (
    <section
      className={`container ${styles.compare}`}
      aria-labelledby="compare-title"
    >
      <div className={styles.compareHeading}>
        <div>
          <span className="eyebrow">{en ? "FIND YOUR ROUTINE" : "TEMUKAN TEMAN RUTINITASMU"}</span>
          <h2 id="compare-title">
            {en ? "Which is right " : "Yang mana untuk "}<em>{en ? "for you?" : "kamu?"}</em>
          </h2>
        </div>
        <p>
          {en ? "See what makes each product different." : "Kenali perbedaannya."}
          <br />
          {en ? "Choose what fits your care routine." : "Pilih sesuai kebutuhan perawatanmu."}
        </p>
      </div>
      <div className={styles.desktopComparison}>
        <table>
          <caption className="visually-hidden">
            {en ? "Compare Tallownara products" : "Perbandingan produk Tallownara"}
          </caption>
          <thead>
            <tr>
              <th scope="col">{en ? "Product details" : "Kenali produknya"}</th>
              {products.map((p) => (
                <th scope="col" key={p.id}>
                  {p.shortName || p.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.field}>
                <th scope="row">{row.label}</th>
                {products.map((p) => (
                  <td key={p.id}>{value(p, row.field)}</td>
                ))}
              </tr>
            ))}
            <tr>
              <th scope="row">
                <span className="visually-hidden">{en ? "Product details" : "Detail produk"}</span>
              </th>
              {products.map((p) => (
                <td key={p.id}>
                  <Link className="text-link" href={localPath(locale, "/products/" + p.slug)}>
                    {en ? "View details" : "Lihat detail"}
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
                {en ? "Product" : "Produk"} {index + 1}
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
                    {p.shortName || p.name}
                  </option>
                ))}
              </select>
              <h3>{names.get(pair[index])}</h3>
            </div>
          ))}
        </div>
        <dl className={styles.mobileRows} aria-live="polite" aria-atomic="true">
          {rows.map((row) => (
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
            if (!p) return null;
            return (
              <Link key={id} className="text-link" href={localPath(locale, "/products/" + p.slug)}>
                {en ? "View details" : "Lihat detail"}
                <Icon name="arrow" size={14} />
                <span className="visually-hidden"> {p.name}</span>
              </Link>
            );
          })}
        </div>
      </div>
      <noscript>
        <p className="no-js-copy">
          {en ? "See all options in the" : "Untuk melihat seluruh pilihan,"}{" "}
          <Link href={localPath(locale, "/shop")} className="text-link">
            {en ? "product catalogue" : "jelajahi katalog produk"}
          </Link>
          .
        </p>
      </noscript>
    </section>
  );
}
