import Link from "next/link";
import { ingredients, products } from "../data/products";
import Botanical from "./Botanical";
import Icon from "./Icon";
import styles from "./Explore.module.css";

export default function IngredientExplorer() {
  return (
    <section
      className={`section ${styles.ingredients}`}
      aria-labelledby="ingredients-title"
    >
      <div className="container">
        <div className="section-heading">
          <div>
            <span className="eyebrow">ISI DI BALIK SETIAP KEMASAN</span>
            <h2 id="ingredients-title">
              Kenali bahan,
              <br />
              <em>temukan kebaikannya.</em>
            </h2>
          </div>
          <p>
            Setiap varian punya racikan tersendiri.
            <br />
            Sentuh kartu untuk mengenal bahan pilihan kami.
          </p>
        </div>
        <div className={styles.ingredientGrid}>
          {ingredients.map((item, index) => (
            <details
              key={item.id}
              className={`${styles.ingredient} ${item.color}`}
              name="ingredients"
            >
              <summary>
                <span className={styles.ingredientNumber}>0{index + 1}</span>
                <Botanical name={item.icon} className={styles.ingredientArt} />
                <span className={styles.ingredientTitle}>{item.name}</span>
                <span className={styles.ingredientNote}>{item.note}</span>
                <span className={styles.ingredientPlus}>
                  <Icon name="plus" size={17} />
                </span>
              </summary>
              <div className={styles.ingredientBody}>
                <p>{item.description}</p>
                <span className="eyebrow">ADA DI PRODUK</span>
                {products
                  .filter((p) => p.ingredientIds.includes(item.id))
                  .map((p) => (
                    <Link
                      className="text-link"
                      key={p.id}
                      href={`/products/${p.slug}`}
                    >
                      {p.shortName}
                      <Icon name="arrow" size={15} />
                    </Link>
                  ))}
              </div>
            </details>
          ))}
        </div>
        <p className={styles.ingredientFootnote}>
          Bahan pilihan di atas bukan daftar komposisi lengkap. Kenali lebih
          lanjut pada halaman produk dan label kemasannya.
        </p>
      </div>
    </section>
  );
}
