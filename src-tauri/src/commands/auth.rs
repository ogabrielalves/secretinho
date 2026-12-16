use tauri::State;
use zeroize::Zeroizing;

use crate::commands::AppState;
use crate::error::{AppError, AppResult};
use crate::services::{auth, two_factor, vault_file};
use crate::session::{OpenVault, Session};
use crate::storage::VaultStorage;

const MAXIMUM_CODE_FAILURES: u8 = 5;

#[tauri::command]
pub fn is_first_access(state: State<'_, AppState>) -> bool {
    !state.storage.exists()
}

#[tauri::command(async)]
pub fn login(state: State<'_, AppState>, username: String, password: String) -> AppResult<bool> {
    let password = Zeroizing::new(password);
    let mut session = state.session();
    *session = Session::Locked;
    let vault = auth::open_with_credentials(&state.storage, &username, &password)?;
    let needs_code = two_factor::is_required(&vault.data, &state.storage);
    *session = if needs_code {
        Session::AwaitingCode { vault, failures: 0 }
    } else {
        Session::Unlocked(vault)
    };
    Ok(needs_code)
}

#[tauri::command(async)]
pub fn verify_code(state: State<'_, AppState>, code: String, trust: bool) -> AppResult<()> {
    complete_second_step(&state, trust, |vault, _| two_factor::verify(&vault.data, &code))
}

#[tauri::command(async)]
pub fn verify_recovery_code(
    state: State<'_, AppState>,
    code: String,
    trust: bool,
) -> AppResult<()> {
    complete_second_step(&state, trust, |vault, storage| {
        two_factor::consume_recovery_code(&mut vault.data, &code)?;
        vault_file::save(storage, vault)
    })
}

#[tauri::command]
pub fn lock(state: State<'_, AppState>) {
    *state.session() = Session::Locked;
}

#[tauri::command(async)]
pub fn change_password(
    state: State<'_, AppState>,
    current: String,
    next: String,
) -> AppResult<()> {
    let current = Zeroizing::new(current);
    let next = Zeroizing::new(next);
    let mut session = state.session();
    auth::change_password(&state.storage, session.unlocked()?, &current, &next)
}

#[tauri::command(async)]
pub fn change_username(
    state: State<'_, AppState>,
    username: String,
    password: String,
) -> AppResult<()> {
    let password = Zeroizing::new(password);
    auth::verify_password(state.session().unlocked()?, &password)?;
    state.write(|data| auth::change_username(data, &username))
}

fn complete_second_step(
    state: &AppState,
    trust: bool,
    check: impl FnOnce(&mut OpenVault, &VaultStorage) -> AppResult<()>,
) -> AppResult<()> {
    let mut session = state.session();
    let Session::AwaitingCode { mut vault, failures } = std::mem::take(&mut *session) else {
        return Err(AppError::Locked);
    };
    if let Err(error) = check(&mut vault, &state.storage) {
        let failures = failures + 1;
        if failures >= MAXIMUM_CODE_FAILURES {
            return Err(AppError::Locked);
        }
        *session = Session::AwaitingCode { vault, failures };
        return Err(error);
    }
    if trust {
        two_factor::trust_computer(&mut vault.data, &state.storage)?;
        vault_file::save(&state.storage, &vault)?;
    }
    *session = Session::Unlocked(vault);
    Ok(())
}
