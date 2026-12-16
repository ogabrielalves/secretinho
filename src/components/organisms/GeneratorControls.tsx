import { CHARSETS, strengthOf, type CharsetId, type GeneratorOptions, type UsernameStyle } from "../../domain/generator";
import { SectionLabel } from "../atoms/SectionLabel";
import { ChipGroup } from "../molecules/ChipGroup";
import { Field } from "../molecules/Field";
import styles from "./GeneratorControls.module.css";

interface Props {
  options: GeneratorOptions;
  onChange: (changes: Partial<GeneratorOptions>) => void;
}

const USERNAME_STYLES: { id: UsernameStyle; label: string }[] = [
  { id: "wordNumber", label: "Palavra e número" },
  { id: "twoWords", label: "Duas palavras" },
  { id: "letters", label: "Letras aleatórias" },
];

const SEPARATORS = [
  { id: "-", label: "Hífen" },
  { id: ".", label: "Ponto" },
  { id: "_", label: "Sublinhado" },
  { id: "", label: "Nenhum" },
];

function PasswordControls({ options, onChange }: Props) {
  const toggle = (id: CharsetId) => {
    const sets = options.sets.includes(id) ? options.sets.filter((entry) => entry !== id) : [...options.sets, id];
    if (sets.length > 0) onChange({ sets });
  };

  return (
    <>
      <Field label={`Tamanho: ${options.length} caracteres`}>
        <input type="range" className={styles.range} min={8} max={40} value={options.length} onChange={(event) => onChange({ length: Number(event.target.value) })} />
      </Field>
      <SectionLabel>Incluir</SectionLabel>
      <ChipGroup options={CHARSETS} isSelected={(id) => options.sets.includes(id)} onPick={toggle} />
      <span className={styles.strength}>
        Força estimada: <strong>{strengthOf(options)}</strong>
      </span>
    </>
  );
}

function SeparatorControls({ options, onChange }: Props) {
  return (
    <>
      <SectionLabel>Separador</SectionLabel>
      <ChipGroup options={SEPARATORS} isSelected={(id) => id === options.separator} onPick={(separator) => onChange({ separator })} />
    </>
  );
}

function UsernameControls(props: Props) {
  return (
    <>
      <SectionLabel>Formato</SectionLabel>
      <ChipGroup options={USERNAME_STYLES} isSelected={(id) => id === props.options.usernameStyle} onPick={(usernameStyle) => props.onChange({ usernameStyle })} />
      <SeparatorControls {...props} />
    </>
  );
}

function PhraseControls(props: Props) {
  const { options, onChange } = props;
  const extras = [
    { id: "isCapitalized" as const, label: "Iniciais maiúsculas" },
    { id: "hasNumber" as const, label: "Número no final" },
  ];

  return (
    <>
      <Field label={`Quantidade: ${options.wordCount} palavras`}>
        <input type="range" className={styles.range} min={3} max={8} value={options.wordCount} onChange={(event) => onChange({ wordCount: Number(event.target.value) })} />
      </Field>
      <SeparatorControls {...props} />
      <SectionLabel>Extras</SectionLabel>
      <ChipGroup options={extras} isSelected={(id) => options[id]} onPick={(id) => onChange({ [id]: !options[id] })} />
    </>
  );
}

const CONTROLS = { password: PasswordControls, username: UsernameControls, phrase: PhraseControls };

export function GeneratorControls(props: Props) {
  const Controls = CONTROLS[props.options.tab];
  return (
    <div className={styles.panel}>
      <Controls {...props} />
    </div>
  );
}
