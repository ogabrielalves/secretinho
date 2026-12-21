import { useState } from "react";
import { vaultApi } from "../../api/vault";
import type { CategoryFilter } from "../../domain/catalog";
import { pageCountOf } from "../../domain/pagination";
import { useOverview } from "../../hooks/useOverview";
import type { Credential, CredentialDraft, Workspace } from "../../types/vault";
import { CredentialDrawer } from "../organisms/CredentialDrawer";
import { CredentialFormModal } from "../organisms/CredentialFormModal";
import { DeleteWorkspaceModal } from "../organisms/DeleteWorkspaceModal";
import { MoveCredentialModal } from "../organisms/MoveCredentialModal";
import { Sidebar, type View } from "../organisms/Sidebar";
import { TwoFactorModal } from "../organisms/TwoFactorModal";
import { WorkspaceModal } from "../organisms/WorkspaceModal";
import { VaultLayout } from "../templates/VaultLayout";
import { BackupPage } from "./BackupPage";
import { CredentialsPage, type Listing } from "./CredentialsPage";
import { GeneratorPage } from "./GeneratorPage";
import { SettingsPage } from "./SettingsPage";

const FIRST_LISTING: Listing = { query: "", page: 1 };

type Dialog =
  | { kind: "detail"; credential: Credential; isDeleting?: boolean }
  | { kind: "move"; credential: Credential }
  | { kind: "form"; draft: CredentialDraft }
  | { kind: "workspace"; workspace?: Workspace }
  | { kind: "deleteWorkspace"; workspace: Workspace }
  | { kind: "twoFactor" }
  | null;

export function VaultPage({ onLock }: { onLock: () => void }) {
  const { overview, refresh } = useOverview();
  const [view, setView] = useState<View>("vault");
  const [selectedWorkspace, setSelectedWorkspace] = useState<number | null>(null);
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [dialog, setDialog] = useState<Dialog>(null);
  const [listing, setListing] = useState(FIRST_LISTING);

  if (!overview) return null;

  const workspace = overview.workspaces.find((item) => item.id === selectedWorkspace) ?? overview.workspaces[0];
  const close = () => setDialog(null);
  const closeAndRefresh = async () => {
    await refresh();
    close();
  };
  const openDetail = async (id: number) => setDialog({ kind: "detail", credential: await vaultApi.getCredential(id) });
  const editCredential = async (id: number) => setDialog({ kind: "form", draft: await vaultApi.getCredential(id) });
  const moveCredential = async (id: number) => setDialog({ kind: "move", credential: await vaultApi.getCredential(id) });
  const askDeleteCredential = async (id: number) => setDialog({ kind: "detail", credential: await vaultApi.getCredential(id), isDeleting: true });
  const newDraft = (changes: Partial<CredentialDraft> = {}): CredentialDraft => ({
    id: null,
    workspaceId: workspace.id,
    category: "login",
    name: "",
    url: "",
    login: "",
    password: "",
    note: "",
    ...changes,
  });
  const showWorkspace = (id: number) => {
    setSelectedWorkspace(id);
    setView("vault");
    setListing(FIRST_LISTING);
  };

  const editWorkspace = (id: number) => setDialog({ kind: "workspace", workspace: overview.workspaces.find((item) => item.id === id) });
  const confirmDeletion = (id: number) => {
    const target = overview.workspaces.find((item) => item.id === id);
    if (target) setDialog({ kind: "deleteWorkspace", workspace: target });
  };

  const detail = dialog?.kind === "detail" ? dialog.credential : null;
  const isDeleting = dialog?.kind === "detail" && dialog.isDeleting === true;
  const detailSummary = overview.credentials.find((item) => item.id === detail?.id);

  return (
    <VaultLayout
      sidebar={
        <Sidebar
          overview={overview}
          view={view}
          workspaceId={workspace.id}
          category={category}
          onWorkspace={(id) => {
            showWorkspace(id);
            setCategory("all");
          }}
          onCategory={(next) => {
            setCategory(next);
            setView("vault");
            setListing(FIRST_LISTING);
          }}
          onView={setView}
          onNewWorkspace={() => setDialog({ kind: "workspace" })}
          onEditWorkspace={editWorkspace}
          onDeleteWorkspace={confirmDeletion}
          onLock={onLock}
        />
      }
    >
      {view === "vault" && (
        <CredentialsPage key={workspace.id} listing={listing} onListing={setListing} workspace={workspace} category={category} credentials={overview.credentials} onOpen={openDetail} onEdit={editCredential} onMove={moveCredential} onDelete={askDeleteCredential} onEditWorkspace={() => editWorkspace(workspace.id)} onDeleteWorkspace={() => confirmDeletion(workspace.id)} onCreate={() => setDialog({ kind: "form", draft: newDraft() })} />
      )}
      {view === "generator" && <GeneratorPage onUse={(changes) => setDialog({ kind: "form", draft: newDraft(changes) })} />}
      {view === "backup" && <BackupPage overview={overview} onImported={refresh} />}
      {view === "settings" && <SettingsPage overview={overview} onChanged={refresh} onEnableTwoFactor={() => setDialog({ kind: "twoFactor" })} />}

      {detail && detailSummary && (
        <CredentialDrawer
          key={`${detail.id}-${isDeleting}`}
          startsDeleting={isDeleting}
          credential={detail}
          summary={detailSummary}
          workspaceName={overview.workspaces.find((item) => item.id === detail.workspaceId)?.name ?? ""}
          onClose={close}
          onEdit={() => setDialog({ kind: "form", draft: detail })}
          onDelete={async () => {
            await vaultApi.deleteCredential(detail.id);
            await closeAndRefresh();
          }}
          onToggleFavorite={async () => {
            await vaultApi.toggleFavorite(detail.id);
            await refresh();
            await openDetail(detail.id);
          }}
        />
      )}
      {dialog?.kind === "form" && (
        <CredentialFormModal
          initial={dialog.draft}
          workspaces={overview.workspaces}
          onClose={close}
          onSaved={async (workspaceId) => {
            const isNew = dialog.draft.id === null;
            const total = overview.credentials.filter((item) => item.workspaceId === workspaceId).length + 1;
            const isElsewhere = workspaceId !== workspace.id;
            await closeAndRefresh();
            if (isNew) {
              setCategory("all");
              setSelectedWorkspace(workspaceId);
              setView("vault");
              setListing({ query: "", page: pageCountOf(total) });
            } else if (isElsewhere) {
              showWorkspace(workspaceId);
            } else {
              setView("vault");
            }
          }}
        />
      )}
      {dialog?.kind === "move" && (
        <MoveCredentialModal credential={dialog.credential} workspaces={overview.workspaces} onClose={close} onMoved={closeAndRefresh} />
      )}
      {dialog?.kind === "workspace" && (
        <WorkspaceModal workspace={dialog.workspace} onClose={close} onSaved={closeAndRefresh} />
      )}
      {dialog?.kind === "deleteWorkspace" && (
        <DeleteWorkspaceModal
          workspace={dialog.workspace}
          workspaces={overview.workspaces}
          credentialCount={overview.credentials.filter((item) => item.workspaceId === dialog.workspace.id).length}
          onClose={close}
          onDeleted={async (nextWorkspaceId) => {
            const wasOpen = dialog.workspace.id === workspace.id;
            await closeAndRefresh();
            if (wasOpen) {
              setSelectedWorkspace(nextWorkspaceId);
              setListing(FIRST_LISTING);
            }
          }}
        />
      )}
      {dialog?.kind === "twoFactor" && <TwoFactorModal onClose={closeAndRefresh} />}
    </VaultLayout>
  );
}
