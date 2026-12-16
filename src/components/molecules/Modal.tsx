import { useEffect, type ReactNode } from "react";
import { IconButton } from "../atoms/IconButton";
import styles from "./Modal.module.css";

interface Props {
  title: string;
  children: ReactNode;
  onClose: () => void;
  isDrawer?: boolean;
  isWide?: boolean;
}

export function Modal({ title, children, onClose, isDrawer = false, isWide = false }: Props) {
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  const panel = isDrawer ? styles.drawer : `${styles.dialog} ${isWide ? styles.wide : ""}`;

  return (
    <div className={`${styles.overlay} ${isDrawer ? styles.alignEnd : ""}`}>
      <div role="dialog" aria-label={title} className={panel}>
        <header className={styles.header}>
          <h2 className={styles.title}>{title}</h2>
          <IconButton icon="close" label="Fechar" onClick={onClose} />
        </header>
        {children}
      </div>
    </div>
  );
}
