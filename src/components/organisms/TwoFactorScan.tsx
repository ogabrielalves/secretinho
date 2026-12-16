import { useState, type FormEvent } from "react";
import type { Enrollment } from "../../types/vault";
import { Button } from "../atoms/Button";
import { CODE_LENGTH, CodeInput } from "../molecules/CodeInput";
import styles from "./TwoFactorScan.module.css";

interface Props {
  enrollment: Enrollment;
  isBusy: boolean;
  isCopied: boolean;
  onCopySecret: () => void;
  onConfirm: (code: string) => void;
}

export function TwoFactorScan({ enrollment, isBusy, isCopied, onCopySecret, onConfirm }: Props) {
  const [code, setCode] = useState("");
  const groupedSecret = enrollment.secret.match(/.{1,4}/g)?.join(" ");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (code.length === CODE_LENGTH) onConfirm(code);
  };

  return (
    <div className={styles.columns}>
      <div className={styles.qrColumn}>
        <img className={styles.qr} src={enrollment.qr} alt="QR Code para ativar o 2FA" />
        <span className={styles.hint}>Não consegue escanear? Use a chave:</span>
        <button type="button" className={styles.secret} onClick={onCopySecret}>
          {isCopied ? "Chave copiada" : groupedSecret}
        </button>
      </div>
      <form className={styles.steps} onSubmit={submit}>
        <ol className={styles.list}>
          <li>Abra seu app autenticador.</li>
          <li>Escaneie o QR Code.</li>
          <li>Digite o primeiro código gerado.</li>
        </ol>
        <CodeInput value={code} onChange={setCode} />
        <Button type="submit" variant="primary" disabled={isBusy || code.length < CODE_LENGTH}>
          Validar e ativar
        </Button>
      </form>
    </div>
  );
}
