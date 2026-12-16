import type { ReactNode } from "react";
import styles from "./Field.module.css";

interface Props {
  label: string;
  children: ReactNode;
  message?: string;
  isValid?: boolean;
}

export function Field({ label, children, message, isValid = false }: Props) {
  return (
    <label className={styles.field}>
      <span>{label}</span>
      {children}
      {message && <span className={isValid ? styles.valid : styles.error}>{message}</span>}
    </label>
  );
}
