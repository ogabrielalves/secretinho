import { useState, type FormEvent } from "react";
import { vaultApi } from "../../api/vault";
import { useAsyncAction } from "../../hooks/useAsyncAction";
import type { Workspace } from "../../types/vault";
import { Button } from "../atoms/Button";
import { ErrorText } from "../atoms/ErrorText";
import { Input } from "../atoms/Input";
import { ChipGroup } from "../molecules/ChipGroup";
import { Field } from "../molecules/Field";
import { Modal } from "../molecules/Modal";
import { RadioCard } from "../molecules/RadioCard";
import form from "./Form.module.css";
import styles from "./DeleteWorkspaceModal.module.css";

interface Props {
  workspace: Workspace;
  workspaces: Workspace[];
  credentialCount: number;
  onClose: () => void;
  onDeleted: (nextWorkspaceId: number) => void;
}

export function DeleteWorkspaceModal({ workspace, workspaces, credentialCount, onClose, onDeleted }: Props) {
  const others = workspaces.filter((item) => item.id !== workspace.id);
  const [isMoving, setIsMoving] = useState(true);
  const [targetId, setTargetId] = useState(others[0]?.id);
  const [confirmation, setConfirmation] = useState("");
  const { error, isBusy, run } = useAsyncAction();

  const hasOptions = others.length > 0 && credentialCount > 0;
  const canDelete = others.length > 0 && (!hasOptions || isMoving || confirmation.trim() === workspace.name);

  const describe = () => {
    if (others.length === 0) return "Este é o único workspace. Crie outro antes de excluir.";
    if (credentialCount === 0) return `“${workspace.name}” está vazio.`;
    const total = credentialCount === 1 ? "1 senha" : `${credentialCount} senhas`;
    return `“${workspace.name}” tem ${total}. O que fazer com elas?`;
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!canDelete) return;
    const moveTo = hasOptions && isMoving ? targetId : null;
    if (await run(() => vaultApi.deleteWorkspace(workspace.id, moveTo))) onDeleted(targetId);
  };

  return (
    <Modal title="Excluir workspace" onClose={onClose}>
      <form className={form.form} onSubmit={submit}>
        <p className={styles.summary}>{describe()}</p>
        {hasOptions && (
          <>
            <RadioCard name="delete-mode" title="Mover as senhas" description="Elas continuam no cofre, em outro workspace." isChecked={isMoving} onChoose={() => setIsMoving(true)}>
              <ChipGroup options={others.map(({ id, name }) => ({ id, label: name }))} isSelected={(id) => id === targetId} onPick={setTargetId} />
            </RadioCard>
            <RadioCard name="delete-mode" title="Excluir as senhas junto" description="Não dá para desfazer." isDanger isChecked={!isMoving} onChoose={() => setIsMoving(false)}>
              <Field label={`Digite “${workspace.name}” para confirmar`}>
                <Input value={confirmation} onChange={(event) => setConfirmation(event.target.value)} />
              </Field>
            </RadioCard>
          </>
        )}
        <ErrorText message={error} />
        <div className={form.footer}>
          <Button onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="danger" disabled={!canDelete || isBusy}>
            Excluir workspace
          </Button>
        </div>
      </form>
    </Modal>
  );
}
