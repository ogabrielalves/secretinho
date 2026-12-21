import { useState } from "react";
import { vaultApi } from "../../api/vault";
import { useAsyncAction } from "../../hooks/useAsyncAction";
import type { Credential, Workspace } from "../../types/vault";
import { Button } from "../atoms/Button";
import { ErrorText } from "../atoms/ErrorText";
import { SectionLabel } from "../atoms/SectionLabel";
import { Dropdown } from "../molecules/Dropdown";
import { Modal } from "../molecules/Modal";
import form from "./Form.module.css";
import styles from "./MoveCredentialModal.module.css";

interface Props {
  credential: Credential;
  workspaces: Workspace[];
  onClose: () => void;
  onMoved: () => void;
}

export function MoveCredentialModal({ credential, workspaces, onClose, onMoved }: Props) {
  const others = workspaces.filter((item) => item.id !== credential.workspaceId);
  const [targetId, setTargetId] = useState(others[0]?.id);
  const { error, isBusy, run } = useAsyncAction();

  const move = async () => {
    if (targetId === undefined) return;
    if (await run(() => vaultApi.saveCredential({ ...credential, workspaceId: targetId }))) onMoved();
  };

  return (
    <Modal title="Mover para outro workspace" onClose={onClose}>
      <div className={form.form}>
        <p className={styles.summary}>
          {others.length === 0 ? "Não há outro workspace. Crie um antes de mover." : `Para onde “${credential.name}” deve ir?`}
        </p>
        {others.length > 0 && targetId !== undefined && (
          <>
            <SectionLabel>Workspace de destino</SectionLabel>
            <Dropdown value={targetId} options={others.map(({ id, name, icon, color }) => ({ id, label: name, icon, accent: color }))} onChange={setTargetId} />
          </>
        )}
        <ErrorText message={error} />
        <div className={form.footer}>
          <Button onClick={onClose}>Cancelar</Button>
          <Button variant="primary" disabled={targetId === undefined || isBusy} onClick={move}>
            Mover
          </Button>
        </div>
      </div>
    </Modal>
  );
}
