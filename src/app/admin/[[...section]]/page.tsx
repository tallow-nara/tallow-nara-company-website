import type { ReactNode } from "react";
import type { ShopDatabase } from "../../../lib/commerce/database";
import type { QueryParams } from "../../../lib/commerce/types";
import Link from "next/link";
import { notFound } from "next/navigation";
import { backend, configured, currentAdminUser, isAdmin } from "../../../lib/commerce/supabase";
import { readOrder, shopSettings, value } from "../../../lib/commerce/orders";
import { formatDate, money, orderStates, statusLabel } from "../../../lib/commerce/ui";
import { isAdminSection, adminSections } from "../../../lib/commerce/admin-navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Page } from "../../../components/commerce/Fields";
import AccountForm from "../../../components/commerce/AccountForm";
import { Logout, OrderDetail } from "../../../components/commerce/Order";
import { ContentForm, ProductEditor, SettingsForm } from "../../../components/commerce/AdminForms";
import styles from "../../../components/commerce/Commerce.module.css";

function isOrderState(state: string): state is keyof typeof orderStates {
  return Object.hasOwn(orderStates, state);
}

async function Orders({ db, query }: { db: ShopDatabase; query: QueryParams }) {
  const state = query.state === "" ? "" : typeof query.state === "string" && isOrderState(query.state) ? query.state : "in_review";
  const number = typeof query.number === "string" && /^\d{1,12}$/.test(query.number) ? query.number : "";
  const page = Math.min(99999, Math.max(0, Number.parseInt(String(query.page ?? ""), 10) || 0));
  let request = db.from("shop_orders").select("id,number,state,total,created_at,recipient", { count: "exact" })
    .order("number", { ascending: false }).range(page * 30, page * 30 + 29);
  if (state && !number) request = request.eq("state", state);
  if (number) request = request.eq("number", Number(number));
  const response = await request;
  const orders = value(response) ?? [];
  function pageUrl(next: number) {
    return "/admin?" + new URLSearchParams({ page: String(next), state, number });
  }

  return <div className={styles.stack}>
    <form className="admin-order-filters" action="/admin">
      <label className={styles.field}>Status
        <select name="state" defaultValue={state}>
          <option value="">Semua status</option>
          {Object.entries(orderStates).map(([code, [label]]) => <option key={code} value={code}>{label}</option>)}
        </select>
      </label>
      <label className={styles.field}>Nomor pesanan<Input name="number" type="search" inputMode="numeric" pattern="[0-9]*" defaultValue={number} /></label>
      <Button type="submit">Cari</Button>
    </form>
    {orders.length === 0 ? <p className="admin-empty">Belum ada pesanan pada hasil ini.</p> :
      <div className={styles.scroll}><table className={styles.table}>
        <thead><tr><th>Pesanan</th><th>Penerima</th><th>Status</th><th>Total</th><th>Tanggal</th></tr></thead>
        <tbody>{orders.map((order) => <tr key={order.id}>
          <td><Link href={"/admin/orders/" + order.id} className="text-link">#{order.number}</Link></td>
          <td>{order.recipient.name}</td><td>{statusLabel(order.state, "id")}</td>
          <td>{money(order.total, "id")}</td><td>{formatDate(order.created_at, "id")}</td>
        </tr>)}</tbody>
      </table></div>}
    <div className={styles.row}>
      {page > 0 && <Link href={pageUrl(page - 1)} className="text-link">Sebelumnya</Link>}
      {(page + 1) * 30 < (response.count ?? 0) && <Link href={pageUrl(page + 1)} className="text-link">Berikutnya</Link>}
    </div>
  </div>;
}

export default async function Admin({ params, searchParams }: PageProps<"/admin/[[...section]]">) {
  const [section = "orders", id, extra] = (await params).section ?? [];
  if (!isAdminSection(section) || extra || (id && (section !== "orders" ||
    !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)))) notFound();
  if (!configured()) return <Page title="Dashboard"><p>Layanan admin belum dikonfigurasi.</p></Page>;
  const user = await currentAdminUser();
  if (!user) {
    const startRecovery = (await searchParams).recover === "1";
    return <Page title="Masuk ke dashboard" narrow>
      <AccountForm key={String(startRecovery)} locale="id" admin next="/admin" startRecovery={startRecovery} />
    </Page>;
  }
  if (!isAdmin(user)) return <Page title="Akses admin diperlukan" narrow><Logout locale="id" next="/admin" /></Page>;

  const db = backend();
  if (id) {
    const order = value(await readOrder(db, id));
    if (!order) notFound();
    return <AdminPage title={"Pesanan #" + order.number}><OrderDetail order={order} locale="id" admin /></AdminPage>;
  }
  const { label: title } = adminSections[section];
  let view;
  if (section === "orders") view = <Orders db={db} query={await searchParams} />;
  else if (section === "settings") view = <SettingsForm settings={await shopSettings(db)} />;
  else if (section === "products") {
    const products = value(await db.from("catalog_products").select("*,catalog_variants(*)").order("sort_order"));
    view = <div className={styles.stack}>
      <details className={styles.panel}><summary>Tambah produk</summary><ProductEditor /></details>
      {products?.map((product) => <details className={styles.panel} key={product.id}>
        <summary>{product.translations.id?.name || product.slug} · {product.published ? "Terbit" : "Draf"}</summary>
        <ProductEditor product={product} />
      </details>)}
    </div>;
  } else {
    const entries = value(await db.from("site_content").select("*").eq("kind", section).order("sort_order"));
    view = <div className={styles.stack}>
      <details className={styles.panel}><summary>Tambah {title.toLowerCase()}</summary><ContentForm kind={section} /></details>
      {entries?.map((entry) => <details className={styles.panel} key={entry.id}>
        <summary>{entry.shared.name || entry.translations.id?.title || entry.slug} · {entry.published ? "Terbit" : "Draf"}</summary>
        <ContentForm entry={entry} kind={section} />
      </details>)}
    </div>;
  }

  return <AdminPage title={title}>{view}</AdminPage>;
}

function AdminPage({ title, children }: { title: string; children: ReactNode }) {
  return <section className="admin-page">
    <h1>{title}</h1>
    <div className="admin-page-content">{children}</div>
  </section>;
}
