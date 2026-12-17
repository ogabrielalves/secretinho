mod clipboard;
mod commands;
mod crypto;
mod error;
mod models;
mod services;
mod session;
mod storage;

use tauri::{Manager, RunEvent};

use crate::commands::AppState;
use crate::storage::VaultStorage;

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .setup(|app| {
            let directory = app.path().app_data_dir()?;
            app.manage(AppState::new(VaultStorage::new(directory)));
            app.manage(clipboard::SecretClipboard::default());
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::auth::is_first_access,
            commands::auth::login,
            commands::auth::verify_code,
            commands::auth::verify_recovery_code,
            commands::auth::lock,
            commands::auth::change_password,
            commands::auth::change_username,
            commands::backup::export_backup,
            commands::backup::choose_backup,
            commands::backup::import_backup,
            commands::vault::get_overview,
            commands::vault::get_credential,
            commands::vault::save_credential,
            commands::vault::delete_credential,
            commands::vault::toggle_favorite,
            commands::vault::create_workspace,
            commands::vault::update_workspace,
            commands::vault::delete_workspace,
            commands::two_factor::start_two_factor,
            commands::two_factor::confirm_two_factor,
            commands::two_factor::disable_two_factor,
            commands::system::copy_text,
            commands::system::copy_password,
        ])
        .build(tauri::generate_context!())
        .expect("failed to start Secretinho")
        .run(|app, event| {
            if let RunEvent::Exit = event {
                app.state::<clipboard::SecretClipboard>().clear_pending();
            }
        });
}
