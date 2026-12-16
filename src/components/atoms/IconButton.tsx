import type { ButtonHTMLAttributes } from "react";
import type { IconName } from "../../domain/icons";
import { Icon } from "./Icon";
import styles from "./IconButton.module.css";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: IconName;
  label: string;
}

export function IconButton({ icon, label, ...props }: Props) {
  return (
    <button type="button" className={styles.button} aria-label={label} title={label} {...props}>
      <Icon name={icon} />
    </button>
  );
}
