import type { ReactElement, ReactNode } from "react";
import { cloneElement, useId } from "react";
import { Label } from "@/components/ui/label";
import { Alert } from "@/components/ui/alert";
import styles from "./Commerce.module.css";

export function Field({ label, children }: { label: string; children: ReactElement<{ id?: string }> }) {
  const generated = useId();
  const id = children.props.id ?? generated;
  return <div className={styles.field}>
    <Label htmlFor={id}>{label}</Label>
    {cloneElement(children, { id })}
  </div>;
}

export function Notice({ children }: { children: ReactNode }) {
  return children ? <Alert variant="destructive" className={styles.notice}>{children}</Alert> : null;
}

export function Page({ title, children, narrow = false }: { title: string; children: ReactNode; narrow?: boolean }) {
  return <main id="main-content" tabIndex={-1} className={styles.page + (narrow ? " " + styles.narrow : "")}>
    <div className={styles.heading}><h1>{title}</h1></div>
    {children}
  </main>;
}
