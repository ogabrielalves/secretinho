import { useCallback, useState } from "react";
import { CATEGORY_FILTERS, type CategoryFilter } from "../../domain/catalog";
import type { Overview } from "../../types/vault";
import { IconButton } from "../atoms/IconButton";
import { SectionLabel } from "../atoms/SectionLabel";
import { ContextMenu, type MenuPosition } from "../molecules/ContextMenu";
import { NavItem } from "../molecules/NavItem";
import { UserFooter } from "./UserFooter";
import styles from "./Sidebar.module.css";

export type View = "vault" | "generator" | "backup" | "settings";

interface Props {
  overview: Overview;
  view: View;
  workspaceId: number;
  category: CategoryFilter;
  onWorkspace: (id: number) => void;
  onCategory: (category: CategoryFilter) => void;
  onView: (view: View) => void;
  onNewWorkspace: () => void;
  onEditWorkspace: (id: number) => void;
  onDeleteWorkspace: (id: number) => void;
  onLock: () => void;
}

export function Sidebar(props: Props) {
  const { overview, view, workspaceId, category } = props;
  const [menu, setMenu] = useState<(MenuPosition & { id: number }) | null>(null);
  const closeMenu = useCallback(() => setMenu(null), []);
  const isVault = view === "vault";
  const countIn = (id: number) => overview.credentials.filter((item) => item.workspaceId === id).length;

  return (
    <nav aria-label="Menu do cofre" className={styles.sidebar}>
      <div className={styles.scroll}>
        <div className={styles.heading}>
          <SectionLabel>Workspaces</SectionLabel>
          <IconButton icon="plus" label="Novo workspace" onClick={props.onNewWorkspace} />
        </div>
        {overview.workspaces.map((workspace) => (
          <NavItem key={workspace.id} icon={workspace.icon} accent={workspace.color} label={workspace.name} count={countIn(workspace.id)} isSelected={isVault && workspace.id === workspaceId} onClick={() => props.onWorkspace(workspace.id)} onContextMenu={(event) => setMenu({ id: workspace.id, x: event.clientX, y: event.clientY })} />
        ))}
        <div className={styles.group}>
          <SectionLabel>Categorias</SectionLabel>
        </div>
        {CATEGORY_FILTERS.map((filter) => (
          <NavItem key={filter.id} icon={filter.icon} label={filter.label} isSelected={isVault && filter.id === category} onClick={() => props.onCategory(filter.id)} />
        ))}
        <div className={styles.group}>
          <SectionLabel>Ferramentas</SectionLabel>
        </div>
        <NavItem icon="dice" label="Gerador" isSelected={view === "generator"} onClick={() => props.onView("generator")} />
        <NavItem icon="backup" label="Backup" isSelected={view === "backup"} onClick={() => props.onView("backup")} />
        <NavItem icon="gear" label="Configurações" isSelected={view === "settings"} onClick={() => props.onView("settings")} />
      </div>
      <UserFooter username={overview.username} isTwoFactorEnabled={overview.isTwoFactorEnabled} onLock={props.onLock} />
      {menu && (
        <ContextMenu
          position={menu}
          onClose={closeMenu}
          options={[
            { label: "Editar", icon: "pencil", onPick: () => props.onEditWorkspace(menu.id) },
            { label: "Excluir", icon: "trash", isDanger: true, onPick: () => props.onDeleteWorkspace(menu.id) },
          ]}
        />
      )}
    </nav>
  );
}
