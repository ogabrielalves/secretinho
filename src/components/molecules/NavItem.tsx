import { Glyph } from "../atoms/Glyph";
import styles from "./NavItem.module.css";

interface Props {
  icon: string;
  label: string;
  accent?: string;
  count?: number;
  isSelected: boolean;
  onClick: () => void;
}

export function NavItem({ icon, label, accent, count, isSelected, onClick }: Props) {
  return (
    <button type="button" aria-pressed={isSelected} className={styles.item} onClick={onClick}>
      <Glyph name={icon} accent={accent} />
      <span className={styles.label}>{label}</span>
      {count !== undefined && <span className={styles.count}>{count}</span>}
    </button>
  );
}
