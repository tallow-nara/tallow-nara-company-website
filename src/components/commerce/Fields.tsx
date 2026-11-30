import type { ReactNode } from "react";
import styles from "./Commerce.module.css";

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className={styles.field}><span>{label}</span>{children}</label>;
}

export function Notice({ children }: { children: ReactNode }) {
  return children ? <p className={styles.notice} role="alert">{children}</p> : null;
}

export function Page({ title, children, narrow = false }: { title: string; children: ReactNode; narrow?: boolean }) {
  return <main id="main-content" tabIndex={-1} className={styles.page + (narrow ? " " + styles.narrow : "")}>
    <div className={styles.heading}><h1>{title}</h1></div>
    {children}
  </main>;
}
