import type { ReactNode } from "react";
import styles from "./VaultLayout.module.css";

export function VaultLayout({ sidebar, children }: { sidebar: ReactNode; children: ReactNode }) {
  return (
    <div className={styles.layout}>
      {sidebar}
      <main className={styles.main}>{children}</main>
    </div>
  );
}
