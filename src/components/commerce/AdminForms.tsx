"use client";

import type { ChangeEvent, FormEvent, ReactNode } from "react";
import type { AdminProduct, ContentRow, ProductRow, VariantRow } from "../../lib/commerce/database";
import type { ContentKind, Destination, GalleryImage, Locale, ShopSettings } from "../../lib/commerce/types";
import { useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { FileText, Images, Landmark, Languages, Layers, Package, QrCode, Save, Truck, Upload } from "lucide-react";
import { AdminFormSection } from "@/components/admin/admin-form-section";
import { adminSections } from "@/lib/commerce/admin-navigation";
import { api, courierCodes, courierLabel, errorLabel, isTestVariant } from "../../lib/commerce/ui";
import { AdminDisclosure, AdminField as Field, AdminNotice as Notice } from "@/components/admin/admin-controls";
import { Button } from "@/components/ui/button";
import { LoadingStatus } from "@/components/ui/loading-indicator";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { DestinationSearch } from "./DestinationSearch";
import styles from "./Commerce.module.css";

type SaveAction = "draft" | "publish" | "save";

function SaveButtons({ action, uploading, publishing }: { action: SaveAction | null; uploading?: boolean; publishing?: boolean }) {
  const disabled = action !== null || uploading;
  return <div className="admin-save-actions">
    {publishing ? <>
      <Button type="submit" variant="outline" name="save" value="draft" disabled={disabled}
        pendingLabel={action === "draft" && "Menyimpan draf…"}>Simpan draf</Button>
      <Button type="submit" name="save" value="publish" disabled={disabled}
        pendingLabel={action === "publish" && "Menerbitkan…"}><Upload aria-hidden />Terbitkan</Button>
    </> : <Button type="submit" disabled={disabled} pendingLabel={action === "save" && "Menyimpan…"}>
      <Save aria-hidden />Simpan perubahan
    </Button>}
  </div>;
}

function useSave<T>(section: string, { onSaved, redirectTo }: { onSaved?: (saved: T) => void; redirectTo?: string } = {}) {
  const [action, setAction] = useState<SaveAction>("save");
  const [leaving, setLeaving] = useState(false);
  const [saving, startSaving] = useTransition();
  const activeAction = saving || leaving ? action : null;
  const [error, setError] = useState("");
  function submit(event: FormEvent<HTMLFormElement>, getData: (fields: FormData, action?: string) => object, uploading = false) {
    event.preventDefault();
    if (activeAction || uploading) return;
    const fields = new FormData(event.currentTarget);
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const value = submitter instanceof HTMLButtonElement ? submitter.value : undefined;
    setAction(value === "draft" || value === "publish" ? value : "save");
    setError("");
    startSaving(async () => {
      try {
        const saved = await api<T>("admin/" + section, getData(fields, value));
        if (onSaved) {
          startSaving(() => onSaved(saved));
        } else {
          if (redirectTo) window.location.replace(redirectTo);
          else window.location.reload();
          setLeaving(true);
        }
      } catch (failure) {
        setError(errorLabel(failure, "id"));
      }
    });
  }
  return { action: activeAction, error, submit };
}

function UploadImage({ current, onChange, onUploading, label, disabled }: {
  current?: string; onChange: (url: string) => void; label: string; onUploading: (pending: boolean) => void; disabled: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file || busy || disabled) return;
    onUploading(true);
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
      onUploading(false);
      event.target.value = "";
    }
  }

  return <div className="admin-upload">
    {current && <Image src={current} alt={label} width={180} height={180} className={styles.preview} unoptimized />}
    <Field label={label} hint="JPG, PNG, atau WebP hingga 4 MB.">
      <Input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy || disabled} onChange={upload} />
    </Field>
    <LoadingStatus active={busy} label="Mengunggah foto…" />
    {current && <div><Button type="button" variant="outline" disabled={busy || disabled} onClick={() => onChange("")}>Lepas foto</Button></div>}
    <Notice>{error}</Notice>
  </div>;
}

function TranslatedFields({ children }: { children: (locale: Locale) => ReactNode }) {
  return <Tabs defaultValue="id">
    <TabsList aria-label="Bahasa konten">
      <TabsTrigger value="id">Indonesia</TabsTrigger>
      <TabsTrigger value="en">Inggris</TabsTrigger>
    </TabsList>
    {(["id", "en"] as const).map((locale) => (
      <TabsContent key={locale} value={locale} forceMount className="grid gap-4 pt-2 data-[state=inactive]:hidden">
        {children(locale)}
      </TabsContent>
    ))}
  </Tabs>;
}

function textValue(fields: FormData, name: string) {
  return String(fields.get(name) ?? "");
}
function paragraphs(input: string) {
  return input.split("\n").map((line) => line.trim()).filter(Boolean);
}

function ProductForm({ product, onSaved }: { product?: ProductRow; onSaved: (product: ProductRow) => void }) {
  const [gallery, setGallery] = useState<GalleryImage[]>(product?.shared.gallery ?? []);
  const [uploading, setUploading] = useState(false);
  const { action, error, submit } = useSave<ProductRow>("products", { onSaved });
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

  return <form onSubmit={(event) => submit(event, payload, uploading)} className="admin-editor">
    <AdminFormSection icon={<Package />} title="Identitas produk">
      <Field label="Slug" hint={product ? "Alamat produk sudah ditetapkan." : "Gunakan huruf kecil dan tanda hubung untuk alamat produk."}><Input name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" readOnly={Boolean(product)} defaultValue={product?.slug} /></Field>
      <div className="admin-field-pair">
        <Field label="Nomor BPOM"><Input name="bpom" defaultValue={product?.shared.bpom ?? ""} /></Field>
        <Field label="Urutan tampil"><Input name="sort" type="number" min="0" defaultValue={product?.sort_order ?? 0} required /></Field>
      </div>
    </AdminFormSection>
    <AdminFormSection icon={<Languages />} title="Informasi produk" description="Lengkapi kedua bahasa sebelum menerbitkan produk.">
      <TranslatedFields>{(language) => {
        const copy = product?.translations[language];
        return <>
          <div className="admin-field-pair">
            <Field label="Nama produk"><Input name={language + "-name"} defaultValue={copy?.name} /></Field>
            <Field label="Kategori"><Input name={language + "-category"} defaultValue={copy?.category} /></Field>
          </div>
          <Field label="Deskripsi"><Textarea name={language + "-description"} defaultValue={copy?.description} /></Field>
          <Field label="Cara penggunaan" hint="Tulis satu langkah per baris dengan format judul | petunjuk.">
            <Textarea name={language + "-steps"} defaultValue={copy?.steps?.map(({ title, text }) => title ? title + " | " + text : text).join("\n")} />
          </Field>
          <Field label="Bahan" hint="Tulis satu bahan per baris."><Textarea name={language + "-ingredients"} defaultValue={copy?.ingredients?.join("\n")} /></Field>
          <Field label="Instruksi keamanan dan perawatan"><Textarea name={language + "-safety"} defaultValue={copy?.safety} /></Field>
          <Field label="Teks alternatif foto utama"><Input name={language + "-imageAlt"} defaultValue={copy?.imageAlt} /></Field>
        </>;
      }}</TranslatedFields>
    </AdminFormSection>
    <AdminFormSection icon={<Images />} title="Galeri produk" description="Foto pertama menjadi foto utama di katalog.">
      {gallery.map((entry, index) => <Card key={entry.src} className="gallery-entry"><CardContent className="gallery-fields">
        <Image src={entry.src} alt={entry.alt} unoptimized width={120} height={120} className={styles.preview} />
        <Field label="Teks alternatif foto Indonesia"><Input value={entry.alt} onChange={(event) => {
          const alt = event.target.value;
          setGallery((items) => items.map((item) => item.src === entry.src ? { ...item, alt } : item));
        }} /></Field>
        <Field label="Teks alternatif foto Inggris"><Input value={entry.alt_en ?? ""} onChange={(event) => {
          const alt_en = event.target.value;
          setGallery((items) => items.map((item) => item.src === entry.src ? { ...item, alt_en } : item));
        }} /></Field>
        <div className={styles.row}>
          {index > 0 && <Button type="button" variant="outline" onClick={() =>
            setGallery((items) => [entry, ...items.filter((item) => item.src !== entry.src)])}>Jadikan foto utama</Button>}
          <Button type="button" variant="outline" onClick={() =>
            setGallery((items) => items.filter((item) => item.src !== entry.src))}>Lepas foto</Button>
        </div>
      </CardContent></Card>)}
      {gallery.length < 12 && <UploadImage disabled={action !== null} onUploading={setUploading} label="Tambah foto galeri" onChange={(src) =>
        setGallery((items) => [...items, { src, alt: "", type: "photo" }])} />}
    </AdminFormSection>
    <Notice>{error}</Notice>
    <SaveButtons publishing action={action} uploading={uploading} />
  </form>;
}

function VariantForm({ variant, productId }: { variant?: VariantRow; productId: string }) {
  const { action, error, submit } = useSave("variants");
  function payload(fields: FormData) {
    return {
      id: variant?.id, previous_stock: variant?.stock, product_id: productId, sku: fields.get("sku"), label: fields.get("label"), label_en: fields.get("label_en"),
      price: Number(fields.get("price")), weight_grams: Number(fields.get("weight")),
      stock: Number(fields.get("stock")), active: fields.has("active"),
    };
  }
  return <form className={styles.form} onSubmit={(event) => submit(event, payload)}>
    {variant && isTestVariant(variant) && <Notice error={false}>
      Varian uji coba disembunyikan dari katalog. Isi ukuran atau isi kemasan dan periksa harga sebelum mengaktifkannya.
    </Notice>}
    <div className="admin-field-pair">
      <Field label="SKU"><Input name="sku" defaultValue={variant?.sku} maxLength={80} required /></Field>
      <Field label="Nama varian (Indonesia)" hint="Cantumkan ukuran atau isi kemasan yang diterima pelanggan."><Input name="label" defaultValue={variant?.label} maxLength={120} required /></Field>
      <Field label="Nama varian (Inggris, opsional)"><Input name="label_en" defaultValue={variant?.label_en} maxLength={120} /></Field>
      <Field label="Harga (Rp)"><Input name="price" type="number" min="1" max="100000000" defaultValue={variant?.price} required /></Field>
      <Field label="Berat kirim (gram)"><Input name="weight" type="number" min="1" max="100000" defaultValue={variant?.weight_grams} required /></Field>
      <Field label={"Stok fisik · " + (variant?.reserved ?? 0) + " ditahan"}>
        <Input name="stock" type="number" min={variant?.reserved ?? 0} defaultValue={variant?.stock ?? 0} required />
      </Field>
    </div>
    <Field label="Aktif untuk dibeli" horizontal><Checkbox name="active" defaultChecked={variant?.active} /></Field>
    <Notice>{error}</Notice>
    <SaveButtons action={action} />
  </form>;
}

export function ProductEditor({ product }: { product?: AdminProduct }) {
  const router = useRouter();
  const [saved, setSaved] = useState<ProductRow | null>(null);
  const current = saved ?? product;
  const variants = product?.catalog_variants ?? [];
  function savedProduct(record: ProductRow) {
    setSaved(record);
    if (!product) router.replace("/admin/products?edit=" + encodeURIComponent(record.id), { scroll: false });
    else router.refresh();
  }

  return <div className="admin-editor">
    <ProductForm product={current} onSaved={savedProduct} />
    {saved && <Notice error={false}>Produk tersimpan sebagai {saved.published ? "terbit" : "draf"}.</Notice>}
    {current && <AdminFormSection icon={<Layers />} title="Varian dan stok" description="Atur harga, berat kirim, dan stok per varian.">
      {variants.map((variant) => <AdminDisclosure key={variant.id} title={variant.label + " · " + variant.sku}>
        <VariantForm variant={variant} productId={current.id} />
      </AdminDisclosure>)}
      <AdminDisclosure title="Tambah varian"><VariantForm productId={current.id} /></AdminDisclosure>
    </AdminFormSection>}
  </div>;
}

export function ContentForm({ entry, kind }: { entry?: ContentRow; kind: ContentKind }) {
  const [image, setImage] = useState(entry?.shared.image ?? "");
  const testimonial = kind === "testimonial";
  const [uploading, setUploading] = useState(false);
  const { action, error, submit } = useSave("content", { redirectTo: adminSections[kind].href });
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
  return <form className="admin-editor" onSubmit={(event) => submit(event, payload, uploading)}>
    <AdminFormSection icon={<FileText />} title={testimonial ? "Pemberi testimoni" : "Rincian " + adminSections[kind].label.toLowerCase()}>
      {testimonial && <Field label="Nama pelanggan"><Input name="name" defaultValue={entry?.shared.name} /></Field>}
      <div className="admin-field-pair">
        {kind === "article" && <Field label="Slug artikel"><Input name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" defaultValue={entry?.slug} /></Field>}
        {testimonial && <Field label="Rating"><NativeSelect name="rating" defaultValue={entry?.shared.rating ?? 5}>
          {[1, 2, 3, 4, 5].map((rating) => <NativeSelectOption key={rating} value={rating}>{rating} bintang</NativeSelectOption>)}
        </NativeSelect></Field>}
        <Field label="Urutan tampil"><Input name="sort" type="number" min="0" required defaultValue={entry?.sort_order ?? 0} /></Field>
      </div>
      <UploadImage disabled={action !== null} label={testimonial ? "Foto pemberi testimoni" : "Foto sampul"} current={image} onChange={setImage} onUploading={setUploading} />
    </AdminFormSection>
    <AdminFormSection icon={<Languages />} title="Teks dan terjemahan" description="Lengkapi kedua bahasa sebelum menerbitkan konten.">
      <TranslatedFields>{(language) => <>
        {!testimonial && <Field label="Judul"><Input name={language + "-title"} defaultValue={entry?.translations[language]?.title} /></Field>}
        <Field label={testimonial ? "Testimoni" : kind === "article" ? "Isi artikel" : "Deskripsi"}>
          <Textarea rows={kind === "article" ? 10 : 4} name={language + "-body"} defaultValue={entry?.translations[language]?.body} />
        </Field>
      </>}</TranslatedFields>
    </AdminFormSection>
    <Notice>{error}</Notice>
    <SaveButtons publishing action={action} uploading={uploading} />
  </form>;
}

export function SettingsForm({ settings }: { settings: ShopSettings }) {
  const [uploading, setUploading] = useState(false);
  const [image, setImage] = useState(settings.qris_image ?? "");
  const [origin, setOrigin] = useState<Pick<Destination, "id" | "label"> | null>(settings.origin_id ? { id: settings.origin_id, label: settings.origin_label ?? "" } : null);
  const [saved, setSaved] = useState(false);
  const { action, error, submit } = useSave("settings", { onSaved: () => setSaved(true) });
  function payload(fields: FormData) {
    setSaved(false);
    return {
      qris_image: image, qris_merchant: fields.get("qris_merchant"), bank_name: fields.get("bank_name"),
      bank_number: fields.get("bank_number"), bank_holder: fields.get("bank_holder"),
      origin_id: origin?.id ?? null, origin_label: origin?.label ?? "",
      couriers: fields.getAll("couriers"), pickup_address: textValue(fields, "pickup_address"),
    };
  }
  return <div className="admin-editor" onChange={() => setSaved(false)}>
    <AdminFormSection icon={<Truck />} title="Pengiriman" description="Lokasi asal dan kurir digunakan untuk menghitung ongkir saat checkout.">
      <DestinationSearch selected={origin} onSelect={(destination) => { setOrigin(destination); setSaved(false); }} disabled={action !== null} locale="id" admin />
      <fieldset><legend>Kurir aktif</legend>{courierCodes.map(code => <label key={code} className="mr-4 inline-flex items-center gap-2">
        <input type="checkbox" name="couriers" value={code} form="store-settings" defaultChecked={settings.couriers?.includes(code)} />{courierLabel(code)}
      </label>)}</fieldset>
      <Field label="Alamat self pick up" hint="Isi alamat untuk mengaktifkan pengambilan di toko. Kosongkan untuk menonaktifkannya.">
        <Textarea name="pickup_address" form="store-settings" maxLength={500} defaultValue={settings.pickup_address ?? ""} />
      </Field>
    </AdminFormSection>
    <form id="store-settings" className="admin-editor" onSubmit={(event) => submit(event, payload, uploading)}>
      <AdminFormSection icon={<QrCode />} title="QRIS" description="Kode QR dan nama merchant yang dilihat pelanggan saat membayar.">
        <Field label="Nama merchant"><Input name="qris_merchant" defaultValue={settings.qris_merchant} /></Field>
        <UploadImage disabled={action !== null} label="Gambar QRIS statis" current={image} onChange={(url) => { setImage(url); setSaved(false); }} onUploading={setUploading} />
      </AdminFormSection>
      <AdminFormSection icon={<Landmark />} title="Transfer bank" description="Rekening tujuan untuk pembayaran melalui transfer.">
        <div className="admin-field-pair">
          <Field label="Nama bank"><Input name="bank_name" defaultValue={settings.bank_name} /></Field>
          <Field label="Nomor rekening"><Input name="bank_number" inputMode="numeric" pattern="[0-9]*" defaultValue={settings.bank_number} /></Field>
        </div>
        <Field label="Nama pemilik rekening"><Input name="bank_holder" defaultValue={settings.bank_holder} /></Field>
      </AdminFormSection>
      {saved && <Notice error={false}>Pengaturan disimpan.</Notice>}
      <Notice>{error}</Notice>
      <SaveButtons action={action} uploading={uploading} />
    </form>
  </div>;
}
