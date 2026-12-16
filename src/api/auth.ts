import { invoke } from "@tauri-apps/api/core";

export const authApi = {
  isFirstAccess: () => invoke<boolean>("is_first_access"),
  login: (username: string, password: string) => invoke<boolean>("login", { username, password }),
  verifyCode: (code: string, trust: boolean) => invoke<void>("verify_code", { code, trust }),
  verifyRecoveryCode: (code: string, trust: boolean) =>
    invoke<void>("verify_recovery_code", { code, trust }),
  lock: () => invoke<void>("lock"),
  changePassword: (current: string, next: string) =>
    invoke<void>("change_password", { current, next }),
  changeUsername: (username: string, password: string) =>
    invoke<void>("change_username", { username, password }),
};
