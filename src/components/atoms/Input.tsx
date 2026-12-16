import type { InputHTMLAttributes } from "react";
import styles from "./Input.module.css";

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  isMono?: boolean;
}

export function Input({ isMono = false, className = "", type = "text", ...props }: Props) {
  const classes = `${styles.input} ${isMono ? styles.mono : ""} ${className}`;
  return <input type={type} className={classes} spellCheck={false} autoComplete="off" {...props} />;
}
