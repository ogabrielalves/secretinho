import { useState } from "react";
import styles from "./CodeInput.module.css";

export const CODE_LENGTH = 6;

interface Props {
  value: string;
  onChange: (value: string) => void;
}

export function CodeInput({ value, onChange }: Props) {
  const [isFocused, setIsFocused] = useState(false);
  const activeIndex = Math.min(value.length, CODE_LENGTH - 1);

  return (
    <label className={styles.wrapper}>
      <span className={styles.cells}>
        {Array.from({ length: CODE_LENGTH }, (_, index) => (
          <span key={index} className={`${styles.cell} ${isFocused && index === activeIndex ? styles.active : ""}`}>
            {value[index] ?? ""}
          </span>
        ))}
      </span>
      <input
        className={styles.input}
        inputMode="numeric"
        autoComplete="one-time-code"
        aria-label="Código de 6 dígitos"
        autoFocus
        value={value}
        onChange={(event) => onChange(event.target.value.replace(/\D/g, "").slice(0, CODE_LENGTH))}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
      />
    </label>
  );
}
