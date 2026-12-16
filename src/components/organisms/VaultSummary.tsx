import type { CredentialSummary, PasswordStatus } from "../../types/vault";
import styles from "./VaultSummary.module.css";

export function VaultSummary({ credentials }: { credentials: CredentialSummary[] }) {
  const countBy = (status: PasswordStatus) => credentials.filter((item) => item.status === status).length;
  const graded = credentials.length - countBy("empty");
  const score = graded ? Math.round((countBy("strong") / graded) * 100) : 0;

  return (
    <div className={styles.summary}>
      <span>
        <strong className={styles.danger}>{countBy("compromised")}</strong> comprometidas
      </span>
      <span>
        <strong>{countBy("reused")}</strong> repetidas
      </span>
      <span>
        <strong>{countBy("weak")}</strong> fracas
      </span>
      <span>
        <strong>{score}%</strong> fortes
      </span>
    </div>
  );
}
