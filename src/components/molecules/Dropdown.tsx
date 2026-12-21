import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Glyph } from "../atoms/Glyph";
import { Icon } from "../atoms/Icon";
import styles from "./Dropdown.module.css";

interface Option {
  id: number;
  label: string;
  icon: string;
  accent: string;
}

interface Props {
  options: Option[];
  value: number;
  onChange: (id: number) => void;
}

export function Dropdown({ options, value, onChange }: Props) {
  const [rect, setRect] = useState<DOMRect | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const selected = options.find((option) => option.id === value) ?? options[0];

  useEffect(() => {
    if (!rect) return;
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent) {
        if (event.key !== "Escape") return;
        event.stopPropagation();
      } else if (root.current?.contains(event.target as Node) || list.current?.contains(event.target as Node)) return;
      setRect(null);
    };
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", close, true);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", close, true);
      window.removeEventListener("resize", close);
    };
  }, [rect]);

  return (
    <div ref={root} className={styles.root}>
      <button type="button" className={styles.trigger} aria-haspopup="listbox" aria-expanded={rect !== null} onClick={(event) => setRect(rect ? null : event.currentTarget.getBoundingClientRect())}>
        <Glyph name={selected.icon} accent={selected.accent} size={22} />
        <span className={styles.label}>{selected.label}</span>
        <span className={styles.chevron} data-open={rect !== null}>
          <Icon name="chevron" size={16} />
        </span>
      </button>
      {rect &&
        createPortal(
          <div ref={list} role="listbox" className={styles.list} style={{ left: rect.left, top: rect.bottom + 6, width: rect.width }}>
            {options.map((option) => (
              <button
                key={option.id}
                type="button"
                role="option"
                aria-selected={option.id === selected.id}
                className={styles.option}
                onClick={() => {
                  setRect(null);
                  onChange(option.id);
                }}
              >
                <Glyph name={option.icon} accent={option.accent} size={22} />
                <span className={styles.label}>{option.label}</span>
                {option.id === selected.id && <Icon name="check" size={16} />}
              </button>
            ))}
          </div>,
          document.body,
        )}
    </div>
  );
}
