import { useState, type FormEvent } from "react";
import { authApi } from "../../api/auth";
import { useAsyncAction } from "../../hooks/useAsyncAction";
import { useCountdown } from "../../hooks/useCountdown";
import { Button } from "../atoms/Button";
import { ErrorText } from "../atoms/ErrorText";
import { Glyph } from "../atoms/Glyph";
import { Icon } from "../atoms/Icon";
import { Input } from "../atoms/Input";
import { CODE_LENGTH, CodeInput } from "../molecules/CodeInput";
import { Field } from "../molecules/Field";
import { AuthLayout } from "../templates/AuthLayout";
import styles from "./Auth.module.css";

const RECOVERY_LENGTH = 14;

interface Props {
  onVerified: () => void;
  onBack: () => void;
}

export function TwoFactorPage({ onVerified, onBack }: Props) {
  const [code, setCode] = useState("");
  const [recovery, setRecovery] = useState("");
  const [isRecovery, setIsRecovery] = useState(false);
  const [isTrusted, setIsTrusted] = useState(false);
  const secondsLeft = useCountdown();
  const { error, isBusy, run } = useAsyncAction();
  const isReady = isRecovery ? recovery.length >= RECOVERY_LENGTH : code.length === CODE_LENGTH;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!isReady) return;
    const verify = isRecovery ? () => authApi.verifyRecoveryCode(recovery, isTrusted) : () => authApi.verifyCode(code, isTrusted);
    if (await run(verify)) onVerified();
  };

  return (
    <AuthLayout
      icon={<Glyph name="shield" size={44} />}
      title="Verificação em duas etapas"
      subtitle={isRecovery ? "Digite um dos códigos que você guardou ao ativar o 2FA." : "Abra seu app autenticador e digite o código de 6 dígitos."}
    >
      <form className={styles.form} onSubmit={submit}>
        {isRecovery ? (
          <Field label="Código de recuperação">
            <Input aria-invalid={Boolean(error)} isMono autoFocus placeholder="XXXX-XXXX-XXXX" value={recovery} onChange={(event) => setRecovery(event.target.value.toUpperCase())} />
          </Field>
        ) : (
          <>
            <CodeInput value={code} onChange={setCode} />
            <span className={styles.countdown}>Novo código em {String(secondsLeft).padStart(2, "0")}s</span>
          </>
        )}
        <label className={styles.check}>
          <input type="checkbox" checked={isTrusted} onChange={(event) => setIsTrusted(event.target.checked)} />
          Confiar neste computador por 30 dias
        </label>
        <ErrorText message={error} />
        <Button type="submit" variant="primary" disabled={!isReady || isBusy}>
          Verificar e abrir
        </Button>
        <Button variant="link" onClick={() => setIsRecovery(!isRecovery)}>
          {isRecovery ? "Usar o app autenticador" : "Usar código de recuperação"}
        </Button>
        <button type="button" className={styles.back} onClick={onBack}>
          <Icon name="back" size={16} />
          Voltar ao login
        </button>
      </form>
    </AuthLayout>
  );
}
