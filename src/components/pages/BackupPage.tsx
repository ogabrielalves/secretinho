import type { Overview } from "../../types/vault";
import { Glyph } from "../atoms/Glyph";
import { ExportPanel } from "../organisms/ExportPanel";
import { ImportPanel } from "../organisms/ImportPanel";
import styles from "./BackupPage.module.css";

interface Props {
  overview: Overview;
  onImported: () => Promise<void>;
}

export function BackupPage({ overview, onImported }: Props) {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Glyph name="backup" size={34} />
        <div>
          <h1>Backup</h1>
          <span className={styles.subtitle}>Guarde o cofre inteiro em um arquivo ou traga tudo de volta.</span>
        </div>
      </header>
      <ExportPanel overview={overview} />
      <ImportPanel onImported={onImported} />
    </div>
  );
}
