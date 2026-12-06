import type { CatalogProduct, Locale } from "../lib/commerce/types";
import Image from "next/image";
import { NavigationLink as Link } from "@/components/ui/navigation-progress";
import { localPath, money } from "../lib/commerce/ui";
import Botanical from "./Botanical";
import { Badge } from "./ui/badge";
import { ProductCardAction } from "./commerce/BuyProduct";
import styles from "./Products.module.css";

export default function ProductCard({ product, locale = "id" }: { product: CatalogProduct; locale?: Locale }) {
  const en = locale === "en";
  const href = localPath(locale, "/products/" + product.slug);
  const available = product.variants.filter((variant) => variant.available > 0);
  const prices = (available.length ? available : product.variants).map((variant) => variant.price);
  const minimum = Math.min(...prices);
  const soldOut = product.variants.length > 0 && !available.length;
  return <article className={styles.card} data-category={product.category} data-product={product.id}>
    <Link href={href} className={`${styles.cardVisual} ${product.color}`} aria-label={product.name}>
      {product.category && <Badge variant="outline" className={styles.category}>{product.category}</Badge>}
      {["calendula", "multifungsi", "soap"].includes(product.id) &&
        <Botanical name={product.id === "calendula" ? "calendula" : product.id === "soap" ? "coconut" : "olive"}
          className={styles.cardBotanical} sizes="135px" />}
      <Image src={product.image} alt={product.imageAlt} width={480} height={480}
        sizes="(max-width: 600px) 60vw, (max-width: 900px) 28vw, 290px" className={styles.package} />
    </Link>
    <div className={styles.cardInfo}>
      <h3><Link href={href}>{product.name}</Link></h3>
      {prices.length > 0 && <div className={styles.price}>
        <strong>{prices.some((price) => price !== minimum) && <small>{en ? "From " : "Mulai "}</small>}{money(minimum, locale)}</strong>
        <span>{soldOut ? (en ? "Out of stock" : "Stok habis") : available.length === 1 ? available[0].label : available.length + (en ? " variants" : " varian")}</span>
      </div>}
      <p>{product.description}</p>
      <div className={styles.purchase}>
        <ProductCardAction product={product} locale={locale} />
      </div>
    </div>
  </article>;
}
