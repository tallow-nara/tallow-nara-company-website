import { redirect } from "next/navigation";
import { AdminNotice } from "@/components/admin/admin-controls";
import { InvitationAction } from "@/components/admin/admin-invitation-actions";
import AccountForm from "@/components/commerce/AccountForm";
import { Page } from "@/components/commerce/Fields";
import { Logout } from "@/components/commerce/Order";
import { backend, configured, currentAdminUser, isAdmin } from "@/lib/commerce/supabase";
import { value } from "@/lib/commerce/orders";

export default async function JoinAdmin() {
  if (!configured()) return <Page title="Aktivasi admin" narrow><AdminNotice>Layanan admin belum dikonfigurasi.</AdminNotice></Page>;
  const user = await currentAdminUser();
  if (!user) return <Page title="Terima undangan admin" narrow>
    <p>Masuk atau daftar menggunakan alamat email yang diundang. Jika baru mendaftar, selesaikan verifikasi email terlebih dahulu.</p>
    <AccountForm locale="id" next="/admin/join" emailOnly />
  </Page>;
  if (isAdmin(user)) redirect("/admin");

  const invitation = user.email && user.email_confirmed_at && value(await backend().from("shop_admin_invitations")
    .select("id").eq("email", user.email.toLowerCase()).is("closed_at", null).gt("expires_at", new Date().toISOString()).maybeSingle());
  return <Page title="Terima undangan admin" narrow>
    <p>Anda masuk sebagai <strong>{user.email || user.phone}</strong>.</p>
    {invitation ? <>
      <p>Sebagai admin, Anda dapat mengelola toko dan memberikan akses kepada anggota tim lainnya.</p>
      <InvitationAction />
    </> : <AdminNotice>Tidak ada undangan aktif untuk akun ini. Masuk dengan email yang diundang atau hubungi admin toko.</AdminNotice>}
    <Logout locale="id" next="/admin/join" admin />
  </Page>;
}
