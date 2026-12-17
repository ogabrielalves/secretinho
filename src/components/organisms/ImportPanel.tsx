import { useEffect, useState, type FormEvent } from "react";
import { backupApi } from "../../api/backup";
import { BACKUP_EXTENSION, IMPORT_MODES, fileNameOf, importSummary, isBackupFile, type ImportMode } from "../../domain/backup";
import { useAsyncAction } from "../../hooks/useAsyncAction";
import { Button } from "../atoms/Button";
import { ErrorText } from "../atoms/ErrorText";
import { Icon } from "../atoms/Icon";
import { Dropzone } from "../molecules/Dropzone";
import { Field } from "../molecules/Field";
import { Panel } from "../molecules/Panel";
import { PasswordInput } from "../molecules/PasswordInput";
import { RadioCard } from "../molecules/RadioCard";
import styles from "./Backup.module.css";

export function ImportPanel({ onImported }: { onImported: () => Promise<void> }) {
  const [path, setPath] = useState("");
  const [mode, setMode] = useState<ImportMode>("merge");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const { error, isBusy, run, clearError } = useAsyncAction();

  const select = (next: string) => {
    clearError();
    setPath(next);
    setMode("merge");
    setPassword("");
    setMessage("");
  };
  const choose = async () => {
    const chosen = await backupApi.chooseBackup();
    if (chosen) select(chosen);
  };

  useEffect(() => {
    const listener = backupApi.onFileDrop((paths) => {
      const dropped = paths.find(isBackupFile);
      if (dropped) select(dropped);
    });
    return () => void listener.then((stop) => stop());
  }, []);

  const importBackup = (event: FormEvent) => {
    event.preventDefault();
    void run(async () => {
      const total = await backupApi.importBackup(path, password, mode);
      await onImported();
      setPath("");
      setPassword("");
      setMessage(importSummary(mode, total));
    });
  };

  return (
    <Panel title="Importar tudo" description="Use um arquivo gerado pelo Secretinho.">
      {!path && <Dropzone title="Escolher arquivo de backup" hint={`ou arraste o arquivo ${BACKUP_EXTENSION} para cá`} onClick={choose} />}
      {path && (
        <form className={styles.form} onSubmit={importBackup}>
          <div className={styles.file}>
            <Icon name="file" size={24} />
            <div className={styles.details}>
              <span className={styles.name}>{fileNameOf(path)}</span>
              <span className={styles.muted}>Arquivo criptografado</span>
            </div>
            <Button onClick={() => select("")}>Trocar</Button>
          </div>
          <div className={styles.modes}>
            {IMPORT_MODES.map((option) => (
              <RadioCard key={option.id} name="import-mode" title={option.label} description={option.hint} isDanger={option.id === "replace"} isChecked={mode === option.id} onChoose={() => setMode(option.id)} />
            ))}
          </div>
          <div className={styles.confirm}>
            <Field label="Senha mestra do backup">
              <PasswordInput value={password} onChange={(event) => setPassword(event.target.value)} />
            </Field>
            <Button type="submit" variant={mode === "replace" ? "danger" : "primary"} disabled={!password || isBusy}>
              {mode === "replace" ? "Substituir tudo" : "Importar"}
            </Button>
          </div>
        </form>
      )}
      {message && (
        <span role="status" className={styles.success}>
          {message}
        </span>
      )}
      <ErrorText message={error} />
    </Panel>
  );
}
