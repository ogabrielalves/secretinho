import { useState, type FormEvent } from "react";
import { authApi } from "../../api/auth";
import { useAsyncAction } from "../../hooks/useAsyncAction";
import { Button } from "../atoms/Button";
import { ErrorText } from "../atoms/ErrorText";
import { Input } from "../atoms/Input";
import { Field } from "../molecules/Field";
import { PasswordInput } from "../molecules/PasswordInput";
import { SettingsSection } from "../molecules/SettingsSection";
import styles from "./Settings.module.css";

interface Props {
  username: string;
  onChanged: () => void;
}

export function UsernameSection({ username, onChanged }: Props) {
  const [name, setName] = useState(username);
  const [password, setPassword] = useState("");
  const [isSaved, setIsSaved] = useState(false);
  const { error, isBusy, run } = useAsyncAction();
  const canSave = name.trim().length > 0 && name.trim() !== username && password.length > 0;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!canSave) return;
    if (await run(() => authApi.changeUsername(name, password))) {
      setName(name.trim());
      setPassword("");
      setIsSaved(true);
      onChanged();
    }
  };

  return (
    <SettingsSection title="Usuário" description="Nome usado para entrar no cofre.">
      <form className={styles.form} onSubmit={submit}>
        <div className={styles.columns}>
          <Field label="Usuário">
            <Input value={name} onChange={(event) => {
              setName(event.target.value);
              setIsSaved(false);
            }} />
          </Field>
          <Field label="Senha mestra">
            <PasswordInput aria-invalid={Boolean(error)} value={password} onChange={(event) => setPassword(event.target.value)} />
          </Field>
        </div>
        <ErrorText message={error} />
        <div className={styles.footer}>
          <span role="status" className={styles.success}>
            {isSaved ? "Usuário alterado." : ""}
          </span>
          <Button type="submit" variant="primary" disabled={!canSave || isBusy}>
            Salvar usuário
          </Button>
        </div>
      </form>
    </SettingsSection>
  );
}
