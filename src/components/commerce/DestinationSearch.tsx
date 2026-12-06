"use client";

import type { FormEvent } from "react";
import { useRef, useState } from "react";
import { MapPin } from "lucide-react";
import type { Destination, Locale } from "@/lib/commerce/types";
import { api, errorLabel } from "@/lib/commerce/ui";
import { AdminField, AdminNotice } from "@/components/admin/admin-controls";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, Notice } from "./Fields";
import styles from "./Commerce.module.css";

export function DestinationSearch({ locale, onSelect, selected, admin = false, disabled = false, onClear }: {
  admin?: boolean;
  disabled?: boolean;
  onClear?: () => void;
  locale: Locale;
  onSelect: (destination: Destination) => void;
  selected: Pick<Destination, "id" | "label"> | null;
}) {
  const en = locale === "en";
  const [results, setResults] = useState<Destination[] | null>(null);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  async function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || disabled || query.trim().length < 3) return;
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
  const FormNotice = admin ? AdminNotice : Notice;
  if (selected && onClear) return <div className={styles.selectedPlace}>
    <MapPin size={19} aria-hidden /><strong>{selected.label}</strong>
    <Button type="button" variant="link" disabled={disabled} onClick={() => {
      onClear(); setQuery(""); setResults(null); requestAnimationFrame(() => searchRef.current?.focus());
    }}>{en ? "Change" : "Ubah"}</Button>
  </div>;
  return <div className={styles.stack}>
    <form className={admin ? styles.form : styles.search} onSubmit={search}>
      <FormField label={en ? "District, town, or postal code" : "Kecamatan, kota, atau kode pos"}>
        <Input ref={searchRef} placeholder={admin ? undefined : (en ? "e.g. Cibinong" : "Mis. Cibinong")} value={query} onChange={(event) => { setQuery(event.target.value); setResults(null); }}
          minLength={3} maxLength={100} required disabled={busy || disabled} />
      </FormField>
      <div><Button type="submit" variant="outline" disabled={disabled || query.trim().length < 3}
        pendingLabel={busy && (en ? "Searching…" : "Mencari…")}>
        {en ? "Find destination" : "Cari lokasi"}
      </Button></div>
    </form>
    <FormNotice>{error}</FormNotice>
    {results && <div className={styles.stack}>
      {results.length === 0 && <p role="status">{en ? "No matching locations." : "Lokasi tidak ditemukan."}</p>}
      {results.map((item) => <Button type="button" key={item.id} variant="outline" className={admin ? "h-auto justify-start whitespace-normal text-left" : styles.placeResult}
        aria-pressed={selected?.id === item.id} onClick={() => { onSelect(item); setResults(null); }}>{item.label}</Button>)}
    </div>}
    {selected && <Badge variant="secondary">{selected.label}</Badge>}
  </div>;
}
