import type { ReactNode } from "react";
import styles from "./SettingsSection.module.css";

interface Props {
  title: string;
  description: string;
  children: ReactNode;
}

export function SettingsSection({ title, description, children }: Props) {
  return (
    <section className={styles.section}>
      <header className={styles.header}>
        <h2 className={styles.title}>{title}</h2>
        <span className={styles.description}>{description}</span>
      </header>
      <div className={styles.content}>{children}</div>
    </section>
  );
}
