use tauri::State;

use crate::clipboard::SecretClipboard;
use crate::commands::AppState;
use crate::error::AppResult;
use crate::services::credentials;

#[tauri::command(async)]
pub fn copy_text(clipboard: State<'_, SecretClipboard>, text: String) -> AppResult<()> {
    clipboard.copy(&text)
}

#[tauri::command(async)]
pub fn copy_password(
    state: State<'_, AppState>,
    clipboard: State<'_, SecretClipboard>,
    id: u64,
) -> AppResult<()> {
    let password = state.read(|data| Ok(credentials::find(data, id)?.password.clone()))?;
    clipboard.copy(&password)
}
