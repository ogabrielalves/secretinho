import { useState } from "react";
import { vaultApi } from "../../api/vault";
import { STATUS } from "../../domain/catalog";
import { useCopy } from "../../hooks/useCopy";
import type { Credential, CredentialSummary } from "../../types/vault";
import { Button } from "../atoms/Button";
import { Glyph } from "../atoms/Glyph";
import { Icon } from "../atoms/Icon";
import { IconButton } from "../atoms/IconButton";
import { TextArea } from "../atoms/TextArea";
import { Drawer } from "../molecules/Drawer";
import { SecretRow } from "../molecules/SecretRow";
import styles from "./CredentialDrawer.module.css";

interface Props {
  credential: Credential;
  summary: CredentialSummary;
  workspaceName: string;
  startsDeleting?: boolean;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onToggleFavorite: () => void;
}

export function CredentialDrawer({ credential, summary, workspaceName, startsDeleting = false, ...actions }: Props) {
  const [isVisible, setIsVisible] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(startsDeleting);
  const { copiedField, copy } = useCopy();
  const status = STATUS[summary.status];

  return (
    <Drawer
      label="Detalhe da credencial"
      leading={<Glyph name={credential.category} size={30} />}
      title={credential.name}
      subtitle={workspaceName}
      onClose={actions.onClose}
      footer={
        <>
          <Button className={credential.isFavorite ? styles.favorite : ""} onClick={actions.onToggleFavorite}>
            <Icon name="bookmark" />
            {credential.isFavorite ? "Remover dos favoritos" : "Adicionar aos favoritos"}
          </Button>
          <div className={styles.actions}>
            <Button onClick={actions.onEdit}>Editar</Button>
            <Button variant="danger" onClick={isConfirmingDelete ? actions.onDelete : () => setIsConfirmingDelete(true)}>
              {isConfirmingDelete ? "Confirmar exclusão" : "Apagar"}
            </Button>
          </div>
        </>
      }
    >
      <span className={styles.status} data-tone={status.tone}>
        {status.label}
      </span>
      <div className={styles.group}>
        <SecretRow label="Endereço" value={credential.url} />
        <SecretRow label="Usuário" value={credential.login}>
          <IconButton isCompact icon={copiedField === "login" ? "check" : "copy"} label={copiedField === "login" ? "Copiado" : "Copiar usuário"} onClick={() => copy("login", () => vaultApi.copyText(credential.login))} />
        </SecretRow>
        <SecretRow label="Senha" value={credential.password} isHidden={!isVisible}>
          <IconButton isCompact icon={isVisible ? "eyeOff" : "eye"} label={isVisible ? "Ocultar senha" : "Mostrar senha"} onClick={() => setIsVisible(!isVisible)} />
          <IconButton isCompact icon={copiedField === "password" ? "check" : "copy"} label={copiedField === "password" ? "Copiado" : "Copiar senha"} onClick={() => copy("password", () => vaultApi.copyPassword(credential.id))} />
        </SecretRow>
      </div>
      <label className={styles.note}>
        Descrição
        <TextArea readOnly rows={4} value={credential.note} />
      </label>
    </Drawer>
  );
}
