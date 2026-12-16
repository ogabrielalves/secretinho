import { useState, type ComponentProps } from "react";
import { Icon } from "../atoms/Icon";
import { Input } from "../atoms/Input";
import styles from "./PasswordInput.module.css";

export function PasswordInput(props: Omit<ComponentProps<typeof Input>, "type" | "className">) {
  const [isVisible, setIsVisible] = useState(false);
  const label = isVisible ? "Ocultar senha" : "Mostrar senha";

  return (
    <span className={styles.wrapper}>
      <Input {...props} isMono={isVisible} type={isVisible ? "text" : "password"} className={styles.input} />
      <button type="button" className={styles.peek} aria-label={label} title={label} aria-pressed={isVisible} onClick={() => setIsVisible(!isVisible)}>
        <Icon name="eye" />
      </button>
    </span>
  );
}
