import { invoke } from "@tauri-apps/api/core";
import type { Credential, CredentialDraft, Overview } from "../types/vault";

export const vaultApi = {
  getOverview: () => invoke<Overview>("get_overview"),
  getCredential: (id: number) => invoke<Credential>("get_credential", { id }),
  saveCredential: (draft: CredentialDraft) => invoke<void>("save_credential", { draft }),
  deleteCredential: (id: number) => invoke<void>("delete_credential", { id }),
  toggleFavorite: (id: number) => invoke<void>("toggle_favorite", { id }),
  createWorkspace: (name: string, icon: string, color: string) =>
    invoke<void>("create_workspace", { name, icon, color }),
  updateWorkspace: (id: number, name: string, icon: string, color: string) =>
    invoke<void>("update_workspace", { id, name, icon, color }),
  deleteWorkspace: (id: number, moveTo: number | null) => invoke<void>("delete_workspace", { id, moveTo }),
  copyText: (text: string) => invoke<void>("copy_text", { text }),
  copyPassword: (id: number) => invoke<void>("copy_password", { id }),
};
