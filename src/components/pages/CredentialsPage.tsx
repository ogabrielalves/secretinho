import { useState } from "react";
import type { CategoryFilter } from "../../domain/catalog";
import type { CredentialSummary, Workspace } from "../../types/vault";
import { Button } from "../atoms/Button";
import { Icon } from "../atoms/Icon";
import { IconButton } from "../atoms/IconButton";
import { CredentialCard } from "../molecules/CredentialCard";
import { SearchBox } from "../molecules/SearchBox";
import { VaultSummary } from "../organisms/VaultSummary";
import styles from "./CredentialsPage.module.css";

interface Props {
  workspace: Workspace;
  category: CategoryFilter;
  credentials: CredentialSummary[];
  onOpen: (id: number) => void;
  onCreate: () => void;
  onEditWorkspace: () => void;
  onDeleteWorkspace: () => void;
}

export function CredentialsPage({ workspace, category, credentials, onOpen, onCreate, onEditWorkspace, onDeleteWorkspace }: Props) {
  const [query, setQuery] = useState("");
  const inWorkspace = credentials.filter((item) => item.workspaceId === workspace.id);
  const term = query.trim().toLowerCase();
  const visible = inWorkspace.filter((item) => {
    if (!`${item.name} ${item.login}`.toLowerCase().includes(term)) return false;
    if (category === "all") return true;
    return category === "favorite" ? item.isFavorite : item.category === category;
  });

  return (
    <>
      <div className={styles.toolbar}>
        <SearchBox value={query} onChange={setQuery} />
        <Button variant="primary" onClick={onCreate}>
          <Icon name="plus" size={16} />
          Nova credencial
        </Button>
      </div>
      <div className={styles.content}>
        <div className={styles.title}>
          <h1>{workspace.name}</h1>
          <span className={styles.total}>{visible.length === 1 ? "1 item" : `${visible.length} itens`}</span>
          <div className={styles.titleActions}>
            <IconButton isOutlined icon="pencil" label="Editar workspace" onClick={onEditWorkspace} />
            <IconButton isOutlined icon="trash" label="Excluir workspace" onClick={onDeleteWorkspace} />
          </div>
        </div>
        <VaultSummary credentials={inWorkspace} />
        {visible.length === 0 && (
          <div className={styles.empty}>{inWorkspace.length === 0 ? "Gaveta vazia. Use “Nova credencial” para guardar a primeira." : "Nada encontrado com este filtro."}</div>
        )}
        <div className={styles.grid}>
          {visible.map((credential) => (
            <CredentialCard key={credential.id} credential={credential} onOpen={onOpen} />
          ))}
        </div>
      </div>
    </>
  );
}
