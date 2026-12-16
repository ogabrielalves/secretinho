import styles from "./ChipGroup.module.css";

interface Props<Id> {
  options: { id: Id; label: string }[];
  isSelected: (id: Id) => boolean;
  onPick: (id: Id) => void;
}

export function ChipGroup<Id extends string | number>({ options, isSelected, onPick }: Props<Id>) {
  return (
    <div className={styles.group}>
      {options.map((option) => (
        <button key={option.id} type="button" aria-pressed={isSelected(option.id)} className={styles.chip} onClick={() => onPick(option.id)}>
          {option.label}
        </button>
      ))}
    </div>
  );
}
