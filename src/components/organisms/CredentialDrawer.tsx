import { useState } from "react";
import { vaultApi } from "../../api/vault";
import { STATUS } from "../../domain/catalog";
import { useCopy } from "../../hooks/useCopy";
import type { Credential, CredentialSummary } from "../../types/vault";
import { Button } from "../atoms/Button";
import { Glyph } from "../atoms/Glyph";
import { Input } from "../atoms/Input";
import { TextArea } from "../atoms/TextArea";
import { Field } from "../molecules/Field";
import { Modal } from "../molecules/Modal";
import styles from "./CredentialDrawer.module.css";

interface Props {
  credential: Credential;
  summary: CredentialSummary;
  workspaceName: string;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onToggleFavorite: () => void;
}

export function CredentialDrawer({ credential, summary, workspaceName, ...actions }: Props) {
  const [isVisible, setIsVisible] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const { copiedField, copy } = useCopy();
  const status = STATUS[summary.status];

  return (
    <Modal title={credential.name} onClose={actions.onClose} isDrawer>
      <div className={styles.origin}>
        <Glyph name={credential.category} size={34} />
        <span>{workspaceName}</span>
      </div>
      <Field label="Endereço">
        <Input readOnly value={credential.url} />
      </Field>
      <div className={styles.row}>
        <Field label="Usuário">
          <Input readOnly isMono value={credential.login} />
        </Field>
        <Button onClick={() => copy("login", () => vaultApi.copyText(credential.login))}>{copiedField === "login" ? "Copiado" : "Copiar"}</Button>
      </div>
      <div className={styles.row}>
        <Field label="Senha">
          <Input readOnly isMono type={isVisible ? "text" : "password"} value={credential.password} />
        </Field>
        <Button onClick={() => copy("password", () => vaultApi.copyPassword(credential.id))}>{copiedField === "password" ? "Copiado" : "Copiar"}</Button>
      </div>
      <Button onClick={() => setIsVisible(!isVisible)}>{isVisible ? "Ocultar senha" : "Mostrar senha"}</Button>
      <Field label="Descrição">
        <TextArea readOnly value={credential.note} />
      </Field>
      <div className={styles.status} data-tone={status.tone}>
        {status.label}
      </div>
      <div className={styles.actions}>
        <Button onClick={actions.onToggleFavorite}>
          <Glyph name="favorite" />
          {credential.isFavorite ? "Remover dos favoritos" : "Adicionar aos favoritos"}
        </Button>
        <Button onClick={actions.onEdit}>Editar</Button>
        <Button variant="danger" onClick={isConfirmingDelete ? actions.onDelete : () => setIsConfirmingDelete(true)}>
          {isConfirmingDelete ? "Clique de novo para apagar" : "Apagar"}
        </Button>
      </div>
    </Modal>
  );
}
