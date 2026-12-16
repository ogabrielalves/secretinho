import { Button } from "../atoms/Button";
import form from "./Form.module.css";
import styles from "./RecoveryCodes.module.css";

interface Props {
  codes: string[];
  isCopied: boolean;
  onCopy: () => void;
  onDone: () => void;
}

export function RecoveryCodes({ codes, isCopied, onCopy, onDone }: Props) {
  return (
    <>
      <p className={styles.intro}>2FA ativado. Guarde estes códigos em um lugar seguro: cada um funciona uma vez, caso você perca o celular.</p>
      <div className={styles.grid}>
        {codes.map((code) => (
          <span key={code} className={styles.code}>
            {code}
          </span>
        ))}
      </div>
      <div className={form.footer}>
        <Button onClick={onCopy}>{isCopied ? "Copiado" : "Copiar códigos"}</Button>
        <Button variant="primary" onClick={onDone}>
          Já guardei
        </Button>
      </div>
    </>
  );
}
