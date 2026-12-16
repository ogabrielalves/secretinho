import { useEffect, useState, type FormEvent } from "react";
import { authApi } from "../../api/auth";
import { useAsyncAction } from "../../hooks/useAsyncAction";
import { AppIcon } from "../atoms/AppIcon";
import { Button } from "../atoms/Button";
import { ErrorText } from "../atoms/ErrorText";
import { Input } from "../atoms/Input";
import { Field } from "../molecules/Field";
import { AuthLayout } from "../templates/AuthLayout";
import styles from "./Auth.module.css";

export function LoginPage({ onLoggedIn }: { onLoggedIn: (needsCode: boolean) => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isVisible, setIsVisible] = useState(false);
  const [isFirstAccess, setIsFirstAccess] = useState(false);
  const { error, isBusy, run } = useAsyncAction();

  useEffect(() => {
    void authApi.isFirstAccess().then(setIsFirstAccess);
  }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    await run(async () => onLoggedIn(await authApi.login(username, password)));
  };

  return (
    <AuthLayout icon={<AppIcon size={72} />} title="Entrar no Secretinho" subtitle="Informe seu usuário e sua senha mestra.">
      <form className={styles.form} onSubmit={submit}>
        <Field label="Usuário">
          <Input autoFocus placeholder="Digite seu usuário" value={username} onChange={(event) => setUsername(event.target.value)} />
        </Field>
        <Field label="Senha mestra">
          <Input type={isVisible ? "text" : "password"} placeholder="Digite sua senha" value={password} onChange={(event) => setPassword(event.target.value)} />
        </Field>
        <button type="button" className={styles.toggle} onClick={() => setIsVisible(!isVisible)}>
          {isVisible ? "Ocultar senha" : "Mostrar senha"}
        </button>
        <ErrorText message={error} />
        <Button type="submit" variant="primary" disabled={isBusy || !username || !password}>
          {isBusy ? "Abrindo..." : "Entrar"}
        </Button>
        {isFirstAccess && (
          <p className={styles.hint}>
            Primeiro acesso? Use <strong>admin</strong> e <strong>12345678</strong>, depois troque em Configurações.
          </p>
        )}
      </form>
    </AuthLayout>
  );
}
