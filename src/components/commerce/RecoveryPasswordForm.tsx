"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import Link from "next/link";
import { api, errorLabel } from "@/lib/commerce/ui";
import { Field, Notice } from "./Fields";
import styles from "./Commerce.module.css";

export default function RecoveryPasswordForm() {
  const [finished, setFinished] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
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
    <p role="status">Kata sandi sudah diperbarui.</p>
    <Link href="/admin" className="text-link">Masuk ke dashboard</Link>
  </div>;

  return <form className={styles.form} onSubmit={submit}>
    <Field label="Kata sandi baru"><input name="password" type="password" autoComplete="new-password" minLength={8} maxLength={72} required /></Field>
    <Field label="Ulangi kata sandi baru"><input name="confirmation" type="password" autoComplete="new-password" minLength={8} maxLength={72} required /></Field>
    <Notice>{error}</Notice>
    <div><button type="submit" className="button" disabled={busy}>Simpan kata sandi</button></div>
  </form>;
}
