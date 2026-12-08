"use client";

import { useState } from "react";
import { NavigationLink as Link } from "@/components/ui/navigation-progress";
import { ArrowRight, Check, ShoppingBag } from "lucide-react";
import type { CatalogProduct, CatalogVariant, Locale } from "@/lib/commerce/types";
import { addToCart } from "@/lib/commerce/cart-client";
import { localPath, money } from "@/lib/commerce/ui";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/native-select";
import { Field, Notice } from "./Fields";
import styles from "./Commerce.module.css";

function AddAction({ variant, quantity, locale, compact = false }: {
  variant: CatalogVariant; quantity: number; locale: Locale; compact?: boolean;
}) {
  const en = locale === "en";
  const [result, setResult] = useState<"idle" | "added" | "limit">("idle");
  const cart = localPath(locale, "/cart");
  return <div className={styles.addAction}>
    {compact && result === "added"
      ? <Button variant="outline" asChild><Link href={cart}><Check size={16} />{en ? "View cart" : "Lihat keranjang"}<ArrowRight size={16} /></Link></Button>
      : <Button type="button" onClick={() => setResult(addToCart(variant, quantity) ? "added" : "limit")}>
        <ShoppingBag size={16} aria-hidden />{en ? "Add to cart" : "Tambah ke keranjang"}
      </Button>}
    <span role="status" className={compact || result !== "added" ? "visually-hidden" : styles.feedback}>
      {result === "added" && (en ? "Added to your cart." : "Produk ditambahkan ke keranjang.")}
    </span>
    {!compact && result === "added" && <Button asChild variant="link"><Link href={cart}>{en ? "View cart" : "Lihat keranjang"}<ArrowRight size={15} /></Link></Button>}
    {result === "limit" && <Notice>{en ? "The available quantity or cart limit has been reached." : "Jumlah mencapai batas stok atau kapasitas keranjang."}{" "}
      <Link href={cart}>{en ? "Review cart" : "Periksa keranjang"}</Link></Notice>}
  </div>;
}

export function ProductCardAction({ product, locale }: { product: CatalogProduct; locale: Locale }) {
  const en = locale === "en";
  const options = product.variants.filter((variant) => variant.available > 0);
  if (options.length === 1) return <AddAction variant={options[0]} quantity={1} locale={locale} compact />;
  return <Button asChild variant={options.length ? "default" : "outline"}>
    <Link href={localPath(locale, "/products/" + product.slug) + (options.length ? "#beli-produk" : "")}>
      {options.length ? (en ? "Choose variant" : "Pilih varian") : (en ? "Product details" : "Lihat detail")}<ArrowRight size={16} />
    </Link>
  </Button>;
}

export function BuyProduct({ product, locale }: { product: CatalogProduct; locale: Locale }) {
  const en = locale === "en";
  const options = product.variants.filter((variant) => variant.available > 0);
  const [id, setId] = useState(options[0]?.id);
  const [quantity, setQuantity] = useState(1);
  const variant = options.find((item) => item.id === id) ?? options[0];
  if (!variant) return <p className={styles.badge}>
    {product.variants.length ? (en ? "Out of stock" : "Stok habis")
      : (en ? "Unavailable for online purchase" : "Belum tersedia untuk pembelian online")}
  </p>;

  return <section className={styles.buyBox} aria-label={en ? "Buy product" : "Beli produk"}>
    <div className={styles.buyPrice}><strong>{money(variant.price, locale)}</strong><span>{en ? "per item" : "per produk"}</span></div>
    <div className={styles.buyFields}>
      <Field label={en ? "Variant" : "Varian"}>
        <NativeSelect value={variant.id} onChange={(event) => { setId(event.target.value); setQuantity(1); }}>
          {product.variants.map((item) => <option key={item.id} value={item.id} disabled={item.available < 1}>
            {item.label}{item.available < 1 && (en ? " · Out of stock" : " · Stok habis")}
          </option>)}
        </NativeSelect>
      </Field>
      <Field label={en ? "Quantity" : "Jumlah"}>
        <NativeSelect value={quantity} onChange={(event) => setQuantity(Number(event.target.value))}>
          {Array.from({ length: Math.min(30, variant.available) }, (_, i) => <option key={i + 1}>{i + 1}</option>)}
        </NativeSelect>
      </Field>
    </div>
    <AddAction key={variant.id + "-" + quantity} variant={variant} quantity={quantity} locale={locale} />
  </section>;
}
