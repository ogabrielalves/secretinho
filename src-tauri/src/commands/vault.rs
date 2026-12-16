use tauri::State;

use crate::commands::AppState;
use crate::error::AppResult;
use crate::models::{Credential, CredentialDraft};
use crate::services::overview::Overview;
use crate::services::{credentials, workspaces};

#[tauri::command(async)]
pub fn get_overview(state: State<'_, AppState>) -> AppResult<Overview> {
    state.overview()
}

#[tauri::command(async)]
pub fn get_credential(state: State<'_, AppState>, id: u64) -> AppResult<Credential> {
    state.read(|data| credentials::find(data, id).cloned())
}

#[tauri::command(async)]
pub fn save_credential(state: State<'_, AppState>, draft: CredentialDraft) -> AppResult<()> {
    state.write(|data| credentials::save(data, draft))
}

#[tauri::command(async)]
pub fn delete_credential(state: State<'_, AppState>, id: u64) -> AppResult<()> {
    state.write(|data| credentials::delete(data, id))
}

#[tauri::command(async)]
pub fn toggle_favorite(state: State<'_, AppState>, id: u64) -> AppResult<()> {
    state.write(|data| credentials::toggle_favorite(data, id))
}

#[tauri::command(async)]
pub fn create_workspace(
    state: State<'_, AppState>,
    name: String,
    icon: String,
    color: String,
) -> AppResult<()> {
    state.write(|data| workspaces::create(data, &name, icon, color))
}

#[tauri::command(async)]
pub fn update_workspace(
    state: State<'_, AppState>,
    id: u64,
    name: String,
    icon: String,
    color: String,
) -> AppResult<()> {
    state.write(|data| workspaces::update(data, id, &name, icon, color))
}

#[tauri::command(async)]
pub fn delete_workspace(
    state: State<'_, AppState>,
    id: u64,
    move_to: Option<u64>,
) -> AppResult<()> {
    state.write(|data| workspaces::delete(data, id, move_to))
}
