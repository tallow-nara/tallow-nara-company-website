"use client";

import { useState, type FormEvent } from "react";
import { ArrowDown, ChevronRight, MapPin, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { AccountProfile } from "@/lib/commerce/database";
import type { Destination, Locale, SavedShipping } from "@/lib/commerce/types";
import { api, errorLabel, localPath } from "@/lib/commerce/ui";
import { DestinationSearch } from "./DestinationSearch";
import { Field, Notice } from "./Fields";
import { Logout } from "./Order";
import styles from "./Commerce.module.css";

function SaveFeedback({ busy, saved, error, locale }: { busy: boolean; saved: boolean; error: string; locale: Locale }) {
  const en = locale === "en";
  return <>
    <Notice>{error}</Notice>
    <div className={styles.row}>
      <Button type="submit" disabled={busy}>{busy ? (en ? "Saving…" : "Menyimpan…") : (en ? "Save changes" : "Simpan perubahan")}</Button>
      {saved && <p role="status">{en ? "Changes saved." : "Perubahan disimpan."}</p>}
    </div>
  </>;
}

function AddressEditor({ locale, initial, name, phone }: {
  locale: Locale; initial: SavedShipping | null; name: string; phone: string;
}) {
  const en = locale === "en";
  const [shipping, setShipping] = useState(initial);
  const [destination, setDestination] = useState<Destination | null>(initial?.destination ?? null);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setSaved(false);
    if (!destination) {
      setError(en ? "Select a location from the search results." : "Pilih lokasi dari hasil pencarian.");
      return;
    }
    const recipient = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError("");
    try {
      const result = await api<AccountProfile>("account/address", { shipping: { destination, recipient } });
      setShipping(result.shipping);
      setSaved(true);
    } catch (failure) {
      setError(errorLabel(failure, locale));
    } finally {
      setBusy(false);
    }
  }

  return <section className={styles.accountPanel} aria-labelledby="shipping-heading">
    <h2 id="shipping-heading"><MapPin aria-hidden size={20} />{en ? "Shipping address" : "Alamat pengiriman"}</h2>
    {shipping ? <div className={styles.accountAddress}>
      <strong>{shipping.recipient.name}</strong>
      <p>{shipping.recipient.address}<br />{shipping.destination.label}</p>
    </div> : <p>{en ? "Save an address to fill in delivery details at checkout." : "Simpan alamat untuk mengisi detail pengiriman saat checkout."}</p>}
    <details className={styles.accountDisclosure}>
      <summary>{shipping ? (en ? "Manage shipping address" : "Kelola alamat pengiriman") : (en ? "Add shipping address" : "Tambah alamat pengiriman")}<ChevronRight aria-hidden size={18} /></summary>
      <div className={styles.stack}>
        <DestinationSearch locale={locale} selected={destination} onSelect={(place) => { setDestination(place); setSaved(false); setError(""); }}
          disabled={busy} onClear={() => { setDestination(null); setSaved(false); setError(""); }} />
        <form className={styles.form} onSubmit={save} onInput={() => setSaved(false)}>
          <Field label={en ? "Recipient name" : "Nama penerima"}>
            <Input name="name" defaultValue={initial?.recipient.name ?? name} autoComplete="shipping name" maxLength={100} required />
          </Field>
          <Field label={en ? "Recipient phone" : "Nomor telepon penerima"}>
            <Input name="phone" type="tel" defaultValue={initial?.recipient.phone ?? phone} autoComplete="shipping tel" maxLength={25} required />
          </Field>
          <Field label={en ? "Full street address" : "Alamat lengkap"}>
            <Textarea name="address" defaultValue={initial?.recipient.address} autoComplete="shipping street-address" maxLength={500} required />
          </Field>
          <Field label={en ? "Delivery notes (optional)" : "Catatan pengiriman (opsional)"}>
            <Input name="note" defaultValue={initial?.recipient.note} maxLength={250} />
          </Field>
          <SaveFeedback busy={busy} saved={saved} error={error} locale={locale} />
        </form>
      </div>
    </details>
  </section>;
}

export default function AccountDetails({ locale, profile, email, phone }: {
  locale: Locale; profile: AccountProfile | null; email: string; phone: string;
}) {
  const en = locale === "en";
  const [name, setName] = useState(profile?.display_name ?? "");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const greeting = name || (en ? "Shopper" : "Pembeli");

  async function saveName(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setSaved(false);
    setError("");
    try {
      const displayName = new FormData(event.currentTarget).get("display_name");
      const result = await api<AccountProfile>("account/profile", { display_name: displayName });
      setName(result.display_name);
      setSaved(true);
    } catch (failure) {
      setError(errorLabel(failure, locale));
    } finally {
      setBusy(false);
    }
  }

  return <div className={styles.accountDetails}>
    <header className={styles.accountSummary}>
      <div className={styles.accountIdentity}>
        <p className="eyebrow">{en ? "My account" : "Akun saya"}</p>
        <h1>{en ? "Hello, " : "Halo, "}{greeting}</h1>
        {(phone || email) && <p>{phone || email}</p>}
      </div>
      <div className={styles.accountActions}>
        <Button asChild><a href="#pesanan-saya">{en ? "View my orders" : "Lihat pesanan saya"}<ArrowDown aria-hidden size={16} /></a></Button>
        <Logout locale={locale} next={localPath(locale, "/account")} />
      </div>
    </header>
    <AddressEditor locale={locale} initial={profile?.shipping ?? null} name={name} phone={phone} />
    <section className={styles.accountPanel} aria-labelledby="profile-heading">
      <h2 id="profile-heading"><UserRound aria-hidden size={20} />{en ? "Personal details" : "Data diri"}</h2>
      <dl className={styles.accountData}>
        <div><dt>{en ? "Name" : "Nama"}</dt><dd>{name || "—"}</dd></div>
        <div><dt>{en ? "WhatsApp number" : "Nomor WhatsApp"}</dt><dd>{phone || "—"}</dd></div>
        <div><dt>Email</dt><dd>{email || "—"}</dd></div>
      </dl>
      <details className={styles.accountDisclosure}>
        <summary>{en ? "Edit name" : "Ubah nama"}<ChevronRight aria-hidden size={18} /></summary>
        <form className={styles.form} onSubmit={saveName} onInput={() => setSaved(false)}>
          <Field label={en ? "Full name" : "Nama lengkap"}>
            <Input name="display_name" defaultValue={name} autoComplete="name" maxLength={100} required />
          </Field>
          <SaveFeedback busy={busy} saved={saved} error={error} locale={locale} />
        </form>
      </details>
    </section>
  </div>;
}
