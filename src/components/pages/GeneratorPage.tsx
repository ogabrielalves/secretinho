import { useState } from "react";
import { vaultApi } from "../../api/vault";
import { DEFAULT_OPTIONS, generate, type GeneratorOptions, type GeneratorTab } from "../../domain/generator";
import { useCopy } from "../../hooks/useCopy";
import type { CredentialDraft } from "../../types/vault";
import { Button } from "../atoms/Button";
import { Glyph } from "../atoms/Glyph";
import { Icon } from "../atoms/Icon";
import { ChipGroup } from "../molecules/ChipGroup";
import { GeneratorControls } from "../organisms/GeneratorControls";
import styles from "./GeneratorPage.module.css";

const TABS: { id: GeneratorTab; label: string }[] = [
  { id: "password", label: "Senha" },
  { id: "username", label: "Usuário" },
  { id: "phrase", label: "Frase" },
];

export function GeneratorPage({ onUse }: { onUse: (changes: Partial<CredentialDraft>) => void }) {
  const [options, setOptions] = useState(DEFAULT_OPTIONS);
  const [generated, setGenerated] = useState(() => generate(DEFAULT_OPTIONS));
  const { copiedField, copy } = useCopy();

  const change = (changes: Partial<GeneratorOptions>) => {
    const next = { ...options, ...changes };
    setOptions(next);
    setGenerated(generate(next));
  };

  return (
    <div className={styles.page}>
      <div className={styles.title}>
        <Glyph name="dice" size={34} />
        <h1>Gerador</h1>
      </div>
      <ChipGroup options={TABS} isSelected={(id) => id === options.tab} onPick={(tab) => change({ tab })} />
      <div className={styles.result}>
        <output className={styles.value}>{generated}</output>
        <div className={styles.actions}>
          <Button variant="primary" onClick={() => change({})}>
            <Icon name="refresh" size={16} />
            Gerar outro
          </Button>
          <Button onClick={() => copy("generated", () => vaultApi.copyText(generated))}>
            <Icon name="copy" size={16} />
            {copiedField === "generated" ? "Copiado" : "Copiar"}
          </Button>
          <Button variant="link" onClick={() => onUse(options.tab === "username" ? { login: generated } : { password: generated })}>
            Usar em nova credencial
          </Button>
        </div>
      </div>
      <GeneratorControls options={options} onChange={change} />
    </div>
  );
}
