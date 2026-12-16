import type { ButtonHTMLAttributes } from "react";
import type { IconName } from "../../domain/icons";
import { Icon } from "./Icon";
import styles from "./IconButton.module.css";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: IconName;
  label: string;
  isOutlined?: boolean;
}

export function IconButton({ icon, label, isOutlined = false, ...props }: Props) {
  return (
    <button type="button" className={`${styles.button} ${isOutlined ? styles.outlined : ""}`} aria-label={label} title={label} {...props}>
      <Icon name={icon} />
    </button>
  );
}
