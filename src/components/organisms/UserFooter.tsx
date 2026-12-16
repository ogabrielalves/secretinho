import { IconButton } from "../atoms/IconButton";
import styles from "./UserFooter.module.css";

interface Props {
  username: string;
  isTwoFactorEnabled: boolean;
  onLock: () => void;
}

export function UserFooter({ username, isTwoFactorEnabled, onLock }: Props) {
  return (
    <div className={styles.footer}>
      <div className={styles.avatar}>{username.slice(0, 2).toUpperCase()}</div>
      <div className={styles.details}>
        <span className={styles.name}>{username}</span>
        <span className={styles.summary}>{isTwoFactorEnabled ? "2FA ativo" : "2FA desativado"}</span>
      </div>
      <IconButton icon="exit" label="Bloquear cofre" onClick={onLock} />
    </div>
  );
}
