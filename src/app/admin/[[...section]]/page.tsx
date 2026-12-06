import { NavigationLink as Link } from "@/components/ui/navigation-progress";
import { AdminTeam } from "@/components/admin/admin-team";
import { notFound } from "next/navigation";
import { AdminCollection } from "@/components/admin/admin-collection";
import { AdminNotice } from "@/components/admin/admin-controls";
import { AdminOrders } from "@/components/admin/admin-orders";
import { AdminPage } from "@/components/admin/admin-page";
import AccountForm from "@/components/commerce/AccountForm";
import { ContentForm, ProductEditor, SettingsForm } from "@/components/commerce/AdminForms";
import { Page } from "@/components/commerce/Fields";
import { Logout, OrderDetail } from "@/components/commerce/Order";
import { adminSections, isAdminSection, orderListFilters, orderListQuery } from "@/lib/commerce/admin-navigation";
import { readOrder, shopSettings, value } from "@/lib/commerce/orders";
import { backend, configured, currentAdminUser, isAdmin } from "@/lib/commerce/supabase";
import { formatDate, isTestVariant } from "@/lib/commerce/ui";

const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;

export default async function Admin({ params, searchParams }: PageProps<"/admin/[[...section]]">) {
  const [section = "orders", id, extra] = (await params).section ?? [];
  if (!isAdminSection(section) || extra || (id && (section !== "orders" || !uuid.test(id)))) notFound();
  if (!configured()) return <Page title="Dashboard"><AdminNotice>Layanan admin belum dikonfigurasi.</AdminNotice></Page>;
  const user = await currentAdminUser();
  const query = await searchParams;
  const orderQuery = section === "orders" ? orderListQuery(orderListFilters(query)) : "";
  if (!user) {
    const startRecovery = query.recover === "1";
    return <Page title="Masuk ke dashboard" narrow>
      <AccountForm key={String(startRecovery)} locale="id" admin next={(id ? "/admin/orders/" + id : adminSections[section].href) + orderQuery} startRecovery={startRecovery} />
    </Page>;
  }
  if (!isAdmin(user)) return <Page title="Akses admin diperlukan" narrow>
    <p>Sudah mendapat undangan? <Link className="text-link" href="/admin/join">Terima akses admin</Link></p>
    <Logout locale="id" next="/admin" admin />
  </Page>;

  const db = backend();
  const { label, href } = adminSections[section];
  const back = { href: href + orderQuery, label: "Kembali ke daftar " + label.toLowerCase() };
  if (id) {
    const order = value(await readOrder(db, id));
    if (!order) notFound();
    return <AdminPage title={"Pesanan #" + order.number} description={formatDate(order.created_at, "id")} back={back}>
      <OrderDetail order={order} locale="id" admin />
    </AdminPage>;
  }
  if (section === "team") return <AdminTeam db={db} query={query} />;
  if (section === "orders") return <AdminOrders db={db} query={query} />;
  if (section === "settings") return <AdminPage title={label} description="Atur asal pengiriman, kurir, dan metode pembayaran toko.">
    <SettingsForm settings={await shopSettings(db)} />
  </AdminPage>;

  const edit = query.edit;
  if (edit !== undefined && (typeof edit !== "string" || !(section === "products" ? /^[a-z0-9-]{1,50}$/ : uuid).test(edit))) notFound();
  if (edit || query.buat === "1") {
    const title = (edit ? "Edit " : "Tambah ") + label.toLowerCase();
    if (section === "products") {
      const product = edit ? value(await db.from("catalog_products").select("*,catalog_variants(*)").eq("id", edit).maybeSingle()) : null;
      if (edit && !product) notFound();
      return <AdminPage title={title} description={product?.translations.id?.name || product?.slug} back={back}>
        <ProductEditor key={product?.id ?? "new"} product={product ?? undefined} />
      </AdminPage>;
    }
    const entry = edit ? value(await db.from("site_content").select("*").eq("kind", section).eq("id", edit).maybeSingle()) : null;
    if (edit && !entry) notFound();
    return <AdminPage title={title} description={entry?.shared.name || entry?.translations.id?.title} back={back}>
      <ContentForm key={entry?.id ?? section} entry={entry ?? undefined} kind={section} />
    </AdminPage>;
  }

  if (section === "products") {
    const products = value(await db.from("catalog_products").select("id,slug,published,sort_order,shared,translations,catalog_variants(active,stock,reserved,label,label_en)").order("sort_order")) ?? [];
    return <AdminCollection key={section} section={section} items={products.map((p) => ({
      id: p.id, title: p.translations.id?.name || p.slug, detail: p.translations.id?.category || p.slug,
      image: p.shared.image, published: p.published, sort: p.sort_order, variantCount: p.catalog_variants.length,
      testVariantCount: p.catalog_variants.filter(isTestVariant).length,
      stock: p.catalog_variants.reduce((sum, v) => sum + (v.active && !isTestVariant(v) ? Math.max(0, v.stock - v.reserved) : 0), 0),
    }))} />;
  }
  const entries = value(await db.from("site_content").select("*").eq("kind", section).order("sort_order")) ?? [];
  return <AdminCollection key={section} section={section} items={entries.map((entry) => ({
    id: entry.id, title: entry.shared.name || entry.translations.id?.title || entry.slug,
    detail: entry.translations.id?.body || "", published: entry.published, sort: entry.sort_order,
    image: entry.shared.image, rating: entry.shared.rating,
  }))} />;
}
