"use client";

import type { FormEvent } from "react";
import type { Locale } from "../../lib/commerce/types";
import { useState } from "react";
import { api, errorLabel } from "../../lib/commerce/ui";
import { Field, Notice } from "./Fields";
import { AdminField, AdminNotice } from "@/components/admin/admin-controls";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { NativeSelect } from "@/components/ui/native-select";
import { Input } from "@/components/ui/input";
import styles from "./Commerce.module.css";

type AuthMode = "login" | "register" | "verify" | "reset";
type AuthChannel = "email" | "whatsapp";

export default function AccountForm({ locale, next, admin = false, startRecovery = false, emailOnly = false }: {
  locale: Locale;
  next: string;
  admin?: boolean;
  startRecovery?: boolean;
  emailOnly?: boolean;
}) {
  const en = locale === "en";
  const [mode, setMode] = useState<AuthMode>(admin && startRecovery ? "reset" : "login");
  const [channel, setChannel] = useState<AuthChannel>("email");
  const [identifier, setIdentifier] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState<"submit" | "resend" | null>(null);
  const busy = pending !== null;
  const [verificationNeeded, setVerificationNeeded] = useState(false);
  const verificationMessage = channel === "email"
    ? en
      ? "Open the confirmation link in your email, then return here and sign in. If the email contains a code, enter it below."
      : "Buka tautan konfirmasi di email, lalu kembali ke halaman ini dan masuk. Jika email berisi kode, masukkan kodenya di bawah."
    : en
      ? "Enter the verification code sent to your WhatsApp number."
      : "Masukkan kode verifikasi yang dikirim ke nomor WhatsApp Anda.";

  function switchMode(value: AuthMode) {
    setMode(value);
    setError("");
    setMessage("");
    setVerificationNeeded(false);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    setPending("submit");
    setError("");
    setVerificationNeeded(false);
    try {
      if (mode === "reset") {
        await api("auth/request-password-reset", { identifier });
        setMode("login");
        setMessage(en
          ? "If the account exists, a reset link will arrive by email. Open it in this browser."
          : "Jika akun terdaftar, tautan pemulihan akan dikirim lewat email. Buka tautannya di browser ini.");
        setPending(null);
        return;
      }
      const data = await api<{ verified: boolean }>("auth/" + mode, {
        channel, identifier,
        password: form.get("password") ?? undefined, token: form.get("token") ?? undefined,
      });
      if (mode === "register" && !data.verified) {
        setMode("verify");
        setMessage(verificationMessage);
        setPending(null);
      } else {
        window.location.assign(next);
      }
    } catch (failure) {
      setError(errorLabel(failure, locale));
      setVerificationNeeded(!admin && mode === "login" && failure instanceof Error && failure.message === "unverified");
      setPending(null);
    }
  }

  async function resend() {
    if (busy) return;
    if (channel === "whatsapp") {
      switchMode("register");
      setMessage(en ? "Enter your password and submit again to request a WhatsApp code." : "Masukkan kata sandi dan kirim ulang formulir untuk meminta kode WhatsApp.");
      return;
    }
    setPending("resend");
    setError("");
    try {
      await api("auth/resend", { channel, identifier });
      setMessage(en ? "A new confirmation email has been requested. " + verificationMessage : "Email konfirmasi baru sudah diminta. " + verificationMessage);
    } catch (failure) {
      setError(errorLabel(failure, locale));
    } finally {
      setPending(null);
    }
  }

  const submitLabel = {
    login: en ? "Sign in" : "Masuk",
    register: en ? "Create account" : "Daftar",
    verify: en ? "Verify account" : "Verifikasi akun",
    reset: en ? "Send reset link" : "Kirim tautan pemulihan",
  };
  const pendingLabel = {
    login: en ? "Signing in…" : "Sedang masuk…",
    register: en ? "Creating account…" : "Membuat akun…",
    verify: en ? "Verifying account…" : "Memverifikasi akun…",
    reset: en ? "Sending reset link…" : "Mengirim tautan pemulihan…",
  };

  const FormField = admin ? AdminField : Field;
  const FormNotice = admin ? AdminNotice : Notice;
  return <Card className={admin ? "px-6" : styles.panel}>
    {!admin && mode !== "verify" && mode !== "reset" && <div className={styles.authModes}>
      {(["login", "register"] as const).map((value) => <Button type="button" key={value}
        variant={mode === value ? "default" : "outline"}
        aria-pressed={mode === value} disabled={busy} onClick={() => switchMode(value)}>{submitLabel[value]}</Button>)}
    </div>}
    <form className={styles.form + " " + styles.actions} onSubmit={submit} key={mode}>
      {!admin && !emailOnly && mode !== "verify" && mode !== "reset" && <FormField label={en ? "Contact method" : "Metode verifikasi"}>
        <NativeSelect disabled={busy} value={channel} onChange={(event) => { setChannel(event.target.value === "whatsapp" ? "whatsapp" : "email"); setIdentifier(""); }}>
          <option value="email">Email</option><option value="whatsapp">WhatsApp</option>
        </NativeSelect>
      </FormField>}
      {mode === "verify" ? <>
        <p>{identifier}</p>
        <FormField label={en ? "Six-digit verification code" : "Kode verifikasi enam digit"}>
          <Input name="token" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" required disabled={busy} />
        </FormField>
      </> : <>
        <FormField label={channel === "email" ? "Email" : en ? "WhatsApp number" : "Nomor WhatsApp"}>
          <Input type={channel === "email" ? "email" : "tel"} autoComplete={channel === "email" ? "email" : "tel"}
            value={identifier} onChange={(event) => setIdentifier(event.target.value)} required disabled={busy} />
        </FormField>
        {mode !== "reset" && <FormField label={en ? "Password" : "Kata sandi"}>
          <Input name="password" type="password" minLength={mode === "register" ? 8 : undefined}
            maxLength={72} autoComplete={mode === "register" ? "new-password" : "current-password"} required disabled={busy} />
        </FormField>}
      </>}
      <FormNotice>{error}</FormNotice>
      {message && (admin ? <AdminNotice error={false}>{message}</AdminNotice> : <p role="status">{message}</p>)}
      <div className={styles.row}>
        <Button type="submit" disabled={busy} pendingLabel={pending === "submit" && pendingLabel[mode]}>{submitLabel[mode]}</Button>
        {admin && mode === "login" && <button type="button" className="text-link" disabled={busy} onClick={() => switchMode("reset")}>
          {en ? "Forgot your password?" : "Lupa kata sandi?"}
        </button>}
        {mode === "reset" && <Button type="button" variant="link" disabled={busy} onClick={() => switchMode("login")}>
          {submitLabel.login}
        </Button>}
        {mode === "verify" && <>
          <Button type="button" variant="outline" onClick={resend} disabled={busy}
            pendingLabel={pending === "resend" && (en ? "Sending email…" : "Mengirim email…")}>{channel === "email" ? (en ? "Resend confirmation email" : "Kirim ulang email konfirmasi") :
            (en ? "Request another code" : "Minta kode baru")}</Button>
          <Button type="button" variant="link" onClick={() => switchMode("login")} disabled={busy}>{submitLabel.login}</Button>
        </>}
        {verificationNeeded && <Button variant="outline" type="button" onClick={() => {
          switchMode("verify");
          setMessage(verificationMessage);
        }}>{submitLabel.verify}</Button>}
      </div>
    </form>
  </Card>;
}
