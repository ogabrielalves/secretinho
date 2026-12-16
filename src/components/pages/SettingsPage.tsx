import type { Overview } from "../../types/vault";
import { PasswordSection } from "../organisms/PasswordSection";
import { TwoFactorSection } from "../organisms/TwoFactorSection";
import { UsernameSection } from "../organisms/UsernameSection";
import styles from "./SettingsPage.module.css";

interface Props {
  overview: Overview;
  onChanged: () => void;
  onEnableTwoFactor: () => void;
}

export function SettingsPage({ overview, onChanged, onEnableTwoFactor }: Props) {
  return (
    <div className={styles.page}>
      <h1>Configurações</h1>
      <UsernameSection username={overview.username} onChanged={onChanged} />
      <PasswordSection />
      <TwoFactorSection isEnabled={overview.isTwoFactorEnabled} onEnable={onEnableTwoFactor} onDisabled={onChanged} />
    </div>
  );
}
