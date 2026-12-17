export const BACKUP_EXTENSION = ".sct";

export type ImportMode = "merge" | "replace";

export const IMPORT_MODES: { id: ImportMode; label: string; hint: string }[] = [
  { id: "merge", label: "Somar ao cofre", hint: "Mantém o que existe e adiciona o que falta." },
  { id: "replace", label: "Substituir tudo", hint: "Apaga o cofre atual, com usuário e 2FA. Não dá para desfazer." },
];

export const isBackupFile = (path: string) => path.toLowerCase().endsWith(BACKUP_EXTENSION);

export const fileNameOf = (path: string) => path.split(/[\\/]/).pop() ?? path;

export function backupFileName(date: Date) {
  const parts = [date.getFullYear(), date.getMonth() + 1, date.getDate()];
  return `secretinho-${parts.map((part) => String(part).padStart(2, "0")).join("-")}${BACKUP_EXTENSION}`;
}

export function importSummary(mode: ImportMode, total: number) {
  if (mode === "replace") return "Cofre substituído pelo backup.";
  if (total === 0) return "Nada novo para importar.";
  return total === 1 ? "1 item importado." : `${total} itens importados.`;
}
