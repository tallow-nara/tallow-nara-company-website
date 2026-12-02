"use client";

import type { FormEvent } from "react";
import type { CartItem, CatalogProduct, CatalogVariant, Destination, Locale, OrderInput, PaymentMethod, Quote } from "../../lib/commerce/types";
import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ApiError, api, errorLabel, localPath, money, paymentLabel } from "../../lib/commerce/ui";
import { pendingCheckout } from "../../lib/commerce/validation";
import { Field, Notice } from "./Fields";
import { AdminField, AdminNotice } from "@/components/admin/admin-controls";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import styles from "./Commerce.module.css";

const cartKey = "tallownara-cart";
const cartEvent = "tallownara-cart-change";
const pendingCheckoutKey = "tallownara-pending-checkout";

function readPendingCheckout() {
  const stored = sessionStorage.getItem(pendingCheckoutKey);
  if (!stored) return null;
  try {
    const parsed: unknown = JSON.parse(stored);
    const result = pendingCheckout.safeParse(parsed);
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}
function readCart() {
  return localStorage.getItem(cartKey) || "[]";
}
function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(cartEvent, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(cartEvent, listener);
  };
}
function isCartItem(entry: unknown): entry is CartItem {
  if (!entry || typeof entry !== "object" || !("id" in entry) || !("quantity" in entry)) return false;
  return typeof entry.id === "string" && typeof entry.quantity === "number" &&
    Number.isInteger(entry.quantity) && entry.quantity > 0 && entry.quantity <= 30;
}

function parseCart(raw: string): CartItem[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isCartItem) : [];
  } catch {
    return [];
  }
}
function saveCart(entries: CartItem[]) {
  localStorage.setItem(cartKey, JSON.stringify(entries));
  window.dispatchEvent(new Event(cartEvent));
}
function useCart() {
  return parseCart(useSyncExternalStore(subscribe, readCart, () => "[]"));
}

export function BuyProduct({ product, locale }: { product: CatalogProduct; locale: Locale }) {
  const en = locale === "en";
  const options = product.variants.filter((variant) => variant.available > 0);
  const [variantId, setVariantId] = useState(options[0]?.id);
  const variant = options.find((entry) => entry.id === variantId) ?? options[0];
  const [message, setMessage] = useState("");
  if (!options.length) {
    return product.variants.length ? <p className={styles.badge}>{en ? "Out of stock" : "Stok habis"}</p> : null;
  }

  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!variant) return;
    const cart = parseCart(readCart());
    const previous = cart.find((item) => item.id === variant.id);
    const quantity = Number(new FormData(event.currentTarget).get("quantity"));
    const next = (previous?.quantity ?? 0) + quantity;
    if (next > Math.min(30, variant.available) || (!previous && cart.length >= 30)) {
      setMessage(en ? "This quantity cannot be added. Check your cart." : "Jumlah ini tidak dapat ditambahkan. Periksa keranjang.");
      return;
    }
    saveCart([...cart.filter((item) => item.id !== variant.id), { id: variant.id, quantity: next }]);
    setMessage(en ? "Added to your cart." : "Ditambahkan ke keranjang.");
  }

  return <form onSubmit={add} className={styles.form}>
    <Field label={en ? "Variant" : "Varian"}>
      <select value={variant.id} onChange={(event) => { setVariantId(event.target.value); setMessage(""); }}>
        {options.map((item) => <option key={item.id} value={item.id}>{item.label} · {money(item.price, locale)}</option>)}
      </select>
    </Field>
    <Field label={en ? "Quantity" : "Jumlah"}>
      <input type="number" min="1" max={Math.min(30, variant.available)} name="quantity" key={variant.id} defaultValue="1" required />
    </Field>
    <div className={styles.row}>
      <button className="button">{en ? "Add to cart" : "Tambah ke keranjang"}</button>
      <Link className="text-link" href={localPath(locale, "/cart")}>{en ? "View cart" : "Lihat keranjang"}</Link>
    </div>
    <p aria-live="polite">{message}</p>
  </form>;
}

type CartPageProps = { catalog: CatalogProduct[]; locale: Locale };
type CartRow = CartItem & { variant?: CatalogVariant & { product: string; slug: string } };

function cartRows(catalog: CatalogProduct[], cart: CartItem[]): CartRow[] {
  const variants = new Map(catalog.flatMap((product) =>
    product.variants.map((variant) => [variant.id, { ...variant, product: product.name, slug: product.slug }])));
  return cart.map((row) => ({ ...row, variant: variants.get(row.id) }));
}

function Lines({ rows, locale, editable }: { rows: CartRow[]; locale: Locale; editable?: boolean }) {
  const en = locale === "en";
  const subtotal = rows.reduce((sum, { quantity, variant }) => sum + quantity * (variant?.price ?? 0), 0);
  return <div className={styles.stack}>
    {rows.map(({ id, quantity, variant }) => <div key={id} className={styles.stack}>
      <div className={styles.row}>
        <strong>{variant ? <Link href={localPath(locale, "/products/" + variant.slug)}>{variant.product} · {variant.label}</Link> :
          en ? "Unavailable item" : "Produk tidak tersedia"}</strong>
        <span>{variant && money(variant.price * quantity, locale)}</span>
      </div>
      {(!variant || variant.available < quantity) && <Notice>{en ? "This quantity is unavailable." : "Jumlah ini tidak tersedia."}</Notice>}
      {editable ? <div className={styles.row}>
        {variant && variant.available > 0 && <Field label={en ? "Quantity" : "Jumlah"}>
          <select value={quantity} onChange={(event) => saveCart(parseCart(readCart()).map((row) =>
            row.id === id ? { id, quantity: Number(event.target.value) } : row))}>
            {quantity > Math.min(30, variant.available) && <option value={quantity} disabled>{quantity}</option>}
            {Array.from({ length: Math.min(30, variant.available) }, (_, index) => index + 1).map((amount) =>
              <option key={amount}>{amount}</option>)}
          </select>
        </Field>}
        <button type="button" className="text-link" onClick={() => saveCart(parseCart(readCart()).filter((row) => row.id !== id))}>
          {en ? "Remove" : "Hapus"}
        </button>
      </div> : <span>{en ? "Quantity" : "Jumlah"} {quantity}</span>}
      <hr className={styles.divider} />
    </div>)}
    <strong>Subtotal · {money(subtotal, locale)}</strong>
  </div>;
}

export function Cart({ catalog, locale }: CartPageProps) {
  const en = locale === "en";
  const rows = cartRows(catalog, useCart());
  if (!rows.length) return <p>{en ? "Your cart is empty." : "Keranjang Anda kosong."}{" "}
    <Link className="text-link" href={localPath(locale, "/shop")}>{en ? "Browse products" : "Lihat produk"}</Link>
  </p>;

  return <div className={styles.panel + " " + styles.stack}>
    <Lines rows={rows} locale={locale} editable />
    {rows.every(({ variant, quantity }) => (variant?.available ?? 0) >= quantity) &&
      <div><Link className="button" href={localPath(locale, "/checkout")}>{en ? "Go to checkout" : "Lanjut ke checkout"}</Link></div>}
  </div>;
}

export function DestinationSearch({ locale, onSelect, selected, admin = false }: {
  admin?: boolean;
  locale: Locale;
  onSelect: (destination: Destination) => void;
  selected: Pick<Destination, "id" | "label"> | null;
}) {
  const en = locale === "en";
  const [results, setResults] = useState<Destination[] | null>(null);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setResults(null);
    try {
      setResults(await api<Destination[]>("shipping/destinations?q=" + encodeURIComponent(query.trim())));
    } catch (failure) {
      setError(errorLabel(failure, locale));
    } finally {
      setBusy(false);
    }
  }
  const FormField = admin ? AdminField : Field;
  const FormInput = admin ? Input : "input";
  const FormNotice = admin ? AdminNotice : Notice;
  const Action = admin ? Button : "button";
  const Selected = admin ? Badge : "p";
  return <div className={styles.stack}>
    <form className={styles.form} onSubmit={search}>
      <FormField label={en ? "District, town, or postal code" : "Kecamatan, kota, atau kode pos"}>
        <FormInput value={query} onChange={(event) => { setQuery(event.target.value); setResults(null); }}
          minLength={3} maxLength={100} required disabled={busy} />
      </FormField>
      <div><Action type="submit" {...(admin ? { variant: "outline" as const } : { className: "button button-secondary" })} disabled={busy}>
        {busy ? (en ? "Searching…" : "Mencari…") : (en ? "Find destination" : "Cari lokasi")}
      </Action></div>
    </form>
    <FormNotice>{error}</FormNotice>
    {results && <div className={styles.stack}>
      {results.length === 0 && <p role="status">{en ? "No matching locations." : "Lokasi tidak ditemukan."}</p>}
      {results.map((item) => <Action type="button" key={item.id} {...(admin ? { variant: "outline" as const, className: "h-auto justify-start whitespace-normal text-left" } : { className: "text-link" })}
        aria-pressed={selected?.id === item.id} onClick={() => { onSelect(item); setResults(null); }}>{item.label}</Action>)}
    </div>}
    {selected && <Selected {...(admin ? { variant: "secondary" as const } : { className: styles.badge })}>{selected.label}</Selected>}
  </div>;
}

export function Checkout({ catalog, locale, phone = "" }: CartPageProps & { phone?: string }) {
  const en = locale === "en";
  const cart = useCart();
  const rows = cartRows(catalog, cart);
  const [destination, setDestination] = useState<Destination | null>(null);
  const [quote, setQuote] = useState<(Quote & { fingerprint: string; destination: number }) | null>(null);
  const [rateId, setRateId] = useState("");
  const [method, setMethod] = useState<PaymentMethod | "">("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const fingerprint = JSON.stringify(cart);
  const currentQuote = quote?.fingerprint === fingerprint && quote?.destination === destination?.id ? quote : null;
  const rate = currentQuote?.options.find(({ id }) => id === rateId);

  function displayQuote(data: Quote, cartFingerprint: string, destinationId: number) {
    setQuote({ ...data, fingerprint: cartFingerprint, destination: destinationId });
    setRateId(data.options[0]?.id ?? "");
    setMethod((previous) => previous && data.methods.includes(previous) ? previous : "");
  }

  async function review() {
    if (!destination) return;
    setBusy(true);
    setError("");
    setQuote(null);
    try {
      displayQuote(await api<Quote>("shipping/quote", { items: cart, destination: destination.id }), fingerprint, destination.id);
    } catch (failure) {
      setError(errorLabel(failure, locale));
    } finally {
      setBusy(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!rate || !method || busy || !currentQuote || !destination) return;
    const form = new FormData(event.currentTarget);
    const payload = {
      items: cart, destination, locale, method, rate_id: rate.id, shipping_cost: rate.cost,
      subtotal: currentQuote.subtotal,
      recipient: {
        name: String(form.get("name") ?? ""),
        phone: String(form.get("phone") ?? ""),
        address: String(form.get("address") ?? ""),
        note: String(form.get("note") ?? ""),
      },
    } satisfies Omit<OrderInput, "request_id">;
    setBusy(true);
    setError("");
    try {
      const key = JSON.stringify(payload);
      const stored = readPendingCheckout();
      const requestId = stored?.key === key ? stored.id : crypto.randomUUID();
      sessionStorage.setItem(pendingCheckoutKey, JSON.stringify({ key, id: requestId }));
      const saved = await api<{ id: string }>("orders", { ...payload, request_id: requestId });
      const consumed = new Map(cart.map((item) => [item.id, item.quantity]));
      saveCart(parseCart(readCart()).flatMap(({ id, quantity }) => {
        const remaining = quantity - (consumed.get(id) ?? 0);
        return remaining > 0 ? [{ id, quantity: remaining }] : [];
      }));
      sessionStorage.removeItem(pendingCheckoutKey);
      window.location.assign(localPath(locale, "/account/orders/" + saved.id));
    } catch (failure) {
      setError(errorLabel(failure, locale));
      if (failure instanceof ApiError && failure.quote) displayQuote(failure.quote, fingerprint, destination.id);
      else if (failure instanceof ApiError && failure.message === "quote_changed") setQuote(null);
      setBusy(false);
    }
  }

  if (!rows.length || rows.some(({ variant, quantity }) => !((variant?.available ?? 0) >= quantity))) {
    return <Link className="button" href={localPath(locale, "/cart")}>{en ? "Review cart" : "Periksa keranjang"}</Link>;
  }

  return <div className={styles.grid}>
    <div className={styles.panel + " " + styles.stack}>
      <h2>{en ? "Shipping destination" : "Tujuan pengiriman"}</h2>
      <DestinationSearch locale={locale} selected={destination} onSelect={(item) => {
        setDestination(item); setQuote(null); setError("");
      }} />
      <div><button type="button" className="button button-secondary" onClick={review} disabled={!destination || busy}>
        {busy ? (en ? "Calculating…" : "Menghitung…") : (en ? "Calculate shipping" : "Hitung ongkir")}
      </button></div>
      <form className={styles.form} onSubmit={submit}>
        {currentQuote && <fieldset className={styles.shippingOptions}>
          <legend>{en ? "Choose a courier service" : "Pilih layanan kurir"}</legend>
          {currentQuote.options.length === 0
            ? <Notice>{en ? "No service is available for this destination." : "Layanan kurir tidak tersedia untuk tujuan ini."}</Notice>
            : currentQuote.options.map((option) => <label key={option.id} className={styles.shippingOption}>
              <input type="radio" name="shipping_rate" value={option.id} checked={rateId === option.id}
                onChange={() => setRateId(option.id)} />
              <span><strong>{option.courier.toUpperCase()} {option.service}</strong>
                {option.etd && <span className={styles.shippingEta}>{en ? "Estimated delivery" : "Estimasi pengiriman"}: {option.etd}</span>}
              </span>
              <strong>{money(option.cost, locale)}</strong>
            </label>)}
        </fieldset>}
        <h2>{en ? "Recipient" : "Penerima"}</h2>
        <Field label={en ? "Full name" : "Nama lengkap"}><input name="name" autoComplete="shipping name" maxLength={100} required /></Field>
        <Field label={en ? "Phone number" : "Nomor telepon"}><input type="tel" name="phone" defaultValue={phone}
          autoComplete="shipping tel" maxLength={25} required /></Field>
        <Field label={en ? "Full street address" : "Alamat lengkap"}><textarea name="address" autoComplete="shipping street-address" maxLength={500} required /></Field>
        <Field label={en ? "Delivery notes (optional)" : "Catatan pengiriman (opsional)"}><input name="note" maxLength={250} /></Field>
        {currentQuote && <>
          <Field label={en ? "Payment method" : "Metode pembayaran"}>
            <select value={method} onChange={(event) => setMethod(currentQuote.methods.find((method) => method === event.target.value) ?? "")} required>
              <option value="">{en ? "Choose a payment method" : "Pilih metode pembayaran"}</option>
              {currentQuote.methods.map((item) => <option key={item} value={item}>{paymentLabel(item, locale)}</option>)}
            </select>
          </Field>
          {currentQuote.methods.length === 0 && <Notice>{en ? "The store has not enabled payments yet." : "Toko belum mengaktifkan pembayaran."}</Notice>}
        </>}
        <Notice>{error}</Notice>
        <div><button className="button" disabled={busy || !rate || !method}>
          {busy ? (en ? "Please wait…" : "Mohon tunggu…") : (en ? "Place order" : "Buat pesanan")}
        </button></div>
      </form>
    </div>
    <div className={styles.panel + " " + styles.stack}>
      <h2>{en ? "Order summary" : "Ringkasan pesanan"}</h2>
      <Lines rows={rows} locale={locale} />
      {currentQuote && rate && <>
        {currentQuote.subtotal !== rows.reduce((sum, { variant, quantity }) => sum + (variant?.price ?? 0) * quantity, 0) &&
          <span>{en ? "Updated subtotal" : "Subtotal terbaru"} · {money(currentQuote.subtotal, locale)}</span>}
        <span>{en ? "Shipping" : "Ongkir"} · {money(rate.cost, locale)}</span>
        <strong>Total · {money(currentQuote.subtotal + rate.cost, locale)}</strong>
      </>}
    </div>
  </div>;
}
