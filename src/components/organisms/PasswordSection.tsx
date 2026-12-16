import { useState, type FormEvent } from "react";
import { authApi } from "../../api/auth";
import { useAsyncAction } from "../../hooks/useAsyncAction";
import { Button } from "../atoms/Button";
import { ErrorText } from "../atoms/ErrorText";
import { Field } from "../molecules/Field";
import { PasswordInput } from "../molecules/PasswordInput";
import { PasswordChecklist } from "../molecules/PasswordChecklist";
import { SettingsSection } from "../molecules/SettingsSection";
import styles from "./Settings.module.css";

const MINIMUM_LENGTH = 12;
const EMPTY = { current: "", next: "", confirm: "" };

export function PasswordSection() {
  const [values, setValues] = useState(EMPTY);
  const [isSaved, setIsSaved] = useState(false);
  const { error, isBusy, run } = useAsyncAction();

  const update = (changes: Partial<typeof EMPTY>) => {
    setIsSaved(false);
    setValues((current) => ({ ...current, ...changes }));
  };

  const rules = [
    { label: `Pelo menos ${MINIMUM_LENGTH} caracteres`, isMet: values.next.length >= MINIMUM_LENGTH },
    { label: "Diferente da atual", isMet: values.next.length > 0 && values.next !== values.current },
    { label: "Confirmação igual", isMet: values.confirm.length > 0 && values.confirm === values.next },
  ];
  const canSave = values.current.length > 0 && rules.every((rule) => rule.isMet);

  const isConfirmed = values.confirm.length > 0 && values.confirm === values.next;
  const isMismatched = values.confirm.length > 0 && !values.next.startsWith(values.confirm);
  const confirmMessage = isConfirmed ? "Tudo certo." : isMismatched ? "As senhas não coincidem." : "";

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!canSave) return;
    if (await run(() => authApi.changePassword(values.current, values.next))) {
      setValues(EMPTY);
      setIsSaved(true);
    }
  };

  return (
    <SettingsSection title="Senha mestra" description="Abre e criptografa o cofre.">
      <form className={styles.form} onSubmit={submit}>
        <Field label="Senha atual">
          <PasswordInput aria-invalid={Boolean(error)} value={values.current} onChange={(event) => update({ current: event.target.value })} />
        </Field>
        <div className={styles.columns}>
          <Field label="Nova senha">
            <PasswordInput value={values.next} onChange={(event) => update({ next: event.target.value })} />
          </Field>
          <Field label="Confirmar nova senha" isValid={isConfirmed} message={confirmMessage}>
            <PasswordInput aria-invalid={isMismatched} data-valid={isConfirmed} value={values.confirm} onChange={(event) => update({ confirm: event.target.value })} />
          </Field>
        </div>
        <PasswordChecklist rules={rules} />
        <ErrorText message={error} />
        <div className={styles.footer}>
          <span role="status" className={styles.success}>
            {isSaved ? "Senha mestra alterada." : ""}
          </span>
          <Button type="submit" variant="primary" disabled={!canSave || isBusy}>
            Salvar nova senha
          </Button>
        </div>
      </form>
    </SettingsSection>
  );
}
