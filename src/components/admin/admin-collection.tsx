"use client";

import { useState } from "react";
import Image from "next/image";
import { NavigationLink as Link } from "@/components/ui/navigation-progress";
import { Award, BookOpen, ImageIcon, MessageSquareQuote, Package, Pencil, Plus, Search, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { adminSections } from "@/lib/commerce/admin-navigation";
import type { ContentKind } from "@/lib/commerce/types";
import { AdminEmpty, AdminPage, PublicationBadge } from "./admin-page";

export type CollectionItem = {
  id: string; title: string; detail: string; image: string; published: boolean; sort: number;
  variantCount?: number; stock?: number; rating?: number; testVariantCount?: number;
};

const collections = {
  products: { icon: Package, description: "Kelola katalog produk, varian, dan stok toko." },
  achievement: { icon: Award, description: "Kelola pencapaian Tallownara yang ditampilkan di situs." },
  testimonial: { icon: MessageSquareQuote, description: "Pilih dan kelola pengalaman pelanggan yang ditampilkan di situs." },
  article: { icon: BookOpen, description: "Tulis, sunting, dan terbitkan artikel Tallownara." },
};

function ItemImage({ item, product = false }: { item: CollectionItem; product?: boolean }) {
  return <span className={product ? "product-thumb" : "content-cover"}>
    {item.image ? <Image src={item.image} alt="" width={product ? 96 : 640} height={product ? 96 : 320} unoptimized /> :
      <ImageIcon aria-hidden size={product ? 20 : 28} />}
  </span>;
}

export function AdminCollection({ section, items }: { section: "products" | ContentKind; items: CollectionItem[] }) {
  const [filter, setFilter] = useState<"all" | "published" | "draft">("all");
  const [search, setSearch] = useState("");
  const { href, label } = adminSections[section];
  const { icon: Icon, description } = collections[section];
  const singular = label.toLowerCase();
  const published = items.filter((item) => item.published).length;
  const term = search.trim().toLocaleLowerCase("id");
  const visible = items.filter((item) => (filter === "all" || item.published === (filter === "published"))
    && (item.title + " " + item.detail).toLocaleLowerCase("id").includes(term));
  const tabs = [["all", "Semua", items.length], ["published", "Terbit", published], ["draft", "Draf", items.length - published]] as const;
  const editUrl = (item: CollectionItem) => href + "?edit=" + encodeURIComponent(item.id);
  const testimonial = section === "testimonial";

  return <AdminPage title={label} description={description} action={
    <Button asChild><Link href={href + "?buat=1"}><Plus aria-hidden />Tambah {singular}</Link></Button>
  }>
    <Card className="admin-panel">
      <div className="collection-toolbar">
        <div className="collection-filters" role="group" aria-label="Status publikasi">
          {tabs.map(([code, text, count]) => <Button key={code} type="button" variant="ghost" size="sm"
            aria-pressed={code === filter} onClick={() => setFilter(code)}>
            {text}<span aria-hidden>{count}</span>
          </Button>)}
        </div>
        <label className="collection-search"><Search aria-hidden size={16} />
          <Input type="search" aria-label={"Cari " + singular} placeholder={"Cari " + singular} value={search} onChange={(event) => setSearch(event.target.value)} />
        </label>
      </div>
      {!visible.length ? <AdminEmpty icon={<Icon aria-hidden />} title={items.length ? label + " tidak ditemukan" : "Belum ada " + singular}
        description={items.length ? "Coba kata kunci atau status publikasi lain." : "Gunakan tombol Tambah " + singular + " untuk membuat entri pertama."}>
        {items.length > 0 && <Button type="button" size="sm" variant="outline" onClick={() => { setFilter("all"); setSearch(""); }}>Hapus filter</Button>}
      </AdminEmpty> : section === "products" ? <Table className="admin-table products-table" aria-label="Daftar produk">
        <TableHeader><TableRow>
          <TableHead>Produk</TableHead><TableHead>Varian</TableHead><TableHead>Stok tersedia</TableHead><TableHead>Status</TableHead><TableHead><span className="sr-only">Tindakan</span></TableHead>
        </TableRow></TableHeader>
        <TableBody>{visible.map((item) => <TableRow key={item.id}>
          <TableCell><Link className="product-identity" href={editUrl(item)}><ItemImage item={item} product />
            <span><strong>{item.title}</strong><span className="cell-note">{item.detail}</span></span>
          </Link></TableCell>
          <TableCell><span className="mobile-label">Varian </span>{item.variantCount}
            {!!item.testVariantCount && <span className="cell-note">{item.testVariantCount} uji coba</span>}
          </TableCell>
          <TableCell><span className="mobile-label">Stok </span>{item.stock} unit</TableCell>
          <TableCell><PublicationBadge published={item.published} /></TableCell>
          <TableCell><Button variant="ghost" size="icon-sm" asChild><Link href={editUrl(item)} aria-label={"Edit " + item.title}><Pencil aria-hidden /></Link></Button></TableCell>
        </TableRow>)}</TableBody>
      </Table> : <div className="content-gallery">
        {visible.map((item) => <Card key={item.id} className="content-card">
          <Link href={editUrl(item)} aria-label={"Edit " + item.title}>
            {!testimonial && <ItemImage item={item} />}
            <div className="content-card-body">
              <div className="content-meta"><PublicationBadge published={item.published} /><span>Urutan {item.sort}</span></div>
              {testimonial && item.rating != null && <span className="review-rating" aria-label={"Rating " + item.rating + " dari 5"}>
                {Array.from({ length: 5 }, (_, i) => <Star key={i} size={14} fill={i < (item.rating ?? 0) ? "currentColor" : "none"} aria-hidden />)}
              </span>}
              {testimonial ? <div className="review-author">
                {item.image && <Image src={item.image} alt="" width={40} height={40} unoptimized />}
                <h2>{item.title}</h2>
              </div> : <h2>{item.title}</h2>}
              {item.detail && <p>{item.detail}</p>}
              <span className="edit-text"><Pencil size={13} aria-hidden />Edit {singular}</span>
            </div>
          </Link>
        </Card>)}
      </div>}
    </Card>
  </AdminPage>;
}
