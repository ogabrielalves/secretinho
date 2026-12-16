import { useEffect, useState } from "react";
import { twoFactorApi } from "../../api/twoFactor";
import { vaultApi } from "../../api/vault";
import { useAsyncAction } from "../../hooks/useAsyncAction";
import { useCopy } from "../../hooks/useCopy";
import type { Enrollment } from "../../types/vault";
import { ErrorText } from "../atoms/ErrorText";
import { Modal } from "../molecules/Modal";
import { RecoveryCodes } from "./RecoveryCodes";
import { TwoFactorScan } from "./TwoFactorScan";

export function TwoFactorModal({ onClose }: { onClose: () => void }) {
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [recoveryCodes, setRecoveryCodes] = useState<string[] | null>(null);
  const { error, isBusy, run } = useAsyncAction();
  const { copiedField, copy } = useCopy();

  useEffect(() => {
    void run(async () => setEnrollment(await twoFactorApi.start()));
  }, [run]);

  const confirm = (code: string) => run(async () => setRecoveryCodes(await twoFactorApi.confirm(code)));

  return (
    <Modal title="Ativar verificação em duas etapas" onClose={onClose} isWide>
      {recoveryCodes && (
        <RecoveryCodes codes={recoveryCodes} isCopied={copiedField === "recovery"} onCopy={() => copy("recovery", () => vaultApi.copyText(recoveryCodes.join("\n")))} onDone={onClose} />
      )}
      {!recoveryCodes && enrollment && (
        <TwoFactorScan enrollment={enrollment} isBusy={isBusy} isCopied={copiedField === "secret"} onCopySecret={() => copy("secret", () => vaultApi.copyText(enrollment.secret))} onConfirm={confirm} />
      )}
      <ErrorText message={error} />
    </Modal>
  );
}
