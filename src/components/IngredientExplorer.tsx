import type { Product, Locale } from "../lib/commerce/types";
import { NavigationLink as Link } from "@/components/ui/navigation-progress";
import { ingredients } from "../data/products";
import { localPath } from "../lib/commerce/ui";
import { englishIngredients } from "../data/products-en";
import Botanical from "./Botanical";
import Icon from "./Icon";
import styles from "./Explore.module.css";

export default function IngredientExplorer({ products, locale = "id" }: { products: Product[]; locale?: Locale }) {
  const en = locale === "en";
  return (
    <section
      className={`section ${styles.ingredients}`}
      aria-labelledby="ingredients-title"
    >
      <div className="container">
        <div className="section-heading">
          <div>
            <span className="eyebrow">{en ? "INSIDE OUR PRODUCTS" : "ISI DI BALIK SETIAP KEMASAN"}</span>
            <h2 id="ingredients-title">
              {en ? "Get to know" : "Kenali bahan,"}
              <br />
              <em>{en ? "our ingredients." : "temukan kebaikannya."}</em>
            </h2>
          </div>
          <p>
            {en ? "Each product has its own blend." : "Setiap varian punya racikan tersendiri."}
            <br />
            {en ? "Open a card to learn about a featured ingredient." : "Sentuh kartu untuk mengenal bahan pilihan kami."}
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
                <span className={styles.ingredientTitle}>{en ? englishIngredients[item.id][0] : item.name}</span>
                <span className={styles.ingredientNote}>{en ? englishIngredients[item.id][1] : item.note}</span>
                <span className={styles.ingredientPlus}>
                  <Icon name="plus" size={17} />
                </span>
              </summary>
              <div className={styles.ingredientBody}>
                <p>{en ? englishIngredients[item.id][2] : item.description}</p>
                <span className="eyebrow">{en ? "FEATURED IN" : "ADA DI PRODUK"}</span>
                {products
                  .filter((p) => p.ingredientIds?.includes(item.id))
                  .map((p) => (
                    <Link
                      className="text-link"
                      key={p.id}
                      href={localPath(locale, "/products/" + p.slug)}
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
          {en ? "See the product pages and packaging for more information and the full ingredient list." : "Kenali bahan pilihan pada halaman produk dan komposisi lengkap pada label kemasan."}
        </p>
      </div>
    </section>
  );
}
