import { useEffect, type ReactNode } from "react";
import { IconButton } from "../atoms/IconButton";
import styles from "./Modal.module.css";

interface Props {
  title: string;
  children: ReactNode;
  onClose: () => void;
  isWide?: boolean;
}

export function Modal({ title, children, onClose, isWide = false }: Props) {
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  return (
    <div className={styles.overlay}>
      <div role="dialog" aria-label={title} className={`${styles.dialog} ${isWide ? styles.wide : ""}`}>
        <header className={styles.header}>
          <h2 className={styles.title}>{title}</h2>
          <IconButton icon="close" label="Fechar" onClick={onClose} />
        </header>
        {children}
      </div>
    </div>
  );
}
