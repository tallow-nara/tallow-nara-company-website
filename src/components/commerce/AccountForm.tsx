"use client";

import type { FormEvent } from "react";
import type { Locale } from "../../lib/commerce/types";
import { useState } from "react";
import { api, errorLabel } from "../../lib/commerce/ui";
import { Field, Notice } from "./Fields";
import styles from "./Commerce.module.css";

type AuthMode = "login" | "register" | "verify" | "reset";
type AuthChannel = "email" | "whatsapp";

export default function AccountForm({ locale, next, admin = false, startRecovery = false }: {
  locale: Locale;
  next: string;
  admin?: boolean;
  startRecovery?: boolean;
}) {
  const en = locale === "en";
  const [mode, setMode] = useState<AuthMode>(admin && startRecovery ? "reset" : "login");
  const [channel, setChannel] = useState<AuthChannel>("email");
  const [identifier, setIdentifier] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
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
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    setVerificationNeeded(false);
    try {
      if (mode === "reset") {
        await api("auth/request-password-reset", { identifier });
        setMode("login");
        setMessage(en
          ? "If the account exists, a reset link will arrive by email. Open it in this browser."
          : "Jika akun terdaftar, tautan pemulihan akan dikirim lewat email. Buka tautannya di browser ini.");
        return;
      }
      const data = await api<{ verified: boolean }>("auth/" + mode, {
        channel, identifier,
        password: form.get("password") ?? undefined, token: form.get("token") ?? undefined,
      });
      if (mode === "register" && !data.verified) {
        setMode("verify");
        setMessage(verificationMessage);
      } else {
        window.location.assign(next);
      }
    } catch (failure) {
      setError(errorLabel(failure, locale));
      setVerificationNeeded(!admin && mode === "login" && failure instanceof Error && failure.message === "unverified");
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    if (channel === "whatsapp") {
      switchMode("register");
      setMessage(en ? "Enter your password and submit again to request a WhatsApp code." : "Masukkan kata sandi dan kirim ulang formulir untuk meminta kode WhatsApp.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await api("auth/resend", { channel, identifier });
      setMessage(en ? "A new confirmation email has been requested. " + verificationMessage : "Email konfirmasi baru sudah diminta. " + verificationMessage);
    } catch (failure) {
      setError(errorLabel(failure, locale));
    } finally {
      setBusy(false);
    }
  }

  const submitLabel = {
    login: en ? "Sign in" : "Masuk",
    register: en ? "Create account" : "Daftar",
    verify: en ? "Verify account" : "Verifikasi akun",
    reset: en ? "Send reset link" : "Kirim tautan pemulihan",
  };

  return <div className={styles.panel}>
    {!admin && mode !== "verify" && mode !== "reset" && <div className={styles.row}>
      {(["login", "register"] as const).map((value) => <button type="button" key={value}
        className={mode === value ? "button" : "button button-secondary"}
        aria-pressed={mode === value} disabled={busy} onClick={() => switchMode(value)}>{submitLabel[value]}</button>)}
    </div>}
    <form className={styles.form + " " + styles.actions} onSubmit={submit} key={mode}>
      {!admin && mode !== "verify" && mode !== "reset" && <Field label={en ? "Contact method" : "Metode verifikasi"}>
        <select value={channel} onChange={(event) => { setChannel(event.target.value === "whatsapp" ? "whatsapp" : "email"); setIdentifier(""); }}>
          <option value="email">Email</option><option value="whatsapp">WhatsApp</option>
        </select>
      </Field>}
      {mode === "verify" ? <>
        <p>{identifier}</p>
        <Field label={en ? "Six-digit verification code" : "Kode verifikasi enam digit"}>
          <input name="token" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" required />
        </Field>
      </> : <>
        <Field label={channel === "email" ? "Email" : en ? "WhatsApp number" : "Nomor WhatsApp"}>
          <input type={channel === "email" ? "email" : "tel"} autoComplete={channel === "email" ? "email" : "tel"}
            value={identifier} onChange={(event) => setIdentifier(event.target.value)} required />
        </Field>
        {mode !== "reset" && <Field label={en ? "Password" : "Kata sandi"}>
          <input name="password" type="password" minLength={mode === "register" ? 8 : undefined}
            maxLength={72} autoComplete={mode === "register" ? "new-password" : "current-password"} required />
        </Field>}
      </>}
      <Notice>{error}</Notice>
      {message && <p role="status">{message}</p>}
      <div className={styles.row}>
        <button className="button" disabled={busy}>{submitLabel[mode]}</button>
        {admin && mode === "login" && <button type="button" className="text-link" disabled={busy} onClick={() => switchMode("reset")}>
          {en ? "Forgot your password?" : "Lupa kata sandi?"}
        </button>}
        {mode === "reset" && <button type="button" className="text-link" disabled={busy} onClick={() => switchMode("login")}>
          {submitLabel.login}
        </button>}
        {mode === "verify" && <>
          <button type="button" className="button button-secondary" onClick={resend} disabled={busy}>{channel === "email" ? (en ? "Resend confirmation email" : "Kirim ulang email konfirmasi") :
            (en ? "Request another code" : "Minta kode baru")}</button>
          <button type="button" className="text-link" onClick={() => switchMode("login")} disabled={busy}>{submitLabel.login}</button>
        </>}
        {verificationNeeded && <button className="button button-secondary" type="button" onClick={() => {
          switchMode("verify");
          setMessage(verificationMessage);
        }}>{submitLabel.verify}</button>}
      </div>
    </form>
  </div>;
}
