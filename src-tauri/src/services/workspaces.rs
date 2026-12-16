use crate::error::{AppError, AppResult};
use crate::models::{VaultData, Workspace};

pub fn create(data: &mut VaultData, name: &str, icon: String, color: String) -> AppResult<()> {
    let name = name.trim();
    if name.is_empty() {
        return Err(AppError::Validation("Informe um nome para o workspace."));
    }
    let id = data.next_id();
    data.workspaces.push(Workspace { id, name: name.to_owned(), icon, color });
    Ok(())
}
