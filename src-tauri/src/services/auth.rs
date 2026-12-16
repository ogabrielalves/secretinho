use crate::crypto;
use crate::error::{AppError, AppResult};
use crate::models::VaultData;
use crate::services::vault_file;
use crate::session::OpenVault;
use crate::storage::VaultStorage;

const DEFAULT_USERNAME: &str = "admin";
const DEFAULT_PASSWORD: &str = "12345678";
const MINIMUM_PASSWORD_LENGTH: usize = 12;

pub fn open_with_credentials(
    storage: &VaultStorage,
    username: &str,
    password: &str,
) -> AppResult<OpenVault> {
    ensure_default_vault(storage)?;
    let vault = vault_file::open(storage, password)?;
    if !vault.data.username.eq_ignore_ascii_case(username.trim()) {
        return Err(AppError::InvalidCredentials);
    }
    Ok(vault)
}

pub fn verify_password(vault: &OpenVault, password: &str) -> AppResult<()> {
    let key = crypto::derive_key(password, &vault.salt)?;
    if key != vault.key {
        return Err(AppError::Validation("Senha mestra incorreta."));
    }
    Ok(())
}

pub fn change_password(
    storage: &VaultStorage,
    vault: &mut OpenVault,
    current: &str,
    next: &str,
) -> AppResult<()> {
    verify_password(vault, current)?;
    if next.chars().count() < MINIMUM_PASSWORD_LENGTH {
        return Err(AppError::Validation("A nova senha precisa de pelo menos 12 caracteres."));
    }
    if next == current {
        return Err(AppError::Validation("A nova senha precisa ser diferente da atual."));
    }
    *vault = vault_file::create(storage, vault.data.clone(), next)?;
    vault_file::save(storage, vault)
}

pub fn change_username(data: &mut VaultData, username: &str) -> AppResult<()> {
    let username = username.trim();
    if username.is_empty() {
        return Err(AppError::Validation("Informe um nome de usuário."));
    }
    data.username = username.to_owned();
    Ok(())
}

fn ensure_default_vault(storage: &VaultStorage) -> AppResult<()> {
    if storage.exists() {
        return Ok(());
    }
    vault_file::create(storage, VaultData::new(DEFAULT_USERNAME), DEFAULT_PASSWORD)?;
    Ok(())
}
