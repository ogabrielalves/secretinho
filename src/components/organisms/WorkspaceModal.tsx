import { useState, type FormEvent } from "react";
import { vaultApi } from "../../api/vault";
import { WORKSPACE_COLORS, WORKSPACE_SYMBOLS } from "../../domain/catalog";
import { useAsyncAction } from "../../hooks/useAsyncAction";
import type { Workspace } from "../../types/vault";
import { Button } from "../atoms/Button";
import { ErrorText } from "../atoms/ErrorText";
import { Glyph } from "../atoms/Glyph";
import { Input } from "../atoms/Input";
import { SectionLabel } from "../atoms/SectionLabel";
import { Field } from "../molecules/Field";
import { Modal } from "../molecules/Modal";
import form from "./Form.module.css";
import styles from "./WorkspaceModal.module.css";

interface Props {
  workspace?: Workspace;
  onClose: () => void;
  onSaved: () => void;
}

export function WorkspaceModal({ workspace, onClose, onSaved }: Props) {
  const [name, setName] = useState(workspace?.name ?? "");
  const [icon, setIcon] = useState<string>(workspace?.icon ?? WORKSPACE_SYMBOLS[1].id);
  const [color, setColor] = useState(workspace?.color ?? WORKSPACE_COLORS[0].id);
  const { error, isBusy, run } = useAsyncAction();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const save = () => (workspace ? vaultApi.updateWorkspace(workspace.id, name, icon, color) : vaultApi.createWorkspace(name, icon, color));
    if (await run(save)) onSaved();
  };

  return (
    <Modal title={workspace ? "Editar workspace" : "Novo workspace"} onClose={onClose}>
      <form className={form.form} onSubmit={submit}>
        <Field label="Nome">
          <Input aria-invalid={Boolean(error)} autoFocus placeholder="Ex.: Empresa Z" value={name} onChange={(event) => setName(event.target.value)} />
        </Field>
        <SectionLabel>Símbolo</SectionLabel>
        <div className={styles.options}>
          {WORKSPACE_SYMBOLS.map((symbol) => (
            <button key={symbol.id} type="button" className={styles.symbol} aria-label={symbol.label} aria-pressed={symbol.id === icon} onClick={() => setIcon(symbol.id)}>
              <Glyph name={symbol.id} size={28} accent={color} />
            </button>
          ))}
        </div>
        <SectionLabel>Cor</SectionLabel>
        <div className={styles.options}>
          {WORKSPACE_COLORS.map((swatch) => (
            <button key={swatch.id} type="button" className={styles.swatch} style={{ background: swatch.id }} aria-label={swatch.label} aria-pressed={swatch.id === color} onClick={() => setColor(swatch.id)} />
          ))}
        </div>
        <ErrorText message={error} />
        <div className={form.footer}>
          <Button onClick={onClose}>Cancelar</Button>
          <Button type="submit" variant="primary" disabled={isBusy}>
            {workspace ? "Salvar alterações" : "Criar workspace"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
