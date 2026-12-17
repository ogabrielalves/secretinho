import type { ReactNode } from "react";
import styles from "./Panel.module.css";

interface Props {
  title: string;
  description: string;
  action?: ReactNode;
  children: ReactNode;
}

export function Panel({ title, description, action, children }: Props) {
  return (
    <section aria-label={title} className={styles.panel}>
      <header className={styles.header}>
        <div className={styles.text}>
          <h2 className={styles.title}>{title}</h2>
          <span className={styles.description}>{description}</span>
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}
