"use client";

import type { FormEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { NavigationLink as Link, useNavigationProgress } from "@/components/ui/navigation-progress";
import { LoadingStatus } from "@/components/ui/loading-indicator";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import type { Destination, OrderInput, PaymentMethod, Quote, SavedShipping } from "@/lib/commerce/types";
import { cartRows, readCart, saveCart, useCart } from "@/lib/commerce/cart-client";
import { ApiError, api, courierLabel, errorLabel, localPath, money, paymentLabel } from "@/lib/commerce/ui";
import { deliveryRecipient, pickupRecipient, pendingCheckout } from "@/lib/commerce/validation";
import { CartLoading, EmptyCart, Summary, type CartPageProps } from "./Cart";
import { DestinationSearch } from "./DestinationSearch";
import { Field, Notice } from "./Fields";
import styles from "./Commerce.module.css";

const pendingKey = "tallownara-pending-checkout";
type Recipient = OrderInput["recipient"];
type CurrentQuote = Quote & { itemsKey: string; destinationId: number | null };

async function checkoutRequestId(payload: Omit<OrderInput, "request_id">) {
  const serialized = JSON.stringify(payload);
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(serialized));
  const key = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
  let id = crypto.randomUUID() as string;
  const previous = sessionStorage.getItem(pendingKey);
  if (previous) {
    try {
      const stored = pendingCheckout.safeParse(JSON.parse(previous));
      if (stored.success && (stored.data.key === key || stored.data.key === serialized)) id = stored.data.id;
    } catch { /* Replace an unreadable pending record. */ }
  }
  sessionStorage.setItem(pendingKey, JSON.stringify({ key, id }));
  return id;
}

export default function Checkout({ catalog, locale, phone = "", name = "", shipping, pickupAddress }: CartPageProps & {
  pickupAddress: string; phone?: string; name?: string; shipping?: SavedShipping | null;
}) {
  const en = locale === "en";
  const router = useRouter();
  const { startNavigation } = useNavigationProgress();
  const { items, ready } = useCart();
  const rows = cartRows(catalog, items);
  const itemsKey = JSON.stringify(items);
  const [destination, setDestination] = useState<Destination | null>(shipping?.destination ?? null);
  const [recipient, setRecipient] = useState<Recipient>(shipping?.recipient ?? { name, phone, address: "", note: "" });
  const [wantsPickup, setWantsPickup] = useState(false);
  const pickup = wantsPickup && !!pickupAddress;
  const destinationId = pickup ? null : destination?.id;
  const [quote, setQuote] = useState<CurrentQuote | null>(null);
  const [rateId, setRateId] = useState("");
  const [method, setMethod] = useState<PaymentMethod | "">("");
  const [stage, setStage] = useState<1 | 2 | 3>(1);
  const [busy, setBusy] = useState<"rates" | "order" | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [completed, setCompleted] = useState(false);
  const submitting = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const current = quote?.itemsKey === itemsKey && quote.destinationId === destinationId ? quote : null;
  const rate = current?.options.find((option) => option.id === rateId);
  const step = current ? stage : 1;
  const lastStep = useRef(step);
  useEffect(() => {
    if (step !== lastStep.current) heading.current?.focus();
    lastStep.current = step;
  }, [step]);

  function updateQuote(data: Quote) {
    if (destinationId === undefined) return;
    setQuote({ ...data, itemsKey, destinationId });
    setRateId(pickup ? "pickup" : "");
    setMethod("");
    setStage(2);
  }

  async function loadRates(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (destinationId === undefined || busy) return;
    const form = event.currentTarget;
    const result = (pickup ? pickupRecipient : deliveryRecipient).safeParse(Object.fromEntries(new FormData(form)));
    if (!result.success) {
      const name = String(result.error.issues[0]?.path[0]);
      const field = form.elements.namedItem(name);
      if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) {
        field.setCustomValidity(name === "phone"
          ? (en ? "Enter a valid phone number, e.g. 081234567890." : "Masukkan nomor telepon yang valid, misalnya 081234567890.")
          : (en ? "Complete this field." : "Lengkapi kolom ini."));
        field.reportValidity();
      }
      return;
    }
    setRecipient(result.data);
    setError(null);
    setBusy("rates");
    try {
      updateQuote(await api<Quote>("shipping/quote", { items, destination: destinationId }));
    } catch (failure) {
      setError(failure);
      if (failure instanceof ApiError && ["stock_unavailable", "pickup_unavailable"].includes(failure.message)) {
        startNavigation(() => router.refresh());
      }
    } finally {
      setBusy(null);
    }
  }

  async function placeOrder() {
    if (submitting.current || step !== 3 || !current || !rate || !method) return;
    if (JSON.stringify(readCart()) !== itemsKey) { setStage(1); setQuote(null); return; }
    submitting.current = true;
    setBusy("order");
    setError(null);
    const payload = { items, destination: pickup ? null : destination, pickup_address: current.pickup_address, locale, method, rate_id: rate.id, shipping_cost: rate.cost, subtotal: current.subtotal, recipient };
    try {
      const requestId = await checkoutRequestId(payload);
      const saved = await api<{ id: string }>("orders", { ...payload, request_id: requestId });
      setCompleted(true);
      const consumed = new Map(items.map((item) => [item.id, item.quantity]));
      saveCart(readCart().flatMap(({ id, quantity }) => {
        const remaining = quantity - (consumed.get(id) ?? 0);
        return remaining > 0 ? [{ id, quantity: remaining }] : [];
      }));
      sessionStorage.removeItem(pendingKey);
      window.location.replace(localPath(locale, "/account/orders/" + saved.id));
    } catch (failure) {
      setError(failure);
      if (failure instanceof ApiError) {
        if (failure.quote) updateQuote(failure.quote);
        else if (["stock_unavailable", "quote_changed", "payment_unavailable", "pickup_unavailable"].includes(failure.message)) {
          setStage(1); setQuote(null);
          startNavigation(() => router.refresh());
        }
      }
      submitting.current = false;
      setBusy(null);
    }
  }

  function editAddress() {
    setStage(1); setQuote(null); setError(null);
  }

  const cartPath = localPath(locale, "/cart");
  const cartLink = <Button asChild variant="link"><Link href={cartPath}><ArrowLeft size={16} />{en ? "Back to cart" : "Kembali ke keranjang"}</Link></Button>;
  if (!ready) return <CartLoading locale={locale} />;
  if (completed) return <LoadingStatus label={en ? "Opening your order…" : "Membuka pesanan Anda…"} />;
  if (!rows.length) return <EmptyCart locale={locale} />;
  if (rows.some(({ quantity, variant }) => (variant?.available ?? 0) < quantity)) return <Card className={styles.surface}>
    <Notice>{en ? "Availability has changed. Update your cart before continuing." : "Stok produk berubah. Sesuaikan jumlah di keranjang sebelum melanjutkan."}</Notice>
    <div>{cartLink}</div>
  </Card>;

  const errorNotice = error ? <Notice>{errorLabel(error, locale)}{" "}
    {error instanceof ApiError && error.message === "unauthorized" && <Link href={localPath(locale, "/account") + "?next=" + encodeURIComponent(localPath(locale, "/checkout"))}>
      {en ? "Sign in" : "Masuk kembali"}</Link>}
  </Notice> : null;
  const stepNames = en ? ["Delivery", "Options", "Review"] : ["Pengiriman", "Layanan", "Konfirmasi"];
  const recipientInput = (event: FormEvent<HTMLFormElement>) => {
    const field = event.target;
    if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) field.setCustomValidity("");
  };

  return <>
    <ol className={styles.steps} aria-label={en ? "Checkout progress" : "Tahapan checkout"}>
      {stepNames.map((name, index) => <li key={name} aria-current={step === index + 1 ? "step" : undefined}>
        <b aria-hidden>{index + 1 < step ? <Check size={14} /> : index + 1}</b>{name}</li>)}
    </ol>
    <div className={styles.purchaseGrid}>
      <Card className={styles.surface}>
        <h2 ref={heading} tabIndex={-1}>{step === 1 ? (en ? "Delivery details" : "Detail pengiriman")
          : step === 2 ? (en ? "Fulfillment and payment" : "Layanan dan pembayaran") : (en ? "Review your order" : "Periksa pesanan")}</h2>
        {step === 1 && <>
          {pickupAddress && <Field label={en ? "Receive your order" : "Cara menerima pesanan"}>
            <NativeSelect value={pickup ? "pickup" : "delivery"} disabled={!!busy} onChange={event => { setWantsPickup(event.target.value === "pickup"); setError(null); }}>
              <option value="delivery">{en ? "Courier delivery" : "Kirim dengan kurir"}</option>
              <option value="pickup">Self pick up · {money(0, locale)}</option>
            </NativeSelect>
          </Field>}
          {pickup ? <p>{en ? "Pickup address" : "Alamat pengambilan"} · {pickupAddress}</p> : <DestinationSearch locale={locale} selected={destination} onSelect={setDestination} disabled={!!busy}
            onClear={() => { setDestination(null); setError(null); }} />}
          <form className={styles.recipientForm} onSubmit={loadRates} onInput={recipientInput}>
            <div className={styles.recipientPair}>
              <Field label={en ? "Recipient name" : "Nama penerima"}><Input name="name" defaultValue={recipient.name} autoComplete="shipping name" maxLength={100} required disabled={!!busy} /></Field>
              <Field label={en ? "Phone number" : "Nomor telepon"}><Input name="phone" type="tel" placeholder="08…" defaultValue={recipient.phone} autoComplete="shipping tel" maxLength={25} required disabled={!!busy} /></Field>
            </div>
            {!pickup && <Field label={en ? "Full street address" : "Alamat lengkap"}><Textarea name="address" defaultValue={recipient.address} autoComplete="shipping street-address" maxLength={500} required disabled={!!busy} /></Field>}
            <Field label={en ? "Order notes (optional)" : "Catatan pesanan (opsional)"}><Input name="note" defaultValue={recipient.note} maxLength={250} disabled={!!busy} /></Field>
            {errorNotice}
            {!pickup && !destination && <p className={styles.help}>{en ? "Select a location from the search results to see shipping options." : "Pilih lokasi dari hasil pencarian untuk melihat layanan kurir."}</p>}
            <Button type="submit" disabled={destinationId === undefined || !!busy}
              pendingLabel={busy === "rates" && (pickup ? (en ? "Checking pickup…" : "Memeriksa pengambilan…") : (en ? "Checking rates…" : "Menghitung ongkir…"))}>
              {pickup ? (en ? "Continue to payment" : "Lanjut ke pembayaran") : (en ? "Choose shipping" : "Lanjut pilih kurir")}<ArrowRight size={16} />
            </Button>
          </form>
          <div>{cartLink}</div>
        </>}
        {step === 2 && current && <>
          <div className={styles.sectionHead}><p className={styles.help}>{pickup ? current.pickup_address : destination?.label}</p><Button type="button" variant="link" onClick={editAddress}>{en ? "Edit details" : "Ubah detail"}</Button></div>
          {pickup ? <p>Self pick up · {money(0, locale)}</p> : current.options.length ? <Field label={en ? "Courier service" : "Layanan kurir"}>
            <NativeSelect value={rateId} onChange={(event) => setRateId(event.target.value)}>
              <option value="">{en ? "Choose a service" : "Pilih layanan kurir"}</option>
              {current.options.map((option) => <option key={option.id} value={option.id}>{courierLabel(option.courier)} {option.service} · {money(option.cost, locale)}{option.etd && " · " + option.etd}</option>)}
            </NativeSelect>
          </Field> : <Notice>{en ? "No courier serves this destination. Try another address." : "Belum ada layanan kurir ke tujuan ini. Coba alamat lain."}</Notice>}
          {current.methods.length ? <Field label={en ? "Payment method" : "Metode pembayaran"}>
            <NativeSelect value={method} onChange={(event) => setMethod(current.methods.find((item) => item === event.target.value) ?? "")}>
              <option value="">{en ? "Choose a payment method" : "Pilih metode pembayaran"}</option>
              {current.methods.map((item) => <option key={item} value={item}>{paymentLabel(item, locale)}</option>)}
            </NativeSelect>
          </Field> : <Notice>{en ? "The store has no payment methods available yet." : "Toko belum mengaktifkan metode pembayaran."}</Notice>}
          {errorNotice}
          <Button type="button" disabled={!rate || !method} onClick={() => { setStage(3); setError(null); }}>{en ? "Review order" : "Tinjau pesanan"}<ArrowRight size={16} /></Button>
        </>}
        {step === 3 && rate && method && <>
          <div className={styles.reviewBlock}>
            <div className={styles.sectionHead}><h3>{pickup ? (en ? "Pickup details" : "Detail pengambilan") : (en ? "Deliver to" : "Kirim ke")}</h3><Button type="button" variant="link" disabled={!!busy} onClick={editAddress}>{en ? "Edit details" : "Ubah detail"}</Button></div>
            <strong>{recipient.name} · {recipient.phone}</strong>
            {pickup ? <p>{current?.pickup_address}</p> : <p>{recipient.address}<br />{destination?.label}</p>}
            {recipient.note && <p>{en ? "Note" : "Catatan"} · {recipient.note}</p>}
          </div>
          <div className={styles.reviewBlock}>
            <div className={styles.sectionHead}><h3>{en ? "Fulfillment and payment" : "Layanan dan pembayaran"}</h3>
              <Button type="button" variant="link" disabled={!!busy} onClick={() => { setStage(2); setError(null); }}>{en ? "Edit options" : "Ubah layanan"}</Button></div>
            <strong>{courierLabel(rate.courier)} {rate.service}</strong>{rate.etd && <p>{en ? "Estimated delivery" : "Estimasi pengiriman"} · {rate.etd}</p>}
            <p>{paymentLabel(method, locale)}</p>
          </div>
        </>}
      </Card>
      <Summary rows={rows} locale={locale} quotedSubtotal={current?.subtotal} shipping={pickup ? 0 : rate?.cost} showItems>
        {step === 3 && <div className={styles.nextAction}>
          {errorNotice}
          <p>{en ? "Your payment instructions will appear after you confirm this order." : "Setelah pesanan dibuat, Anda akan melihat instruksi pembayaran dan cara mengunggah bukti."}</p>
          <Button type="button" onClick={placeOrder} pendingLabel={busy === "order" && (en ? "Placing order…" : "Membuat pesanan…")}>
            {en ? "Confirm and place order" : "Konfirmasi dan buat pesanan"}
          </Button>
        </div>}
      </Summary>
    </div>
  </>;
}
