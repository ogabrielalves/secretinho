import { useState, type FormEvent } from "react";
import { vaultApi } from "../../api/vault";
import { CATEGORIES } from "../../domain/catalog";
import { DEFAULT_OPTIONS, generate } from "../../domain/generator";
import { useAsyncAction } from "../../hooks/useAsyncAction";
import type { CredentialDraft, Workspace } from "../../types/vault";
import { Button } from "../atoms/Button";
import { ErrorText } from "../atoms/ErrorText";
import { Glyph } from "../atoms/Glyph";
import { Input } from "../atoms/Input";
import { SectionLabel } from "../atoms/SectionLabel";
import { TextArea } from "../atoms/TextArea";
import { ChipGroup } from "../molecules/ChipGroup";
import { Field } from "../molecules/Field";
import { Modal } from "../molecules/Modal";
import styles from "./Form.module.css";

interface Props {
  initial: CredentialDraft;
  workspaces: Workspace[];
  onClose: () => void;
  onSaved: (workspaceId: number) => void;
}

export function CredentialFormModal({ initial, workspaces, onClose, onSaved }: Props) {
  const [draft, setDraft] = useState(initial);
  const { error, isBusy, run } = useAsyncAction();
  const update = (changes: Partial<CredentialDraft>) => setDraft((current) => ({ ...current, ...changes }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (await run(() => vaultApi.saveCredential(draft))) onSaved(draft.workspaceId);
  };

  return (
    <Modal title={initial.id === null ? "Nova credencial" : "Editar credencial"} onClose={onClose}>
      <form className={styles.form} onSubmit={submit}>
        <SectionLabel>Workspace</SectionLabel>
        <ChipGroup options={workspaces.map(({ id, name }) => ({ id, label: name }))} isSelected={(id) => id === draft.workspaceId} onPick={(workspaceId) => update({ workspaceId })} />
        <SectionLabel>Categoria</SectionLabel>
        <ChipGroup options={CATEGORIES} isSelected={(id) => id === draft.category} onPick={(category) => update({ category })} />
        <Field label="Nome">
          <Input aria-invalid={Boolean(error)} autoFocus placeholder="Ex.: VPN corporativa" value={draft.name} onChange={(event) => update({ name: event.target.value })} />
        </Field>
        <div className={styles.columns}>
          <Field label="Endereço">
            <Input placeholder="https://" value={draft.url} onChange={(event) => update({ url: event.target.value })} />
          </Field>
          <Field label="Usuário">
            <Input placeholder="usuario@empresa" value={draft.login} onChange={(event) => update({ login: event.target.value })} />
          </Field>
        </div>
        <div className={styles.row}>
          <Field label="Senha">
            <Input isMono placeholder="Digite ou gere uma senha" value={draft.password} onChange={(event) => update({ password: event.target.value })} />
          </Field>
          <Button onClick={() => update({ password: generate(DEFAULT_OPTIONS) })}>
            <Glyph name="dice" />
            Gerar senha
          </Button>
        </div>
        <Field label="Descrição (opcional)">
          <TextArea placeholder="Ex.: acesso só pela VPN, renovar a cada 90 dias" value={draft.note} onChange={(event) => update({ note: event.target.value })} />
        </Field>
        <ErrorText message={error} />
        <div className={styles.footer}>
          <Button onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="primary" disabled={isBusy}>
            Guardar no cofre
          </Button>
        </div>
      </form>
    </Modal>
  );
}
