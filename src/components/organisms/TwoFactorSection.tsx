import { useState, type FormEvent } from "react";
import { twoFactorApi } from "../../api/twoFactor";
import { useAsyncAction } from "../../hooks/useAsyncAction";
import { Badge } from "../atoms/Badge";
import { Button } from "../atoms/Button";
import { ErrorText } from "../atoms/ErrorText";
import { Field } from "../molecules/Field";
import { PasswordInput } from "../molecules/PasswordInput";
import { SettingsSection } from "../molecules/SettingsSection";
import styles from "./Settings.module.css";

interface Props {
  isEnabled: boolean;
  onEnable: () => void;
  onDisabled: () => void;
}

export function TwoFactorSection({ isEnabled, onEnable, onDisabled }: Props) {
  const [isConfirming, setIsConfirming] = useState(false);
  const [password, setPassword] = useState("");
  const { error, isBusy, run } = useAsyncAction();

  const disable = async (event: FormEvent) => {
    event.preventDefault();
    if (await run(() => twoFactorApi.disable(password))) {
      setPassword("");
      setIsConfirming(false);
      onDisabled();
    }
  };

  return (
    <SettingsSection title="Verificação em 2 etapas" description="Código do app autenticador ao entrar.">
      <div className={styles.status}>
        <Badge isActive={isEnabled} label={isEnabled ? "Ativo" : "Desativado"} />
        {isEnabled ? (
          <Button onClick={() => setIsConfirming(true)}>Desativar</Button>
        ) : (
          <Button variant="primary" onClick={onEnable}>
            Ativar 2FA
          </Button>
        )}
      </div>
      {isEnabled && isConfirming && (
        <form className={styles.inline} onSubmit={disable}>
          <Field label="Confirme sua senha mestra para desativar">
            <PasswordInput aria-invalid={Boolean(error)} autoFocus value={password} onChange={(event) => setPassword(event.target.value)} />
          </Field>
          <Button type="submit" variant="danger" disabled={!password || isBusy}>
            Confirmar
          </Button>
        </form>
      )}
      <ErrorText message={error} />
    </SettingsSection>
  );
}
