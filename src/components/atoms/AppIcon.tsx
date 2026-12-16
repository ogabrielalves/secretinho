import fullIcon from "../../assets/app-icon.svg";
import smallIcon from "../../assets/app-icon-small.svg";

const SMALL_SIZE = 32;

export function AppIcon({ size }: { size: number }) {
  return <img src={size <= SMALL_SIZE ? smallIcon : fullIcon} width={size} height={size} alt="" />;
}
