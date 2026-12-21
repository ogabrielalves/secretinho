import type { MouseEvent } from "react";
import { STATUS } from "../../domain/catalog";
import type { CredentialSummary } from "../../types/vault";
import { Glyph } from "../atoms/Glyph";
import styles from "./CredentialCard.module.css";

interface Props {
  credential: CredentialSummary;
  onOpen: (id: number) => void;
  onContextMenu: (event: MouseEvent, id: number) => void;
}

export function CredentialCard({ credential, onOpen, onContextMenu }: Props) {
  const { label, tone } = STATUS[credential.status];
  const hasAlert = credential.status !== "strong" && credential.status !== "empty";

  return (
    <button type="button" className={styles.card} onClick={() => onOpen(credential.id)} onContextMenu={(event) => onContextMenu(event, credential.id)}>
      <span className={styles.icon}>
        <Glyph name={credential.category} size={28} />
      </span>
      <span className={styles.name}>{credential.name}</span>
      <span className={styles.login}>{credential.login}</span>
      <span className={styles.alert} data-tone={tone}>
        {hasAlert ? label : ""}
      </span>
    </button>
  );
}
