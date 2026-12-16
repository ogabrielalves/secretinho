import { useCallback, useState } from "react";
import { authApi } from "./api/auth";
import { TitleBar } from "./components/organisms/TitleBar";
import { LoginPage } from "./components/pages/LoginPage";
import { TwoFactorPage } from "./components/pages/TwoFactorPage";
import { VaultPage } from "./components/pages/VaultPage";
import { useIdleLock } from "./hooks/useIdleLock";
import styles from "./App.module.css";

type Screen = "login" | "twoFactor" | "vault";

export function App() {
  const [screen, setScreen] = useState<Screen>("login");

  const lock = useCallback(async () => {
    await authApi.lock();
    setScreen("login");
  }, []);

  useIdleLock(screen !== "login", lock);

  return (
    <div className={styles.app}>
      <TitleBar />
      {screen === "login" && <LoginPage onLoggedIn={(needsCode) => setScreen(needsCode ? "twoFactor" : "vault")} />}
      {screen === "twoFactor" && <TwoFactorPage onVerified={() => setScreen("vault")} onBack={lock} />}
      {screen === "vault" && <VaultPage onLock={lock} />}
    </div>
  );
}
