"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, errorLabel } from "@/lib/commerce/ui";
import { AdminField, AdminNotice } from "./admin-controls";

export function InviteAdminForm() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [refreshing, startRefresh] = useTransition();
  const busy = saving || refreshing;
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const email = String(fields.get("email")).trim().toLowerCase();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      await api("admin/team", { email, password: fields.get("password") });
      form.reset();
      setMessage("Undangan untuk " + email + " siap. Bagikan tautan aktivasi kepada penerima.");
      startRefresh(() => router.refresh());
    } catch (failure) {
      setError(errorLabel(failure, "id"));
    } finally {
      setSaving(false);
    }
  }

  return <form onSubmit={submit} className="grid gap-4">
    <AdminField label="Email calon admin"><Input type="email" name="email" autoComplete="off" required maxLength={254} /></AdminField>
    <AdminField label="Kata sandi Anda" hint="Konfirmasi identitas Anda untuk memberikan akses admin.">
      <Input type="password" name="password" autoComplete="current-password" required maxLength={72} />
    </AdminField>
    <div><Button type="submit" pendingLabel={busy && "Membuat undangan…"}>Buat undangan</Button></div>
    <AdminNotice>{error}</AdminNotice><AdminNotice error={false}>{message}</AdminNotice>
  </form>;
}

export function CopyActivationLink() {
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState(false);
  async function copy() {
    if (busy) return;
    const url = new URL("/admin/join", window.location.origin).href;
    setBusy(true);
    setFeedback("");
    try {
      await navigator.clipboard.writeText(url);
      setFeedback("Tautan aktivasi disalin.");
    } catch {
      setFeedback("Salin dan bagikan tautan ini: " + url);
    } finally {
      setBusy(false);
    }
  }
  return <div className="grid justify-items-start gap-2">
    <Button type="button" variant="outline" onClick={copy} pendingLabel={busy && "Menyalin tautan…"}>Salin tautan aktivasi</Button>
    <span className="break-all text-sm" role="status">{feedback}</span>
  </div>;
}

export function InvitationAction({ cancelId }: { cancelId?: string }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [refreshing, startRefresh] = useTransition();
  const busy = saving || refreshing;
  const [error, setError] = useState("");
  async function submit() {
    if (busy) return;
    setSaving(true);
    setError("");
    try {
      if (cancelId) {
        await api("admin/team/cancel", { id: cancelId });
      } else {
        await api("admin-access/accept", {});
      }
      startRefresh(() => {
        if (!cancelId) router.replace("/admin");
        router.refresh();
      });
    } catch (failure) {
      setError(errorLabel(failure, "id"));
      startRefresh(() => router.refresh());
    } finally {
      setSaving(false);
    }
  }
  return <div className="grid justify-items-start gap-2">
    <Button onClick={submit} type="button" variant={cancelId ? "outline" : "default"}
      pendingLabel={busy && (cancelId ? "Membatalkan undangan…" : "Mengaktifkan akses…")}>
      {cancelId ? "Batalkan undangan" : "Terima akses admin"}
    </Button>
    <AdminNotice>{error}</AdminNotice>
  </div>;
}
