"use client";

import type { FormEvent } from "react";
import type { OrderDetailRow, ProofRow } from "../../lib/commerce/database";
import type { Locale } from "../../lib/commerce/types";
import { useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import Link from "next/link";
import Image from "next/image";
import { api, errorLabel, formatDate, localPath, money, paymentLabel, statusLabel } from "../../lib/commerce/ui";
import { site, whatsappUrl } from "../../data/site";
import { Field, Notice } from "./Fields";
import styles from "./Commerce.module.css";

export function Logout({ locale, next }: { locale: Locale; next: string }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function logout() {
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
  return <div className={styles.stack}>
    <div><button type="button" className="button button-secondary" onClick={logout} disabled={busy}>{locale === "en" ? "Sign out" : "Keluar"}</button></div>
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
      <input type="file" name="proof" accept="image/jpeg,image/png,application/pdf" required disabled={busy} />
    </Field>
    <Notice>{error}</Notice>
    <div><button className="button" disabled={busy}>{busy ? (en ? "Uploading…" : "Mengunggah…") :
      (en ? "Upload payment proof" : "Unggah bukti pembayaran")}</button></div>
  </form>;
}

function ProofPreview({ order, proof, locale }: { order: OrderDetailRow; proof: ProofRow; locale: Locale }) {
  const en = locale === "en";
  const [link, setLink] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function view() {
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
      <button type="button" className="text-link" onClick={view} disabled={busy}>{en ? "Load proof" : "Muat bukti"}</button>
      {link && <a href={link} target="_blank" rel="noopener noreferrer" className="text-link">{en ? "Open file" : "Buka file"}</a>}
    </div>
    {link && proof.mime_type !== "application/pdf" && <Image unoptimized width={420} height={420}
      className={styles.preview} src={link} alt={en ? "Payment proof" : "Bukti pembayaran"} />}
    <Notice>{error}</Notice>
  </div>;
}

function AdminDecision({ order, proof }: { order: OrderDetailRow; proof?: ProofRow }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const action = submitter instanceof HTMLButtonElement ? submitter.value : "";
    if (!action) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    if (action === "request_proof" && !(typeof fields.reason === "string" && fields.reason.trim())) {
      setError("Tulis alasan permintaan bukti ulang.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await api("admin/orders/" + order.id, { ...fields, action, proof: proof?.id });
      window.location.reload();
    } catch (failure) {
      setError(errorLabel(failure, "id"));
      setBusy(false);
    }
  }

  if (order.state === "in_review" && proof) return <form className={styles.form} onSubmit={submit}>
    <p>Cocokkan bukti terbaru dengan transaksi masuk di bank atau aplikasi merchant QRIS sebelum menyetujui pembayaran.</p>
    <Field label="Alasan jika meminta bukti ulang"><textarea name="reason" maxLength={1000} /></Field>
    <Notice>{error}</Notice>
    <div className={styles.row}>
      <button className="button" value="approve" disabled={busy}>Setujui pembayaran</button>
      <button className="button button-secondary" value="request_proof" disabled={busy}>Minta bukti ulang</button>
    </div>
  </form>;

  if (order.state === "paid") return <form className={styles.form} onSubmit={submit}>
    <Field label="Kurir"><input name="courier" defaultValue={order.shipping.courier.toUpperCase()} required maxLength={120} /></Field>
    <Field label="Nomor resi"><input name="number" required maxLength={120} /></Field>
    <Notice>{error}</Notice>
    <div><button className="button" value="ship" disabled={busy}>Tandai dikirim</button></div>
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
  return <div className={styles.stack}>
    <div><Link className="text-link" href={admin ? "/admin" : localPath(locale, "/account")}>
      {admin ? "Kembali ke daftar pesanan" : en ? "Back to my orders" : "Kembali ke Pesanan Saya"}
    </Link></div>
    <div className={styles.grid}>
      <section className={styles.panel + " " + styles.stack}>
        <h2>{en ? "Payment" : "Pembayaran"}</h2>
        <p className={styles.badge}>{statusLabel(state, locale)}</p>
        <p>{paymentLabel(payment.method, locale)} · <strong>{money(order.total, locale)}</strong></p>
        {order.review_reason && <div><strong>{en ? "Reason for requesting new proof" : "Alasan permintaan bukti ulang"}</strong><p>{order.review_reason}</p></div>}
        {due && !expired && <>
          <p>{en ? "Upload deadline" : "Batas unggah"} · <time dateTime={order.expires_at}>{formatDate(order.expires_at, locale)}</time></p>
          <p>{en ? "Pay the exact total using the details below." : "Bayar sesuai total yang tertera menggunakan detail berikut."}</p>
          {payment.method === "qris" ? <div className={styles.stack}>
            <strong>{payment.merchant}</strong>
            <Image className={styles.preview} unoptimized width={300} height={300}
              src={payment.image} alt={"QRIS " + payment.merchant} />
            <a className="text-link" href={payment.image} target="_blank" rel="noopener noreferrer">{en ? "Open QRIS image" : "Buka gambar QRIS"}</a>
          </div> : <p>{payment.bank} <strong>{payment.number}</strong> · {payment.holder}</p>}
          {!admin && <ProofUpload order={order} locale={locale} />}
        </>}
        {expired && !admin && <p>{en ? "Already paid? Contact the store with your order number." : "Sudah membayar? Hubungi toko dengan nomor pesanan Anda."}{" "}
          <a href={whatsappUrl()} className="text-link">WhatsApp {site.name}</a>
        </p>}
        {proofs.length > 0 && <div className={styles.stack}>
          <h3>{en ? "Submitted proof" : "Bukti yang dikirim"}</h3>
          {proofs.map((proof) => <ProofPreview key={proof.id} order={order} proof={proof} locale={locale} />)}
        </div>}
        {admin && <AdminDecision order={order} proof={currentProof} />}
      </section>
      <section className={styles.panel + " " + styles.stack}>
        <h2>{en ? "Order summary" : "Ringkasan pesanan"}</h2>
        <p><time dateTime={order.created_at}>{formatDate(order.created_at, locale)}</time></p>
        {order.lines.map((line) => <div className={styles.row} key={line.id}>
          <span>{line.name} · {line.label} × {line.quantity}</span><strong>{money(line.price * line.quantity, locale)}</strong>
        </div>)}
        <p>{en ? "Shipping" : "Ongkir"} · {money(shipping.cost, locale)}</p>
        <hr className={styles.divider} />
        <h3>{en ? "Delivery" : "Pengiriman"}</h3>
        <p>{shipping.courier.toUpperCase()} {shipping.service}{shipping.etd && " · " + shipping.etd}</p>
        <p>{order.recipient.name} · {order.recipient.phone}</p>
        <p>{order.recipient.address}<br />{shipping.destination.label}</p>
        {order.recipient.note && <p>{order.recipient.note}</p>}
        {order.tracking && <p className={styles.badge}>{en ? "Tracking number" : "Nomor resi"} · {order.tracking.courier} {order.tracking.number}</p>}
        {admin && order.order_events.length > 0 && <details>
          <summary>Riwayat keputusan</summary>
          <ul>{[...order.order_events].sort((a, b) => b.id - a.id).map((entry) => <li key={entry.id}>
            {formatDate(entry.created_at, locale)} · {{
              proof_submitted: "Bukti diunggah", approve: "Pembayaran disetujui", request_proof: "Bukti ulang diminta",
              ship: "Pesanan dikirim", expire: "Pesanan kedaluwarsa",
            }[entry.action]}{entry.reason && " · " + entry.reason}{entry.actor_id && " · " + entry.actor_id}
          </li>)}</ul>
        </details>}
      </section>
    </div>
  </div>;
}
