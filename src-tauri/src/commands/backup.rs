use std::path::PathBuf;

use tauri::{State, WebviewWindow};
use tauri_plugin_dialog::{DialogExt, FileDialogBuilder, FilePath};
use zeroize::Zeroizing;

use crate::commands::AppState;
use crate::error::{AppError, AppResult};
use crate::models::ImportMode;
use crate::services::backup;

#[tauri::command(async)]
pub fn export_backup(
    window: WebviewWindow,
    state: State<'_, AppState>,
    file_name: String,
) -> AppResult<Option<String>> {
    state.read(|_| Ok(()))?;
    let Some(chosen) = dialog(&window).set_file_name(file_name).blocking_save_file() else {
        return Ok(None);
    };
    let mut path = to_path(chosen)?.into_os_string();
    if !path.to_string_lossy().to_lowercase().ends_with(".sct") {
        path.push(".sct");
    }
    let path = PathBuf::from(path);
    backup::export(state.session().unlocked()?, &path)?;
    Ok(Some(path.display().to_string()))
}

#[tauri::command(async)]
pub fn choose_backup(window: WebviewWindow, state: State<'_, AppState>) -> AppResult<Option<String>> {
    state.read(|_| Ok(()))?;
    let Some(chosen) = dialog(&window).blocking_pick_file() else {
        return Ok(None);
    };
    Ok(Some(to_path(chosen)?.display().to_string()))
}

#[tauri::command(async)]
pub fn import_backup(
    state: State<'_, AppState>,
    path: PathBuf,
    password: String,
    mode: ImportMode,
) -> AppResult<usize> {
    let password = Zeroizing::new(password);
    state.write(|data| {
        let incoming = backup::read(&path, &password)?;
        Ok(backup::import(data, incoming, mode))
    })
}

fn dialog(window: &WebviewWindow) -> FileDialogBuilder<tauri::Wry> {
    window
        .dialog()
        .file()
        .set_parent(window)
        .add_filter("Backup do Secretinho", &[backup::EXTENSION])
}

fn to_path(chosen: FilePath) -> AppResult<PathBuf> {
    chosen
        .into_path()
        .map_err(|_| AppError::Validation("Não foi possível usar esse arquivo."))
}
