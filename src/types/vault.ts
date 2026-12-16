export type Category = "login" | "server" | "note";

export type PasswordStatus = "strong" | "weak" | "reused" | "compromised" | "empty";

export interface Workspace {
  id: number;
  name: string;
  icon: string;
  color: string;
}

export interface CredentialSummary {
  id: number;
  workspaceId: number;
  category: Category;
  name: string;
  login: string;
  isFavorite: boolean;
  status: PasswordStatus;
}

export interface CredentialDraft {
  id: number | null;
  workspaceId: number;
  category: Category;
  name: string;
  url: string;
  login: string;
  password: string;
  note: string;
}

export interface Credential extends CredentialDraft {
  id: number;
  isFavorite: boolean;
}

export interface Overview {
  username: string;
  isTwoFactorEnabled: boolean;
  workspaces: Workspace[];
  credentials: CredentialSummary[];
}

export interface Enrollment {
  secret: string;
  qr: string;
}
