import styles from "./PasswordChecklist.module.css";

export function PasswordChecklist({ rules }: { rules: { label: string; isMet: boolean }[] }) {
  return (
    <div className={styles.list}>
      {rules.map((rule) => (
        <span key={rule.label} className={rule.isMet ? styles.met : styles.pending}>
          {rule.isMet ? "✓" : "○"} {rule.label}
        </span>
      ))}
    </div>
  );
}
