use crate::error::{AppError, AppResult};
use crate::models::{VaultData, Workspace};

pub fn create(data: &mut VaultData, name: &str, icon: String, color: String) -> AppResult<()> {
    let name = validate_name(name)?;
    let id = data.next_id();
    data.workspaces.push(Workspace { id, name, icon, color });
    Ok(())
}

pub fn update(data: &mut VaultData, id: u64, name: &str, icon: String, color: String) -> AppResult<()> {
    let name = validate_name(name)?;
    let workspace = data
        .workspaces
        .iter_mut()
        .find(|item| item.id == id)
        .ok_or(AppError::NotFound)?;
    *workspace = Workspace { id, name, icon, color };
    Ok(())
}

pub fn delete(data: &mut VaultData, id: u64, move_to: Option<u64>) -> AppResult<()> {
    if !data.workspaces.iter().any(|item| item.id == id) {
        return Err(AppError::NotFound);
    }
    if data.workspaces.len() == 1 {
        return Err(AppError::Validation("O cofre precisa de pelo menos um workspace."));
    }
    if let Some(target) = move_to {
        if target == id || !data.workspaces.iter().any(|item| item.id == target) {
            return Err(AppError::NotFound);
        }
        for credential in data.credentials.iter_mut().filter(|item| item.workspace_id == id) {
            credential.workspace_id = target;
        }
    }
    data.workspaces.retain(|item| item.id != id);
    data.credentials.retain(|item| item.workspace_id != id);
    Ok(())
}

fn validate_name(name: &str) -> AppResult<String> {
    let name = name.trim();
    if name.is_empty() {
        return Err(AppError::Validation("Informe um nome para o workspace."));
    }
    Ok(name.to_owned())
}
