import type { ReactNode } from "react";
import styles from "./AuthLayout.module.css";

interface Props {
  icon: ReactNode;
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function AuthLayout({ icon, title, subtitle, children }: Props) {
  return (
    <main className={styles.layout}>
      <div className={styles.content}>
        <header className={styles.header}>
          {icon}
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </header>
        {children}
      </div>
    </main>
  );
}
