import type { ReactNode } from "react";
import styles from "./RadioCard.module.css";

interface Props {
  name: string;
  title: string;
  description: string;
  isChecked: boolean;
  isDanger?: boolean;
  onChoose: () => void;
  children?: ReactNode;
}

export function RadioCard({ name, title, description, isChecked, isDanger = false, onChoose, children }: Props) {
  const checked = isDanger ? styles.danger : styles.checked;

  return (
    <div className={`${styles.card} ${isChecked ? checked : ""}`}>
      <label className={styles.choice}>
        <input type="radio" name={name} checked={isChecked} onChange={onChoose} />
        <span className={styles.text}>
          <span className={styles.title}>{title}</span>
          <span className={styles.description}>{description}</span>
        </span>
      </label>
      {isChecked && children && <div className={styles.details}>{children}</div>}
    </div>
  );
}
