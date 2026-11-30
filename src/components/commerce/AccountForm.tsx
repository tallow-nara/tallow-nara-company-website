"use client";

import type { FormEvent } from "react";
import type { Locale } from "../../lib/commerce/types";
import { useState } from "react";
import { api, errorLabel } from "../../lib/commerce/ui";
import { Field, Notice } from "./Fields";
import styles from "./Commerce.module.css";

type AuthMode = "login" | "register" | "verify";
type AuthChannel = "email" | "whatsapp";

export default function AccountForm({ locale, next, admin = false }: { locale: Locale; next: string; admin?: boolean }) {
  const en = locale === "en";
  const [mode, setMode] = useState<AuthMode>("login");
  const [channel, setChannel] = useState<AuthChannel>("email");
  const [identifier, setIdentifier] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [verificationNeeded, setVerificationNeeded] = useState(false);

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
      const data = await api<{ verified: boolean }>("auth/" + mode, {
        channel, identifier,
        password: form.get("password") ?? undefined, token: form.get("token") ?? undefined,
      });
      if (mode === "register" && !data.verified) {
        setMode("verify");
        setMessage(en ? "Enter the code sent to your email or WhatsApp." : "Masukkan kode yang dikirim ke email atau WhatsApp Anda.");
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
      setMessage(en ? "A new code has been requested." : "Permintaan kode baru telah dikirim.");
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
  };

  return <div className={styles.panel}>
    {!admin && mode !== "verify" && <div className={styles.row}>
      {(["login", "register"] as const).map((value) => <button type="button" key={value}
        className={mode === value ? "button" : "button button-secondary"}
        aria-pressed={mode === value} disabled={busy} onClick={() => switchMode(value)}>{submitLabel[value]}</button>)}
    </div>}
    <form className={styles.form + " " + styles.actions} onSubmit={submit} key={mode}>
      {!admin && mode !== "verify" && <Field label={en ? "Contact method" : "Metode verifikasi"}>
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
        <Field label={en ? "Password" : "Kata sandi"}>
          <input name="password" type="password" minLength={mode === "register" ? 8 : undefined}
            maxLength={72} autoComplete={mode === "register" ? "new-password" : "current-password"} required />
        </Field>
      </>}
      <Notice>{error}</Notice>
      {message && <p role="status">{message}</p>}
      <div className={styles.row}>
        <button className="button" disabled={busy}>{submitLabel[mode]}</button>
        {mode === "verify" && <>
          <button type="button" className="button button-secondary" onClick={resend} disabled={busy}>{en ? "Request another code" : "Minta kode baru"}</button>
          <button type="button" className="text-link" onClick={() => switchMode("login")} disabled={busy}>{submitLabel.login}</button>
        </>}
        {verificationNeeded && <button className="button button-secondary" type="button" onClick={() => {
          switchMode("verify");
          setMessage(en ? "Enter your code or request a new one." : "Masukkan kode atau minta kode baru.");
        }}>{submitLabel.verify}</button>}
      </div>
    </form>
  </div>;
}
