"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { NavigationLink as Link } from "@/components/ui/navigation-progress";
import { ArrowLeft, ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LoadingStatus } from "@/components/ui/loading-indicator";
import type { CartRow } from "@/lib/commerce/cart-client";
import { cartRows, readCart, saveCart, useCart } from "@/lib/commerce/cart-client";
import type { CatalogProduct, Locale } from "@/lib/commerce/types";
import { localPath, money } from "@/lib/commerce/ui";
import { Notice } from "./Fields";
import styles from "./Commerce.module.css";

export type CartPageProps = { catalog: CatalogProduct[]; locale: Locale };

export function CartLoading({ locale }: { locale: Locale }) {
  return <LoadingStatus label={locale === "en" ? "Loading your cart…" : "Memuat keranjang…"} />;
}

export function EmptyCart({ locale }: { locale: Locale }) {
  const en = locale === "en";
  return <Card className={styles.empty}>
    <span className={styles.bagIcon}><ShoppingBag size={30} aria-hidden /></span>
    <h2>{en ? "Your cart is empty" : "Keranjang masih kosong"}</h2>
    <p>{en ? "Explore the collection and add a product to get started." : "Jelajahi koleksi Tallownara dan tambahkan produk pilihanmu."}</p>
    <Button asChild><Link href={localPath(locale, "/shop")}>{en ? "Browse products" : "Jelajahi produk"}<ArrowRight size={17} /></Link></Button>
  </Card>;
}

export function CartLines({ rows, locale, editable = false }: { rows: CartRow[]; locale: Locale; editable?: boolean }) {
  const en = locale === "en";
  function change(id: string, quantity: number) {
    saveCart(readCart().map((item) => item.id === id ? { ...item, quantity } : item));
  }
  return <ul className={styles.cartList}>
    {rows.map(({ id, quantity, variant }) => {
      const product = variant?.product;
      const maximum = Math.min(30, variant?.available ?? 0);
      const href = product && localPath(locale, "/products/" + product.slug);
      return <li className={styles.cartLine} key={id}>
        <div className={styles.lineBody}>
          <div className={styles.thumb + " " + (product?.color ?? "")}>
            {product?.image ? <Image src={product.image} width={96} height={96} alt="" /> : <ShoppingBag aria-hidden />}
          </div>
          <div className={styles.lineInfo}>
            <strong>{product && href ? <Link href={href}>{product.name}</Link> : en ? "Unavailable product" : "Produk tidak tersedia"}</strong>
            <span>{variant?.label}{!editable && (en ? " · Qty " : " · Jumlah ") + quantity}</span>
            {editable && variant && <span>{money(variant.price, locale)} / {en ? "item" : "produk"}</span>}
          </div>
          {editable && variant && <b className={styles.linePrice}>{money(variant.price * quantity, locale)}</b>}
        </div>
        {editable && <div className={styles.lineActions}>
          {maximum > 0 && <div className={styles.stepper} role="group" aria-label={(en ? "Quantity for " : "Jumlah ") + product?.name}>
            <Button type="button" variant="ghost" aria-label={en ? "Decrease quantity" : "Kurangi jumlah"} disabled={quantity <= 1}
              onClick={() => change(id, Math.min(quantity - 1, maximum))}><Minus size={15} /></Button>
            <span aria-live="polite">{quantity}</span>
            <Button type="button" variant="ghost" aria-label={en ? "Increase quantity" : "Tambah jumlah"} disabled={quantity >= maximum}
              onClick={() => change(id, quantity + 1)}><Plus size={15} /></Button>
          </div>}
          <Button type="button" variant="link" onClick={() => saveCart(readCart().filter((item) => item.id !== id))}>
            <Trash2 size={15} aria-hidden />{en ? "Remove" : "Hapus"}
          </Button>
        </div>}
        {quantity > maximum && <Notice>{maximum > 0
          ? (en ? "Available quantity: " : "Stok tersedia: ") + maximum
          : (en ? "Remove this item to continue." : "Hapus produk ini untuk melanjutkan.")}</Notice>}
      </li>;
    })}
  </ul>;
}

export function Summary({ rows, locale, shipping, quotedSubtotal, showItems, children }: {
  rows: CartRow[]; locale: Locale; shipping?: number; quotedSubtotal?: number; showItems?: boolean; children?: ReactNode;
}) {
  const en = locale === "en";
  const subtotal = quotedSubtotal ?? rows.reduce((sum, row) => sum + (row.variant?.price ?? 0) * row.quantity, 0);
  const count = rows.reduce((sum, row) => sum + row.quantity, 0);
  return <aside className={styles.summary}>
    <Card className={styles.surface}>
      <h2>{en ? "Order summary" : "Ringkasan belanja"}</h2>
      {showItems && <CartLines rows={rows} locale={locale} />}
      <dl className={styles.totals}>
        <div><dt>Subtotal ({count} {en ? "items" : "produk"})</dt><dd>{money(subtotal, locale)}</dd></div>
        <div><dt>{en ? "Shipping" : "Ongkir"}</dt><dd>{shipping === undefined ? (showItems ? (en ? "Select a courier" : "Pilih kurir") : (en ? "Calculated at checkout" : "Dihitung saat checkout")) : money(shipping, locale)}</dd></div>
        <div className={styles.grandTotal}><dt>{shipping === undefined ? (en ? "Before shipping" : "Total sebelum ongkir") : (en ? "Order total" : "Total pembayaran")}</dt><dd>{money(subtotal + (shipping ?? 0), locale)}</dd></div>
      </dl>
      {children}
    </Card>
  </aside>;
}

export function Cart({ catalog, locale }: CartPageProps) {
  const en = locale === "en";
  const { items, ready } = useCart();
  const rows = cartRows(catalog, items);
  if (!ready) return <CartLoading locale={locale} />;
  if (!rows.length) return <EmptyCart locale={locale} />;
  const available = rows.every(({ quantity, variant }) => (variant?.available ?? 0) >= quantity);
  return <div className={styles.purchaseGrid}>
    <Card className={styles.surface}>
      <h2>{en ? "Your products" : "Produk pilihanmu"}</h2>
      <CartLines rows={rows} locale={locale} editable />
      <div><Button asChild variant="link"><Link href={localPath(locale, "/shop")}><ArrowLeft size={16} />{en ? "Continue shopping" : "Lanjut belanja"}</Link></Button></div>
    </Card>
    <Summary rows={rows} locale={locale}>
      {available ? <>
        <p className={styles.help}>{en ? "Checkout requires an account. You can sign in or create one in the next step." : "Checkout memerlukan akun. Anda bisa masuk atau daftar pada langkah berikutnya."}</p>
        <Button asChild><Link href={localPath(locale, "/checkout")}>{en ? "Continue to checkout" : "Lanjut ke checkout"}<ArrowRight size={16} /></Link></Button>
      </>
        : <Notice>{en ? "Update the unavailable items to continue." : "Sesuaikan produk yang tidak tersedia untuk melanjutkan."}</Notice>}
    </Summary>
  </div>;
}
