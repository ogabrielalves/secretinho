import { invoke } from "@tauri-apps/api/core";
import type { Enrollment } from "../types/vault";

export const twoFactorApi = {
  start: () => invoke<Enrollment>("start_two_factor"),
  confirm: (code: string) => invoke<string[]>("confirm_two_factor", { code }),
  disable: (password: string) => invoke<void>("disable_two_factor", { password }),
};
