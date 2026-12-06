"use client";

import type { FormEvent } from "react";
import type { OrderDetailRow, ProofRow } from "../../lib/commerce/database";
import type { Locale } from "../../lib/commerce/types";
import { useRef, useState } from "react";
import { ClipboardList, CreditCard, Truck } from "lucide-react";
import { OrderBadge } from "@/components/admin/admin-page";
import { createClient } from "@supabase/supabase-js";
import { NavigationLink as Link } from "@/components/ui/navigation-progress";
import Image from "next/image";
import { courierLabel, api, errorLabel, formatDate, localPath, money, paymentLabel, statusLabel } from "../../lib/commerce/ui";
import { site, whatsappUrl } from "../../data/site";
import { Field, Notice } from "./Fields";
import { AdminDisclosure, AdminField, AdminNotice } from "@/components/admin/admin-controls";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ImageWithLoading } from "@/components/ui/image-with-loading";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import styles from "./Commerce.module.css";

export function Logout({ locale, next, admin = false }: { locale: Locale; next: string; admin?: boolean }) {
  const en = locale === "en";
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function logout() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await api("auth/logout", {});
      window.location.assign(next);
    } catch (failure) {
      setError(errorLabel(failure, locale));
      setBusy(false);
    }
  }
  if (admin) return <Card><CardContent className="grid gap-4">
    <div><Button type="button" variant="outline" onClick={logout} pendingLabel={busy && "Sedang keluar…"}>Keluar</Button></div>
    <AdminNotice>{error}</AdminNotice>
  </CardContent></Card>;
  return <div className={styles.stack}>
    <div><Button type="button" variant="outline" onClick={logout} pendingLabel={busy && (en ? "Signing out…" : "Sedang keluar…")}>{en ? "Sign out" : "Keluar"}</Button></div>
    <Notice>{error}</Notice>
  </div>;
}

function ProofUpload({ order, locale }: { order: OrderDetailRow; locale: Locale }) {
  const en = locale === "en";
  const pending = useRef<{ signature: string; path: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const file = new FormData(event.currentTarget).get("proof");
      if (!(file instanceof File) || !file.size || file.size > 5 * 1024 * 1024 || !["image/jpeg", "image/png", "application/pdf"].includes(file.type)) {
        throw new Error("invalid_file");
      }
      const signature = [file.name, file.lastModified, file.size, file.type].join(":");
      if (pending.current?.signature !== signature) {
        const { path, token } = await api<{ path: string; token: string }>("orders/" + order.id + "/proof-upload", { type: file.type, size: file.size });
        const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
        if (!url || !key) throw new Error("service_unavailable");
        const storage = createClient(url, key, {
          auth: { persistSession: false, autoRefreshToken: false },
        }).storage;
        const result = await storage.from("payment-proofs").uploadToSignedUrl(path, token, file, { contentType: file.type });
        if (result.error) throw new Error("service_unavailable");
        pending.current = { signature, path };
      }
      await api("orders/" + order.id + "/proof-complete", { path: pending.current.path, type: file.type });
      window.location.reload();
    } catch (failure) {
      if (failure instanceof Error && failure.message === "invalid_file") pending.current = null;
      setError(errorLabel(failure, locale));
      setBusy(false);
    }
  }

  return <form className={styles.form} onSubmit={submit}>
    <Field label={en ? "Payment proof (JPG, PNG or PDF up to 5 MB)" : "Bukti pembayaran (JPG, PNG, atau PDF hingga 5 MB)"}>
      <Input type="file" name="proof" accept="image/jpeg,image/png,application/pdf" required disabled={busy} />
    </Field>
    <Notice>{error}</Notice>
    <div><Button type="submit" pendingLabel={busy && (en ? "Uploading…" : "Mengunggah…")}>
      {en ? "Upload payment proof" : "Unggah bukti pembayaran"}
    </Button></div>
  </form>;
}

function ProofPreview({ order, proof, locale, admin }: { order: OrderDetailRow; proof: ProofRow; locale: Locale; admin: boolean }) {
  const en = locale === "en";
  const [link, setLink] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function view() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const { url } = await api<{ url: string }>("orders/" + order.id + "/" + proof.id);
      setLink(url);
    } catch (failure) {
      setError(errorLabel(failure, locale));
    } finally {
      setBusy(false);
    }
  }
  return <div className={styles.stack}>
    <div className={styles.row}>
      <span>{formatDate(proof.created_at, locale)}</span>
      <Button type="button" variant="outline" onClick={view} pendingLabel={busy && (en ? "Loading proof…" : "Memuat bukti…")}>
        {en ? "Load proof" : "Muat bukti"}
      </Button>
      {link && (admin
        ? <Button asChild variant="link"><a href={link} target="_blank" rel="noopener noreferrer">Buka file</a></Button>
        : <a href={link} target="_blank" rel="noopener noreferrer" className="text-link">{en ? "Open file" : "Buka file"}</a>)}
    </div>
    {link && proof.mime_type !== "application/pdf" && <ImageWithLoading key={link} unoptimized loading="eager" width={420} height={420}
      locale={locale} className={styles.preview} src={link} alt={en ? "Payment proof" : "Bukti pembayaran"} />}
    {admin ? <AdminNotice>{error}</AdminNotice> : <Notice>{error}</Notice>}
  </div>;
}

function AdminDecision({ order, proof }: { order: OrderDetailRow; proof?: ProofRow }) {
  const [pendingAction, setPendingAction] = useState("");
  const busy = pendingAction !== "";
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const action = submitter instanceof HTMLButtonElement ? submitter.value : "";
    if (!action) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    if (action === "request_proof" && !(typeof fields.reason === "string" && fields.reason.trim())) {
      setError("Tulis alasan permintaan bukti ulang.");
      return;
    }
    setPendingAction(action);
    setError("");
    try {
      await api("admin/orders/" + order.id, { ...fields, action, proof: proof?.id });
      window.location.reload();
    } catch (failure) {
      setError(errorLabel(failure, "id"));
      setPendingAction("");
    }
  }

  if (order.state === "in_review" && proof) return <form className={styles.form} onSubmit={submit}>
    <p>Cocokkan bukti terbaru dengan transaksi masuk di bank atau aplikasi merchant QRIS sebelum menyetujui pembayaran.</p>
    <AdminField label="Alasan jika meminta bukti ulang"><Textarea name="reason" maxLength={1000} /></AdminField>
    <AdminNotice>{error}</AdminNotice>
    <div className={styles.row}>
      <Button type="submit" value="approve" disabled={busy} pendingLabel={pendingAction === "approve" && "Menyetujui pembayaran…"}>Setujui pembayaran</Button>
      <Button type="submit" variant="outline" value="request_proof" disabled={busy}
        pendingLabel={pendingAction === "request_proof" && "Meminta bukti ulang…"}>Minta bukti ulang</Button>
    </div>
  </form>;

  if (order.state === "paid" && order.shipping.courier === "pickup") return <form onSubmit={submit}>
    <AdminNotice>{error}</AdminNotice>
    <Button type="submit" value="collect" pendingLabel={pendingAction === "collect" && "Mengonfirmasi pengambilan…"}>Tandai sudah diambil</Button>
  </form>;

  if (order.state === "paid") return <form className={styles.form} onSubmit={submit}>
    <AdminField label="Kurir"><Input name="courier" defaultValue={courierLabel(order.shipping.courier)} required maxLength={120} /></AdminField>
    <AdminField label="Nomor resi"><Input name="number" required maxLength={120} /></AdminField>
    <AdminNotice>{error}</AdminNotice>
    <div><Button type="submit" value="ship" pendingLabel={pendingAction === "ship" && "Menyimpan pengiriman…"}>Tandai dikirim</Button></div>
  </form>;
}

export function OrderDetail({ order, locale, admin = false }: { order: OrderDetailRow; locale: Locale; admin?: boolean }) {
  const en = locale === "en";
  const due = ["awaiting_payment", "proof_requested"].includes(order.state);
  const state = order.display_state;
  const expired = state === "expired";
  const proofs = [...order.order_proofs].sort((a, b) => b.created_at.localeCompare(a.created_at) || b.id.localeCompare(a.id));
  const currentProof = proofs.find((proof) => proof.id === order.current_proof_id);
  const shipping = order.shipping;
  const payment = order.payment;
  const Panel = admin ? Card : "section";
  const PanelContent = admin ? CardContent : "div";
  return <div className={styles.stack}>
    {!admin && <div><Link className="text-link" href={localPath(locale, "/account")}>{en ? "Back to my orders" : "Kembali ke Pesanan Saya"}</Link></div>}
    <div className={admin ? "admin-order-detail" : styles.purchaseGrid}>
      <Panel className={admin ? "admin-detail-card" : styles.panel}><PanelContent className={styles.stack}>
        <h2>{admin && <span className="admin-icon"><CreditCard size={18} aria-hidden /></span>}{en ? "Payment" : "Pembayaran"}</h2>
        <div>{admin ? <OrderBadge state={state} /> : <Badge variant="secondary" className={styles.badge}>{statusLabel(state, locale)}</Badge>}</div>
        <p>{paymentLabel(payment.method, locale)} <strong className={admin ? undefined : styles.payAmount}>{money(order.total, locale)}</strong></p>
        {!admin && state === "in_review" && <p>{en ? "Your proof has been received. The store will verify your payment." : "Bukti pembayaran sudah diterima. Toko akan memeriksa pembayaran Anda."}</p>}
        {order.review_reason && <div><strong>{en ? "Reason for requesting new proof" : "Alasan permintaan bukti ulang"}</strong><p>{order.review_reason}</p></div>}
        {due && !expired && <>
          <p>{en ? "Upload deadline" : "Batas unggah"} · <time dateTime={order.expires_at}>{formatDate(order.expires_at, locale)}</time></p>
          {!admin && <p>{en ? "Pay the exact total using the details below." : "Bayar sesuai total yang tertera menggunakan detail berikut."}</p>}
          {payment.method === "qris" ? <div className={styles.stack}>
            <strong>{payment.merchant}</strong>
            <Image className={styles.preview} unoptimized width={300} height={300}
              src={payment.image} alt={"QRIS " + payment.merchant} />
            <div><Button asChild variant="outline"><a href={payment.image} target="_blank" rel="noopener noreferrer">{en ? "Open QRIS image" : "Buka gambar QRIS"}</a></Button></div>
          </div> : admin ? <p>{payment.bank} <strong>{payment.number}</strong> · {payment.holder}</p> :
            <dl className={styles.bankDetails}>
              <div><dt>Bank</dt><dd>{payment.bank}</dd></div>
              <div><dt>{en ? "Account number" : "Nomor rekening"}</dt><dd>{payment.number}</dd></div>
              <div><dt>{en ? "Account holder" : "Atas nama"}</dt><dd>{payment.holder}</dd></div>
            </dl>}
          {!admin && <ProofUpload order={order} locale={locale} />}
        </>}
        {expired && !admin && <p>{en ? "Already paid? Contact the store with your order number." : "Sudah membayar? Hubungi toko dengan nomor pesanan Anda."}{" "}
          <a href={whatsappUrl()} className="text-link">WhatsApp {site.name}</a>
        </p>}
        {proofs.length > 0 && <div className={styles.stack}>
          <h3>{en ? "Submitted proof" : "Bukti yang dikirim"}</h3>
          {proofs.map((proof) => <ProofPreview key={proof.id} order={order} proof={proof} locale={locale} admin={admin} />)}
        </div>}
        {admin && <AdminDecision order={order} proof={currentProof} />}
      </PanelContent></Panel>
      <Panel className={admin ? "admin-detail-card" : styles.panel}><PanelContent className={styles.stack}>
        <h2>{admin && <span className="admin-icon"><ClipboardList size={18} aria-hidden /></span>}{en ? "Order summary" : "Ringkasan pesanan"}</h2>
        {!admin && <p><time dateTime={order.created_at}>{formatDate(order.created_at, locale)}</time></p>}
        {order.lines.map((line) => <div className={admin ? "order-line" : styles.orderLine} key={line.id}>
          <span>{line.name} · {line.label} × {line.quantity}</span><strong>{money(line.price * line.quantity, locale)}</strong>
        </div>)}
        <div className={admin ? "order-line" : styles.orderLine}><span>{en ? "Shipping" : "Ongkir"}</span><strong>{money(shipping.cost, locale)}</strong></div>
        <div className={admin ? "order-line grand-total" : styles.orderTotal}><strong>{en ? "Order total" : "Total pesanan"}</strong><strong>{money(order.total, locale)}</strong></div>
        {admin ? <Separator /> : <hr className={styles.divider} />}
        <h3>{admin && <Truck size={17} aria-hidden />}{en ? "Delivery" : "Pengiriman"}</h3>
        <p>{courierLabel(shipping.courier)} {shipping.service}{shipping.etd && " · " + shipping.etd}</p>
        <p>{order.recipient.name} · {order.recipient.phone}</p>
        {shipping.courier === "pickup" ? <p>{en ? "Pickup address" : "Alamat pengambilan"} · {shipping.pickup_address}</p>
          : <p>{order.recipient.address}<br />{shipping.destination?.label}</p>}
        {order.recipient.note && <p>{order.recipient.note}</p>}
        {order.tracking && <Badge {...(admin ? { variant: "secondary" as const, className: "h-auto whitespace-normal" } : { className: styles.badge })}>{en ? "Tracking number" : "Nomor resi"} · {order.tracking.courier} {order.tracking.number}</Badge>}
        {admin && order.order_events.length > 0 && <AdminDisclosure title="Riwayat keputusan">
          <ul className="order-events">{[...order.order_events].sort((a, b) => b.id - a.id).map((entry) => <li key={entry.id}>
            {formatDate(entry.created_at, locale)} · {{
              proof_submitted: "Bukti diunggah", approve: "Pembayaran disetujui", request_proof: "Bukti ulang diminta",
              ship: "Pesanan dikirim", collect: "Pesanan sudah diambil", expire: "Pesanan kedaluwarsa",
            }[entry.action]}{entry.reason && " · " + entry.reason}{entry.actor_id && " · " + entry.actor_id}
          </li>)}</ul>
        </AdminDisclosure>}
      </PanelContent></Panel>
    </div>
  </div>;
}
