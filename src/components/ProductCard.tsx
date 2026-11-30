import type { CatalogProduct, Locale } from "../lib/commerce/types";
import Image from "next/image";
import Link from "next/link";
import { localPath, money } from "../lib/commerce/ui";
import Icon from "./Icon";
import Botanical from "./Botanical";
import styles from "./Products.module.css";

export default function ProductCard({ product, index = 0, locale = "id" }: { product: CatalogProduct; index?: number; locale?: Locale }) {
  const en = locale === "en";
  const href = localPath(locale, "/products/" + product.slug);
  const prices = product.variants?.filter(({ available }) => available > 0).map(({ price }) => price);
  const price = prices?.length ? Math.min(...prices) : null;
  return (
    <article
      className={styles.card}
      data-category={product.category}
      data-product={product.id}
    >
      <Link
        href={href}
        className={`${styles.cardVisual} ${product.color}`}
        aria-label={(en ? "Explore " : "Kenali ") + product.name}
      >
        <span className={styles.cardIndex}>
          0{index + 1} / {product.category}
        </span>
        <span className={styles.cardLabel}>{product.label}</span>
        <Botanical
          name={
            product.id === "calendula"
              ? "calendula"
              : product.id === "soap"
                ? "sprig"
                : "olive"
          }
          className={styles.cardBotanical}
          sizes="(max-width:600px) 160px, 180px"
        />
        {product.category === "Balm" && (
          <Botanical
            name="tallow"
            className={styles.cardTexture}
            sizes="120px"
          />
        )}
        <Image
          src={product.image}
          alt={product.imageAlt}
          width={480}
          height={480}
          sizes={
            product.id === "soap"
              ? "(max-width: 600px) 40vw, 150px"
              : "(max-width: 600px) 62vw, (max-width: 750px) 30vw, 260px"
          }
          className={product.id === "soap" ? styles.cardBottle : styles.cardJar}
        />
        <span className={styles.cardArrow}>
          <Icon name="diagonal" size={20} />
        </span>
      </Link>
      <div className={styles.cardInfo}>
        <h3>
          <Link href={href}>{product.name}</Link>
        </h3>
        <p>{product.description}</p>
        {price !== null && <strong>{en ? "From " : "Mulai "} {money(price, locale)}</strong>}
        <Link href={href} className="text-link">
          {en ? "View product" : "Kenali produknya"}
          <Icon name="arrow" size={16} />
          <span className="visually-hidden">: {product.name}</span>
        </Link>
      </div>
    </article>
  );
}
