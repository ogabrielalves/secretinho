use tauri::State;
use zeroize::Zeroizing;

use crate::commands::AppState;
use crate::error::AppResult;
use crate::services::two_factor::{self, Enrollment};
use crate::services::auth;

#[tauri::command(async)]
pub fn start_two_factor(state: State<'_, AppState>) -> AppResult<Enrollment> {
    state.write(two_factor::start)
}

#[tauri::command(async)]
pub fn confirm_two_factor(state: State<'_, AppState>, code: String) -> AppResult<Vec<String>> {
    state.write(|data| two_factor::confirm(data, &code))
}

#[tauri::command(async)]
pub fn disable_two_factor(state: State<'_, AppState>, password: String) -> AppResult<()> {
    let password = Zeroizing::new(password);
    auth::verify_password(state.session().unlocked()?, &password)?;
    state.write(|data| {
        two_factor::disable(data);
        Ok(())
    })
}
