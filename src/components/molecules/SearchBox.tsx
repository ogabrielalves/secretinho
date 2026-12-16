import { Icon } from "../atoms/Icon";
import { Input } from "../atoms/Input";
import styles from "./SearchBox.module.css";

interface Props {
  value: string;
  onChange: (value: string) => void;
}

export function SearchBox({ value, onChange }: Props) {
  return (
    <div className={styles.box}>
      <Icon name="search" />
      <Input type="search" className={styles.input} aria-label="Buscar credenciais" placeholder="Buscar neste workspace" value={value} onChange={(event) => onChange(event.target.value)} />
    </div>
  );
}
