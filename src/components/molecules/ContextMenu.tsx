import { useEffect, useRef } from "react";
import type { IconName } from "../../domain/icons";
import { Icon } from "../atoms/Icon";
import styles from "./ContextMenu.module.css";

export interface MenuPosition {
  x: number;
  y: number;
}

interface Props {
  position: MenuPosition;
  options: { label: string; icon: IconName; isDanger?: boolean; onPick: () => void }[];
  onClose: () => void;
}

export function ContextMenu({ position, options, onClose }: Props) {
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    menu.current?.querySelector("button")?.focus();
    const closeOutside = (event: PointerEvent) => {
      if (!menu.current?.contains(event.target as Node)) onClose();
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("pointerdown", closeOutside);
    window.addEventListener("keydown", closeOnEscape);
    window.addEventListener("blur", onClose);
    window.addEventListener("resize", onClose);
    return () => {
      window.removeEventListener("pointerdown", closeOutside);
      window.removeEventListener("keydown", closeOnEscape);
      window.removeEventListener("blur", onClose);
      window.removeEventListener("resize", onClose);
    };
  }, [onClose, position]);

  const top = Math.min(position.y, window.innerHeight - options.length * 36 - 16);

  return (
    <div ref={menu} role="menu" className={styles.menu} style={{ left: position.x, top }}>
      {options.map((option) => (
        <button
          key={option.label}
          type="button"
          role="menuitem"
          className={`${styles.option} ${option.isDanger ? styles.danger : ""}`}
          onClick={() => {
            onClose();
            option.onPick();
          }}
        >
          <Icon name={option.icon} size={16} />
          {option.label}
        </button>
      ))}
    </div>
  );
}
