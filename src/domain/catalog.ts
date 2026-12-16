import type { Category, PasswordStatus } from "../types/vault";
import type { GlyphName } from "./icons";

export type CategoryFilter = Category | "all" | "favorite";

export const CATEGORIES: { id: Category; label: string; icon: GlyphName }[] = [
  { id: "login", label: "Logins", icon: "login" },
  { id: "server", label: "Servidores", icon: "server" },
  { id: "note", label: "Notas seguras", icon: "note" },
];

export const CATEGORY_FILTERS: { id: CategoryFilter; label: string; icon: GlyphName }[] = [
  { id: "all", label: "Todos os itens", icon: "all" },
  { id: "favorite", label: "Favoritos", icon: "favorite" },
  ...CATEGORIES,
];

export const STATUS: Record<PasswordStatus, { label: string; tone: string }> = {
  strong: { label: "Senha forte", tone: "success" },
  weak: { label: "Senha fraca", tone: "warning" },
  reused: { label: "Senha repetida", tone: "reused" },
  compromised: { label: "Comprometida", tone: "danger" },
  empty: { label: "Sem senha", tone: "neutral" },
};

export const WORKSPACE_SYMBOLS: { id: GlyphName; label: string }[] = [
  { id: "home", label: "Casa" },
  { id: "building", label: "Prédio" },
  { id: "tower", label: "Torre" },
  { id: "case", label: "Maleta" },
  { id: "rocket", label: "Foguete" },
];

export const WORKSPACE_COLORS = [
  { id: "#f2b632", label: "Latão" },
  { id: "#c9b8f2", label: "Lilás" },
  { id: "#8fd6b4", label: "Menta" },
  { id: "#f0a39c", label: "Coral" },
  { id: "#9cc7ee", label: "Céu" },
];
