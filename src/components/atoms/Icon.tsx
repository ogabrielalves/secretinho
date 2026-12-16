import { ICONS, type IconName } from "../../domain/icons";

interface Props {
  name: IconName;
  size?: number;
}

export function Icon({ name, size = 18 }: Props) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" aria-hidden="true" style={{ flex: "0 0 auto" }}>
      <path d={ICONS[name]} />
    </svg>
  );
}
