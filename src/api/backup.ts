import { invoke } from "@tauri-apps/api/core";
import { getCurrentWebview } from "@tauri-apps/api/webview";
import type { ImportMode } from "../domain/backup";

export const backupApi = {
  exportBackup: (fileName: string) => invoke<string | null>("export_backup", { fileName }),
  chooseBackup: () => invoke<string | null>("choose_backup"),
  importBackup: (path: string, password: string, mode: ImportMode) => invoke<number>("import_backup", { path, password, mode }),
  onFileDrop: (handle: (paths: string[]) => void) =>
    getCurrentWebview().onDragDropEvent(({ payload }) => {
      if (payload.type === "drop") handle(payload.paths);
    }),
};
