import styles from "./Badge.module.css";

export function Badge({ isActive, label }: { isActive: boolean; label: string }) {
  return <span className={`${styles.badge} ${isActive ? styles.active : ""}`}>{label}</span>;
}
