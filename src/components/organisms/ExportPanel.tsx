import { useState } from "react";
import { backupApi } from "../../api/backup";
import { backupFileName, fileNameOf } from "../../domain/backup";
import { useAsyncAction } from "../../hooks/useAsyncAction";
import type { Overview } from "../../types/vault";
import { Button } from "../atoms/Button";
import { ErrorText } from "../atoms/ErrorText";
import { Panel } from "../molecules/Panel";
import styles from "./Backup.module.css";

export function ExportPanel({ overview }: { overview: Overview }) {
  const [savedFile, setSavedFile] = useState("");
  const { error, isBusy, run } = useAsyncAction();
  const contents = [
    { total: overview.workspaces.length, label: "Workspaces" },
    { total: overview.credentials.length, label: "Senhas e notas" },
    { total: overview.credentials.filter((item) => item.isFavorite).length, label: "Favoritos" },
    { total: "✓", label: "Usuário e 2FA" },
  ];
  const exportBackup = () =>
    run(async () => {
      const path = await backupApi.exportBackup(backupFileName(new Date()));
      if (path) setSavedFile(fileNameOf(path));
    });

  return (
    <Panel
      title="Exportar tudo"
      description="Arquivo criptografado com a sua senha mestra."
      action={
        <Button variant="primary" disabled={isBusy} onClick={exportBackup}>
          Exportar backup
        </Button>
      }
    >
      <div className={styles.contents}>
        {contents.map((content) => (
          <div key={content.label} className={styles.tile}>
            <strong className={styles.total}>{content.total}</strong>
            <span className={styles.muted}>{content.label}</span>
          </div>
        ))}
      </div>
      {savedFile && (
        <span role="status" className={styles.saved}>
          ✓ Backup salvo: {savedFile}
        </span>
      )}
      <ErrorText message={error} />
    </Panel>
  );
}
