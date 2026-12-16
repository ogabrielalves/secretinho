import { GLYPHS, type GlyphName } from "../../domain/icons";

interface Props {
  name: string;
  size?: number;
  accent?: string;
}

export function Glyph({ name, size = 20, accent = "var(--color-border)" }: Props) {
  const [fill, line] = GLYPHS[name as GlyphName] ?? GLYPHS.login;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ flex: "0 0 auto" }}>
      <path d={fill} fill={accent} />
      <path d={line} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
    </svg>
  );
}
