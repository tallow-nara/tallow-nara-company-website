import { NavigationLink as Link } from "@/components/ui/navigation-progress";
import { History, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminFormSection } from "./admin-form-section";
import { AdminPage } from "./admin-page";
import { CopyActivationLink, InvitationAction, InviteAdminForm } from "./admin-invitation-actions";
import type { ShopDatabase } from "@/lib/commerce/database";
import type { QueryParams } from "@/lib/commerce/types";
import { formatDate } from "@/lib/commerce/ui";
import { value } from "@/lib/commerce/orders";

export async function AdminTeam({ db, query }: { db: ShopDatabase; query: QueryParams }) {
  const page = Math.min(99999, Math.max(0, parseInt(String(query.page), 10) || 0));
  const size = 20;
  const result = await db.from("shop_admin_invitations").select("id,email,expires_at,closed_at,accepted_at")
    .order("created_at", { ascending: false }).order("id").range(page * size, (page + 1) * size);
  const invitations = value(result) ?? [];
  const now = new Date().getTime();

  return <AdminPage title="Tim admin" description="Berikan akses untuk mengelola pesanan, produk, pengaturan toko, dan anggota tim.">
    <div className="admin-editor">
      <AdminFormSection title="Undang admin" icon={<UserPlus />} description="Undangan berlaku tujuh hari dan hanya dapat diterima dengan email yang Anda masukkan.">
        <InviteAdminForm />
        <p className="text-sm text-muted-foreground">Bagikan tautan aktivasi kepada penerima agar mereka dapat masuk atau mendaftar dengan email yang diundang.</p>
        <CopyActivationLink />
      </AdminFormSection>
      <AdminFormSection title="Riwayat undangan" icon={<History />}>
        {invitations.length === 0 && <p>Belum ada undangan di halaman ini.</p>}
        <ul className="grid divide-y">{invitations.slice(0, size).map((invite) => {
          const expired = Date.parse(invite.expires_at) <= now;
          const cancelled = invite.closed_at && Date.parse(invite.closed_at) < Date.parse(invite.expires_at);
          const status = invite.accepted_at ? "Diterima" : cancelled ? "Dibatalkan" : expired ? "Kedaluwarsa" : "Menunggu";
          return <li key={invite.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div className="min-w-0"><strong className="break-all">{invite.email}</strong>
              <p className="text-sm text-muted-foreground">{status} · {formatDate(invite.closed_at || invite.expires_at, "id")}
                {status === "Menunggu" && " (batas aktivasi)"}</p></div>
            {status === "Menunggu" && <InvitationAction cancelId={invite.id} />}
          </li>;
        })}</ul>
        {(page > 0 || invitations.length > size) && <nav className="flex gap-3" aria-label="Halaman riwayat undangan">
          {page > 0 && <Button variant="outline" asChild><Link href={"/admin/team?page=" + (page - 1)}>Sebelumnya</Link></Button>}
          {invitations.length > size && <Button variant="outline" asChild><Link href={"/admin/team?page=" + (page + 1)}>Berikutnya</Link></Button>}
        </nav>}
      </AdminFormSection>
    </div>
  </AdminPage>;
}
