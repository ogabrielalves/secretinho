import { useCallback, useEffect, useState, type ReactNode } from "react";
import { IconButton } from "../atoms/IconButton";
import styles from "./Drawer.module.css";

interface Props {
  label: string;
  leading: ReactNode;
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
  onClose: () => void;
}

export function Drawer({ label, leading, title, subtitle, children, footer, onClose }: Props) {
  const [isClosing, setIsClosing] = useState(false);
  const close = useCallback(() => setIsClosing(true), []);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [close]);

  return (
    <div
      className={`${styles.overlay} ${isClosing ? styles.closing : ""}`}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <aside
        role="dialog"
        aria-label={label}
        className={styles.drawer}
        onAnimationEnd={(event) => {
          if (isClosing && event.target === event.currentTarget) onClose();
        }}
      >
        <header className={styles.header}>
          <span className={styles.leading}>{leading}</span>
          <div className={styles.heading}>
            <h2 className={styles.title}>{title}</h2>
            <span className={styles.subtitle}>{subtitle}</span>
          </div>
          <IconButton isCompact icon="close" label="Fechar" onClick={close} />
        </header>
        <div className={styles.body}>{children}</div>
        <footer className={styles.footer}>{footer}</footer>
      </aside>
    </div>
  );
}
