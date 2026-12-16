import { getCurrentWindow } from "@tauri-apps/api/window";
import { AppIcon } from "../atoms/AppIcon";
import { IconButton } from "../atoms/IconButton";
import styles from "./TitleBar.module.css";

export function TitleBar() {
  const appWindow = getCurrentWindow();

  return (
    <header className={styles.bar} data-tauri-drag-region>
      <div className={styles.brand}>
        <AppIcon size={20} />
        <span>Secretinho</span>
      </div>
      <div className={styles.controls}>
        <IconButton icon="minimize" label="Minimizar" onClick={() => appWindow.minimize()} />
        <IconButton icon="maximize" label="Maximizar" onClick={() => appWindow.toggleMaximize()} />
        <IconButton icon="close" label="Fechar janela" onClick={() => appWindow.close()} />
      </div>
    </header>
  );
}
