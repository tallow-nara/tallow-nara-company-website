import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight, ClipboardCheck, PackageCheck, Search, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Pagination, PaginationContent, PaginationItem } from "@/components/ui/pagination";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { value } from "@/lib/commerce/orders";
import { formatDate, money, orderStates } from "@/lib/commerce/ui";
import type { ShopDatabase } from "@/lib/commerce/database";
import type { QueryParams } from "@/lib/commerce/types";
import { AdminField } from "./admin-controls";
import { AdminEmpty, AdminPage, OrderBadge } from "./admin-page";

const queues = [
  { state: "in_review", title: "Menunggu verifikasi", icon: ClipboardCheck, tone: "amber" },
  { state: "paid", title: "Siap dikirim", icon: PackageCheck, tone: "green" },
  { state: "shipped", title: "Sudah dikirim", icon: Truck, tone: "blue" },
] as const;
const pageSize = 30;

function isOrderState(state: string): state is keyof typeof orderStates {
  return Object.hasOwn(orderStates, state);
}

export async function AdminOrders({ db, query }: { db: ShopDatabase; query: QueryParams }) {
  const number = typeof query.number === "string" && /^\d{1,12}$/.test(query.number) ? query.number : "";
  const state = number || query.state === "" ? "" :
    typeof query.state === "string" && isOrderState(query.state) ? query.state : "in_review";
  const page = Math.min(99999, Math.max(0, Number.parseInt(String(query.page ?? ""), 10) || 0));
  let request = db.from("shop_orders").select("id,number,state,total,created_at,recipient", { count: "exact" })
    .order("number", { ascending: false }).range(page * pageSize, (page + 1) * pageSize - 1);
  if (state) request = request.eq("state", state);
  if (number) request = request.eq("number", Number(number));
  const [response, counts] = await Promise.all([
    request,
    Promise.all(queues.map(({ state }) => db.from("shop_orders").select("id", { count: "exact", head: true }).eq("state", state))),
  ]);
  const orders = value(response) ?? [];
  const total = response.count ?? orders.length;
  function pageUrl(next: number) {
    return "/admin?" + new URLSearchParams({ page: String(next), state, number });
  }

  return <AdminPage title="Pesanan" description="Verifikasi pembayaran dan pantau pengiriman pesanan pelanggan.">
    <div className="admin-queues">
      {queues.map(({ state: code, title, icon: Icon, tone }, index) => <Card key={code} className="queue-card" data-tone={tone}>
        <Link href={"/admin?state=" + code} aria-current={state === code ? "true" : undefined}>
          <span className="queue-label"><span className="admin-icon"><Icon aria-hidden size={18} /></span>{title}</span>
          <span className="queue-value">{counts[index].error ? "—" : (counts[index].count ?? 0).toLocaleString("id-ID")}</span>
          <ArrowUpRight className="queue-arrow" aria-hidden size={16} />
        </Link>
      </Card>)}
    </div>
    <Card className="admin-panel">
      <div className="admin-panel-heading"><h2>Daftar pesanan</h2><span className="admin-count">{total.toLocaleString("id-ID")}</span></div>
      <form key={state + ":" + number} className="admin-order-filter" action="/admin">
        <AdminField label="Nomor pesanan">
          <Input name="number" type="search" inputMode="numeric" pattern="[0-9]*" maxLength={12} defaultValue={number} placeholder="Cari nomor pesanan" />
        </AdminField>
        <AdminField label="Status pesanan">
          <NativeSelect name="state" defaultValue={state}>
            <NativeSelectOption value="">Semua status</NativeSelectOption>
            {Object.entries(orderStates).map(([code, [label]]) => <NativeSelectOption key={code} value={code}>{label}</NativeSelectOption>)}
          </NativeSelect>
        </AdminField>
        <Button type="submit"><Search aria-hidden />Cari</Button>
      </form>
      {orders.length > 0 ? <Table className="admin-table orders-table" aria-label="Daftar pesanan">
        <TableHeader><TableRow>
          <TableHead>Pesanan</TableHead><TableHead>Penerima</TableHead><TableHead>Status</TableHead><TableHead>Total</TableHead>
        </TableRow></TableHeader>
        <TableBody>{orders.map((order) => <TableRow key={order.id}>
          <TableCell><Link className="order-number" href={"/admin/orders/" + order.id}>#{order.number}<ArrowUpRight aria-hidden size={13} /></Link>
            <time className="cell-note" dateTime={order.created_at}>{formatDate(order.created_at, "id")}</time>
          </TableCell>
          <TableCell>{order.recipient.name}</TableCell>
          <TableCell><OrderBadge state={order.state} /></TableCell>
          <TableCell className="order-total">{money(order.total, "id")}</TableCell>
        </TableRow>)}</TableBody>
      </Table> : <AdminEmpty icon={<ClipboardCheck aria-hidden />} title={state === "in_review" && !page ? "Tidak ada pembayaran yang menunggu verifikasi" : "Tidak ada pesanan yang ditemukan"}
        description={number ? "Periksa kembali nomor pesanan atau tampilkan semua pesanan." : state || page ? "Lihat semua pesanan untuk memeriksa status lainnya." : "Pesanan pelanggan akan muncul di sini."}>
        {(state || number || page > 0) && <Button asChild variant="outline" size="sm"><Link href="/admin?state=">Lihat semua pesanan</Link></Button>}
      </AdminEmpty>}
      {(page > 0 || (page + 1) * pageSize < total) && <div className="admin-pagination">
        <span>Halaman {page + 1}</span>
        <Pagination aria-label="Halaman pesanan"><PaginationContent>
          {page > 0 && <PaginationItem><Button asChild variant="outline" size="sm"><Link href={pageUrl(page - 1)}><ChevronLeft aria-hidden />Sebelumnya</Link></Button></PaginationItem>}
          {(page + 1) * pageSize < total && <PaginationItem><Button asChild variant="outline" size="sm"><Link href={pageUrl(page + 1)}>Berikutnya<ChevronRight aria-hidden /></Link></Button></PaginationItem>}
        </PaginationContent></Pagination>
      </div>}
    </Card>
  </AdminPage>;
}
