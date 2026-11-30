import Link from "next/link";
import { Page } from "@/components/commerce/Fields";
import RecoveryPasswordForm from "@/components/commerce/RecoveryPasswordForm";
import { hasRecoverySession } from "@/lib/commerce/password-recovery";
import { configured, sessionClient } from "@/lib/commerce/supabase";

export const metadata = { title: "Atur ulang kata sandi", robots: { index: false, follow: false } };

export default async function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  const ready = configured() && await hasRecoverySession(await sessionClient());
  const invalidLink = (await searchParams).reason === "invalid-link";
  return <Page title="Atur ulang kata sandi" narrow>
    {ready ? <RecoveryPasswordForm /> : <>
      {invalidLink ? <p>Tautan ini sudah tidak berlaku. Buka email reset paling baru di profil browser yang sama. Jika perlu, minta tautan baru dan gunakan hanya email terakhir.</p>
        : <p>Sesi pemulihan tidak tersedia. Minta tautan baru dan buka di browser yang sama.</p>}
      <Link href="/admin?recover=1" className="text-link">Minta tautan pemulihan baru</Link>
    </>}
  </Page>;
}
