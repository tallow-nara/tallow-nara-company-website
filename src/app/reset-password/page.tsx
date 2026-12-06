import { NavigationLink as Link } from "@/components/ui/navigation-progress";
import { AdminNotice } from "@/components/admin/admin-controls";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import "../admin/admin.css";
import { Page } from "@/components/commerce/Fields";
import RecoveryPasswordForm from "@/components/commerce/RecoveryPasswordForm";
import { hasRecoverySession } from "@/lib/commerce/password-recovery";
import { configured, sessionClient } from "@/lib/commerce/supabase";

export const metadata = { title: "Atur ulang kata sandi", robots: { index: false, follow: false } };

export default async function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  const ready = configured() && await hasRecoverySession(await sessionClient());
  const invalidLink = (await searchParams).reason === "invalid-link";
  return <Page title="Atur ulang kata sandi" narrow>
    <Card>
      <CardContent className="grid gap-4">
        {ready ? <RecoveryPasswordForm /> : <>
          <AdminNotice>{invalidLink
            ? "Tautan ini sudah tidak berlaku. Buka email reset paling baru di profil browser yang sama. Jika perlu, minta tautan baru dan gunakan hanya email terakhir."
            : "Sesi pemulihan tidak tersedia. Minta tautan baru dan buka di browser yang sama."}</AdminNotice>
          <div><Button asChild variant="outline"><Link href="/admin?recover=1">Minta tautan pemulihan baru</Link></Button></div>
        </>}
      </CardContent>
    </Card>
  </Page>;
}
