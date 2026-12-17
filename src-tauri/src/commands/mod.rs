pub mod auth;
pub mod backup;
pub mod system;
pub mod two_factor;
pub mod vault;

use std::sync::{Mutex, MutexGuard};

use crate::error::AppResult;
use crate::models::VaultData;
use crate::services::overview::{self, Overview};
use crate::services::vault_file;
use crate::session::{OpenVault, Session};
use crate::storage::VaultStorage;

pub struct AppState {
    session: Mutex<Session>,
    pub storage: VaultStorage,
}

impl AppState {
    pub fn new(storage: VaultStorage) -> Self {
        Self { session: Mutex::default(), storage }
    }

    pub fn session(&self) -> MutexGuard<'_, Session> {
        self.session.lock().expect("session lock poisoned")
    }

    pub fn read<T>(&self, action: impl FnOnce(&VaultData) -> AppResult<T>) -> AppResult<T> {
        let mut session = self.session();
        action(&session.unlocked()?.data)
    }

    pub fn write<T>(&self, action: impl FnOnce(&mut VaultData) -> AppResult<T>) -> AppResult<T> {
        let mut session = self.session();
        let vault = session.unlocked()?;
        let mut data = vault.data.clone();
        let result = action(&mut data)?;
        let updated = OpenVault { data, key: vault.key.clone(), salt: vault.salt.clone() };
        vault_file::save(&self.storage, &updated)?;
        *vault = updated;
        Ok(result)
    }

    pub fn overview(&self) -> AppResult<Overview> {
        self.read(|data| Ok(overview::build(data)))
    }
}
