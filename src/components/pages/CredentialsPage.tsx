import { useCallback, useState } from "react";
import type { CategoryFilter } from "../../domain/catalog";
import { paginate } from "../../domain/pagination";
import type { CredentialSummary, Workspace } from "../../types/vault";
import { Button } from "../atoms/Button";
import { Icon } from "../atoms/Icon";
import { IconButton } from "../atoms/IconButton";
import { ContextMenu, type MenuPosition } from "../molecules/ContextMenu";
import { CredentialCard } from "../molecules/CredentialCard";
import { Pagination } from "../molecules/Pagination";
import { SearchBox } from "../molecules/SearchBox";
import { VaultSummary } from "../organisms/VaultSummary";
import styles from "./CredentialsPage.module.css";

export interface Listing {
  query: string;
  page: number;
}

interface Props {
  workspace: Workspace;
  category: CategoryFilter;
  credentials: CredentialSummary[];
  listing: Listing;
  onListing: (listing: Listing) => void;
  onOpen: (id: number) => void;
  onEdit: (id: number) => void;
  onMove: (id: number) => void;
  onDelete: (id: number) => void;
  onCreate: () => void;
  onEditWorkspace: () => void;
  onDeleteWorkspace: () => void;
}

export function CredentialsPage({ workspace, category, credentials, listing, onListing, onOpen, onEdit, onMove, onDelete, onCreate, onEditWorkspace, onDeleteWorkspace }: Props) {
  const { query } = listing;
  const [menu, setMenu] = useState<(MenuPosition & { id: number }) | null>(null);
  const closeMenu = useCallback(() => setMenu(null), []);
  const inWorkspace = credentials.filter((item) => item.workspaceId === workspace.id);
  const term = query.trim().toLowerCase();
  const matches = inWorkspace.filter((item) => {
    if (!`${item.name} ${item.login}`.toLowerCase().includes(term)) return false;
    if (category === "all") return true;
    return category === "favorite" ? item.isFavorite : item.category === category;
  });
  const { visible, page, pageCount, first, last } = paginate(matches, listing.page);

  return (
    <div className={styles.page}>
      <div className={styles.toolbar}>
        <SearchBox value={query} onChange={(next) => onListing({ query: next, page: 1 })} />
        <Button variant="primary" onClick={onCreate}>
          <Icon name="plus" size={16} />
          Nova credencial
        </Button>
      </div>
      <div className={styles.content}>
        <div className={styles.title}>
          <h1>{workspace.name}</h1>
          <span className={styles.total}>{matches.length === 1 ? "1 item" : `${matches.length} itens`}</span>
          <div className={styles.titleActions}>
            <IconButton isOutlined icon="pencil" label="Editar workspace" onClick={onEditWorkspace} />
            <IconButton isOutlined icon="trash" label="Excluir workspace" onClick={onDeleteWorkspace} />
          </div>
        </div>
        <VaultSummary credentials={inWorkspace} />
        {matches.length === 0 && (
          <div className={styles.empty}>{inWorkspace.length === 0 ? "Gaveta vazia. Use “Nova credencial” para guardar a primeira." : "Nada encontrado com este filtro."}</div>
        )}
        <div key={page} className={styles.grid}>
          {visible.map((credential) => (
            <CredentialCard key={credential.id} credential={credential} onOpen={onOpen} onContextMenu={(event, id) => {
              event.preventDefault();
              setMenu({ id, x: event.clientX, y: event.clientY });
            }} />
          ))}
        </div>
      </div>
      {matches.length > 0 && (
        <div className={styles.footer}>
          <Pagination page={page} pageCount={pageCount} summary={`${first}–${last} de ${matches.length}`} onPage={(next) => onListing({ query, page: next })} />
        </div>
      )}
      {menu && (
        <ContextMenu
          position={menu}
          onClose={closeMenu}
          options={[
            { label: "Abrir", icon: "eye", onPick: () => onOpen(menu.id) },
            { label: "Editar", icon: "pencil", onPick: () => onEdit(menu.id) },
            { label: "Mover", icon: "next", onPick: () => onMove(menu.id) },
            { label: "Excluir", icon: "trash", isDanger: true, onPick: () => onDelete(menu.id) },
          ]}
        />
      )}
    </div>
  );
}
