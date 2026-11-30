"use client";

import type { ChangeEvent, FormEvent, ReactNode } from "react";
import type { AdminProduct, ContentRow, ProductRow, VariantRow } from "../../lib/commerce/database";
import type { ContentKind, Destination, GalleryImage, Locale, ShopSettings } from "../../lib/commerce/types";
import { useId, useState } from "react";
import Image from "next/image";
import { api, errorLabel } from "../../lib/commerce/ui";
import { Field, Notice } from "./Fields";
import { DestinationSearch } from "./Cart";
import styles from "./Commerce.module.css";

function SaveButtons({ busy, publishing }: { busy: boolean; publishing?: boolean }) {
  return <div className={styles.row}>
    {publishing ? <>
      <button className="button button-secondary" name="save" value="draft" disabled={busy}>Simpan draf</button>
      <button className="button" name="save" value="publish" disabled={busy}>Terbitkan</button>
    </> : <button className="button" disabled={busy}>Simpan</button>}
  </div>;
}

function useSave<T>(section: string, afterSave?: (saved: T) => void) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>, getData: (fields: FormData, action?: string) => object) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const action = submitter instanceof HTMLButtonElement ? submitter.value : undefined;
    setBusy(true);
    setError("");
    try {
      const saved = await api<T>("admin/" + section, getData(fields, action));
      if (afterSave) afterSave(saved);
      else window.location.reload();
    } catch (failure) {
      setError(errorLabel(failure, "id"));
    } finally {
      setBusy(false);
    }
  }
  return { busy, error, submit };
}

function UploadImage({ current, onChange, label, required = false }: { current?: string; onChange: (url: string) => void; label: string; required?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      if (file.size > 4_000_000) throw new Error("invalid_file");
      const body = new FormData();
      body.set("file", file);
      const result = await api<{ url: string }>("admin/media", body);
      onChange(result.url);
    } catch (failure) {
      setError(errorLabel(failure, "id"));
    } finally {
      setBusy(false);
      event.target.value = "";
    }
  }

  return <div className={styles.stack}>
    {current && <Image src={current} alt={label} width={180} height={180} className={styles.preview} unoptimized />}
    <Field label={busy ? "Mengunggah foto…" : label}>
      <input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={upload} />
    </Field>
    {!required && current && <div><button type="button" className="text-link" onClick={() => onChange("")}>Lepas foto</button></div>}
    <Notice>{error}</Notice>
  </div>;
}

function TranslatedFields({ children }: { children: (locale: Locale) => ReactNode }) {
  const group = useId();
  const [locale, setLocale] = useState<Locale>("id");
  return <div className={styles.stack}>
    <div className={styles.row} aria-label="Bahasa konten">
      {([["id", "Indonesia"], ["en", "Inggris"]] as const).map(([code, label]) => <button type="button" key={code}
        aria-pressed={code === locale} aria-controls={group + code}
        className={code === locale ? "button" : "button button-secondary"}
        onClick={() => setLocale(code)}>{label}</button>)}
    </div>
    {(["id", "en"] as const).map((code) => <div key={code} hidden={code !== locale} id={group + code}>
      <div className={styles.stack}>{children(code)}</div>
    </div>)}
  </div>;
}

function textValue(fields: FormData, name: string) {
  return String(fields.get(name) ?? "");
}
function paragraphs(input: string) {
  return input.split("\n").map((line) => line.trim()).filter(Boolean);
}

function ProductForm({ product, onSaved }: { product?: ProductRow; onSaved: (product: ProductRow) => void }) {
  const [gallery, setGallery] = useState<GalleryImage[]>(product?.shared.gallery ?? []);
  const { busy, error, submit } = useSave<ProductRow>("products", onSaved);
  function payload(fields: FormData, action?: string) {
    const translations = Object.fromEntries((["id", "en"] as const).map((language) => [language, {
      name: textValue(fields, language + "-name"),
      description: textValue(fields, language + "-description"),
      category: textValue(fields, language + "-category"),
      imageAlt: textValue(fields, language + "-imageAlt"),
      safety: textValue(fields, language + "-safety"),
      ingredients: paragraphs(textValue(fields, language + "-ingredients")),
      steps: paragraphs(textValue(fields, language + "-steps")).map((line) => {
        const split = line.indexOf(" | ");
        return split < 0 ? { title: "", text: line } : { title: line.slice(0, split), text: line.slice(split + 3) };
      }),
    }]));
    return {
      id: product?.id, slug: textValue(fields, "slug"), sort_order: Number(fields.get("sort")),
      published: action === "publish", translations,
      shared: { bpom: fields.get("bpom") || null, image: gallery[0]?.src ?? "", gallery },
    };
  }

  return <form onSubmit={(event) => submit(event, payload)} className={styles.form}>
    <Field label="Slug"><input name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" readOnly={Boolean(product)} defaultValue={product?.slug} /></Field>
    <Field label="Nomor BPOM"><input name="bpom" defaultValue={product?.shared.bpom ?? ""} /></Field>
    <Field label="Urutan tampil"><input name="sort" type="number" min="0" defaultValue={product?.sort_order ?? 0} required /></Field>
    <TranslatedFields>{(language) => {
      const copy = product?.translations[language];
      return <>
        <Field label="Nama produk"><input name={language + "-name"} defaultValue={copy?.name} /></Field>
        <Field label="Kategori"><input name={language + "-category"} defaultValue={copy?.category} /></Field>
        <Field label="Deskripsi"><textarea name={language + "-description"} defaultValue={copy?.description} /></Field>
        <Field label="Cara penggunaan (satu langkah per baris, format judul | petunjuk)">
          <textarea name={language + "-steps"} defaultValue={copy?.steps?.map(({ title, text }) => title ? title + " | " + text : text).join("\n")} />
        </Field>
        <Field label="Bahan (satu per baris)"><textarea name={language + "-ingredients"} defaultValue={copy?.ingredients?.join("\n")} /></Field>
        <Field label="Instruksi keamanan dan perawatan"><textarea name={language + "-safety"} defaultValue={copy?.safety} /></Field>
        <Field label="Teks alternatif foto utama"><input name={language + "-imageAlt"} defaultValue={copy?.imageAlt} /></Field>
      </>;
    }}</TranslatedFields>
    <h3>Galeri produk</h3>
    {gallery.map((entry, index) => <div className={styles.panel + " " + styles.stack} key={entry.src}>
      <Image src={entry.src} alt={entry.alt} unoptimized width={120} height={120} className={styles.preview} />
      <Field label="Teks alternatif foto Indonesia"><input value={entry.alt} onChange={(event) => {
        const alt = event.target.value;
        setGallery((items) => items.map((item) => item.src === entry.src ? { ...item, alt } : item));
      }} /></Field>
      <Field label="Teks alternatif foto Inggris"><input value={entry.alt_en ?? ""} onChange={(event) => {
        const alt_en = event.target.value;
        setGallery((items) => items.map((item) => item.src === entry.src ? { ...item, alt_en } : item));
      }} /></Field>
      <div className={styles.row}>
        {index > 0 && <button type="button" className="text-link" onClick={() =>
          setGallery((items) => [entry, ...items.filter((item) => item.src !== entry.src)])}>Jadikan foto utama</button>}
        <button type="button" className="text-link" onClick={() =>
          setGallery((items) => items.filter((item) => item.src !== entry.src))}>Lepas foto</button>
      </div>
    </div>)}
    {gallery.length < 12 && <UploadImage label="Tambah foto galeri" onChange={(src) =>
      setGallery((items) => [...items, { src, alt: "", type: "photo" }])} />}
    <Notice>{error}</Notice>
    <SaveButtons publishing busy={busy} />
  </form>;
}

function VariantForm({ variant, productId }: { variant?: VariantRow; productId: string }) {
  const { busy, error, submit } = useSave("variants");
  function payload(fields: FormData) {
    return {
      id: variant?.id, previous_stock: variant?.stock, product_id: productId, sku: fields.get("sku"), label: fields.get("label"), label_en: fields.get("label_en"),
      price: Number(fields.get("price")), weight_grams: Number(fields.get("weight")),
      stock: Number(fields.get("stock")), active: fields.has("active"),
    };
  }
  return <form className={styles.form} onSubmit={(event) => submit(event, payload)}>
    <Field label="SKU"><input name="sku" defaultValue={variant?.sku} maxLength={80} required /></Field>
    <Field label="Nama varian (Indonesia)"><input name="label" defaultValue={variant?.label} maxLength={120} required /></Field>
    <Field label="Nama varian (Inggris, opsional)"><input name="label_en" defaultValue={variant?.label_en} maxLength={120} /></Field>
    <Field label="Harga (Rp)"><input name="price" type="number" min="1" max="100000000" defaultValue={variant?.price} required /></Field>
    <Field label="Berat kirim (gram)"><input name="weight" type="number" min="1" max="100000" defaultValue={variant?.weight_grams} required /></Field>
    <Field label={"Stok fisik · " + (variant?.reserved ?? 0) + " ditahan"}>
      <input name="stock" type="number" min={variant?.reserved ?? 0} defaultValue={variant?.stock ?? 0} required />
    </Field>
    <label><input type="checkbox" name="active" defaultChecked={variant?.active} /> Aktif untuk dibeli</label>
    <Notice>{error}</Notice>
    <SaveButtons busy={busy} />
  </form>;
}

export function ProductEditor({ product }: { product?: AdminProduct }) {
  const [saved, setSaved] = useState<ProductRow | null>(null);
  const current = saved ?? product;
  const variants = product?.catalog_variants ?? [];
  return <div className={styles.stack}>
    <ProductForm product={current} onSaved={setSaved} />
    {saved && <p role="status">Produk tersimpan sebagai {saved.published ? "terbit" : "draf"}.</p>}
    {current && <>
      <h3>Varian</h3>
      {variants.map((variant) => <details key={variant.id} className={styles.panel}>
        <summary>{variant.label} · {variant.sku}</summary><VariantForm variant={variant} productId={current.id} />
      </details>)}
      <details className={styles.panel}><summary>Tambah varian</summary><VariantForm productId={current.id} /></details>
    </>}
  </div>;
}

export function ContentForm({ entry, kind }: { entry?: ContentRow; kind: ContentKind }) {
  const [image, setImage] = useState(entry?.shared.image ?? "");
  const testimonial = kind === "testimonial";
  const { busy, error, submit } = useSave("content");
  function payload(fields: FormData, action?: string) {
    return {
      id: entry?.id, kind, slug: fields.get("slug") || entry?.slug || crypto.randomUUID(),
      sort_order: Number(fields.get("sort")), published: action === "publish",
      shared: { image, ...(testimonial ? { name: fields.get("name"), rating: Number(fields.get("rating")) } : {}) },
      translations: Object.fromEntries((["id", "en"] as const).map((language) => [language, {
        title: textValue(fields, language + "-title"), body: textValue(fields, language + "-body"),
      }])),
    };
  }
  return <form className={styles.form} onSubmit={(event) => submit(event, payload)}>
    {kind === "article" && <Field label="Slug artikel"><input name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" defaultValue={entry?.slug} /></Field>}
    <Field label="Urutan tampil"><input name="sort" type="number" min="0" required defaultValue={entry?.sort_order ?? 0} /></Field>
    <UploadImage label={testimonial ? "Foto pemberi testimoni" : "Foto konten"} current={image} onChange={setImage} />
    {testimonial && <>
      <Field label="Nama"><input name="name" defaultValue={entry?.shared.name} /></Field>
      <Field label="Rating"><select name="rating" defaultValue={entry?.shared.rating ?? 5}>
        {[1, 2, 3, 4, 5].map((rating) => <option key={rating}>{rating}</option>)}
      </select></Field>
    </>}
    <TranslatedFields>{(language) => <>
      {!testimonial && <Field label="Judul"><input name={language + "-title"} defaultValue={entry?.translations[language]?.title} /></Field>}
      <Field label={testimonial ? "Testimoni" : kind === "article" ? "Isi artikel" : "Deskripsi"}>
        <textarea name={language + "-body"} defaultValue={entry?.translations[language]?.body} />
      </Field>
    </>}</TranslatedFields>
    <Notice>{error}</Notice>
    <SaveButtons publishing busy={busy} />
  </form>;
}

export function SettingsForm({ settings }: { settings: ShopSettings }) {
  const [image, setImage] = useState(settings.qris_image ?? "");
  const [origin, setOrigin] = useState<Pick<Destination, "id" | "label"> | null>(settings.origin_id ? { id: settings.origin_id, label: settings.origin_label ?? "" } : null);
  const [saved, setSaved] = useState(false);
  const { busy, error, submit } = useSave("settings", () => setSaved(true));
  function payload(fields: FormData) {
    setSaved(false);
    return {
      qris_image: image, qris_merchant: fields.get("qris_merchant"), bank_name: fields.get("bank_name"),
      bank_number: fields.get("bank_number"), bank_holder: fields.get("bank_holder"),
      origin_id: origin?.id ?? null, origin_label: origin?.label ?? "",
      couriers: textValue(fields, "couriers").toLowerCase().split(",").map((item) => item.trim()).filter(Boolean),
    };
  }
  return <div className={styles.stack}>
    <h2>Lokasi asal pengiriman</h2>
    <DestinationSearch selected={origin} onSelect={setOrigin} locale="id" />
    <form className={styles.form} onSubmit={(event) => submit(event, payload)}>
      <Field label="Kode kurir RajaOngkir, pisahkan dengan koma (misalnya jne, jnt)">
        <input name="couriers" defaultValue={settings.couriers?.join(", ")} />
      </Field>
      <h2>QRIS</h2>
      <UploadImage label="Unggah gambar QRIS statis" current={image} onChange={setImage} />
      <Field label="Nama merchant"><input name="qris_merchant" defaultValue={settings.qris_merchant} /></Field>
      <h2>Transfer bank</h2>
      <Field label="Nama bank"><input name="bank_name" defaultValue={settings.bank_name} /></Field>
      <Field label="Nomor rekening">
        <input name="bank_number" inputMode="numeric" pattern="[0-9]*" defaultValue={settings.bank_number} />
      </Field>
      <Field label="Nama pemilik rekening"><input name="bank_holder" defaultValue={settings.bank_holder} /></Field>
      {saved && <p role="status">Pengaturan disimpan.</p>}
      <Notice>{error}</Notice>
      <SaveButtons busy={busy} />
    </form>
  </div>;
}
