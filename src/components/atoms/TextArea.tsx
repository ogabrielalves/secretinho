import type { TextareaHTMLAttributes } from "react";
import styles from "./TextArea.module.css";

export function TextArea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={styles.area} rows={3} {...props} />;
}
