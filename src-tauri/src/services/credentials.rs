use crate::error::{AppError, AppResult};
use crate::models::{Credential, CredentialDraft, VaultData};

pub fn find(data: &VaultData, id: u64) -> AppResult<&Credential> {
    data.credentials
        .iter()
        .find(|item| item.id == id)
        .ok_or(AppError::NotFound)
}

pub fn save(data: &mut VaultData, draft: CredentialDraft) -> AppResult<()> {
    let name = draft.name.trim().to_owned();
    if name.is_empty() {
        return Err(AppError::Validation("Informe um nome para a credencial."));
    }
    if !data.workspaces.iter().any(|item| item.id == draft.workspace_id) {
        return Err(AppError::NotFound);
    }
    let is_new = draft.id.is_none();
    let id = match draft.id {
        Some(id) => id,
        None => data.next_id(),
    };
    let mut credential = Credential {
        id,
        workspace_id: draft.workspace_id,
        category: draft.category,
        name,
        url: draft.url.trim().to_owned(),
        login: draft.login.trim().to_owned(),
        password: draft.password,
        note: draft.note,
        is_favorite: false,
    };
    if is_new {
        data.credentials.push(credential);
        return Ok(());
    }
    let existing = find_mut(data, id)?;
    credential.is_favorite = existing.is_favorite;
    *existing = credential;
    Ok(())
}

pub fn delete(data: &mut VaultData, id: u64) -> AppResult<()> {
    find(data, id)?;
    data.credentials.retain(|item| item.id != id);
    Ok(())
}

pub fn toggle_favorite(data: &mut VaultData, id: u64) -> AppResult<()> {
    let credential = find_mut(data, id)?;
    credential.is_favorite = !credential.is_favorite;
    Ok(())
}

fn find_mut(data: &mut VaultData, id: u64) -> AppResult<&mut Credential> {
    data.credentials
        .iter_mut()
        .find(|item| item.id == id)
        .ok_or(AppError::NotFound)
}
