"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import { NavigationLink as Link } from "@/components/ui/navigation-progress";
import { api, errorLabel } from "@/lib/commerce/ui";
import { AdminField as Field, AdminNotice as Notice } from "@/components/admin/admin-controls";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import styles from "./Commerce.module.css";

export default function RecoveryPasswordForm() {
  const [finished, setFinished] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const password = form.get("password");
    if (password !== form.get("confirmation")) {
      setError("Kata sandi dan konfirmasi harus sama.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      await api("auth/update-password", { password });
      setFinished(true);
    } catch (failure) {
      setError(errorLabel(failure, "id"));
      setBusy(false);
    }
  }

  if (finished) return <div className={styles.stack}>
    <Notice error={false}>Kata sandi sudah diperbarui.</Notice>
    <div><Button asChild><Link href="/admin">Masuk ke dashboard</Link></Button></div>
  </div>;

  return <form className={styles.form} onSubmit={submit}>
    <Field label="Kata sandi baru"><Input name="password" type="password" autoComplete="new-password" minLength={8} maxLength={72} required /></Field>
    <Field label="Ulangi kata sandi baru"><Input name="confirmation" type="password" autoComplete="new-password" minLength={8} maxLength={72} required /></Field>
    <Notice>{error}</Notice>
    <div><Button type="submit" pendingLabel={busy && "Menyimpan kata sandi…"}>Simpan kata sandi</Button></div>
  </form>;
}
