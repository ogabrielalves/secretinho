import type { ReactNode } from "react";
import styles from "./SecretRow.module.css";

interface Props {
  label: string;
  value: string;
  isHidden?: boolean;
  children?: ReactNode;
}

export function SecretRow({ label, value, isHidden = false, children }: Props) {
  return (
    <div className={styles.row}>
      <label className={styles.field}>
        <span>{label}</span>
        <input readOnly type={isHidden ? "password" : "text"} value={value} />
      </label>
      {children}
    </div>
  );
}
