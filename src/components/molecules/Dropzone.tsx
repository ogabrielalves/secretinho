import { Icon } from "../atoms/Icon";
import styles from "./Dropzone.module.css";

interface Props {
  title: string;
  hint: string;
  onClick: () => void;
}

export function Dropzone({ title, hint, onClick }: Props) {
  return (
    <button type="button" className={styles.dropzone} onClick={onClick}>
      <Icon name="upload" size={26} />
      <strong className={styles.title}>{title}</strong>
      <span className={styles.hint}>{hint}</span>
    </button>
  );
}
