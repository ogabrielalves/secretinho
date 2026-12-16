use zeroize::Zeroizing;

use crate::crypto::{self, SALT_LENGTH};
use crate::error::{AppError, AppResult};
use crate::models::VaultData;
use crate::session::OpenVault;
use crate::storage::VaultStorage;

pub fn create(storage: &VaultStorage, data: VaultData, password: &str) -> AppResult<OpenVault> {
    let salt = crypto::random_bytes::<SALT_LENGTH>().to_vec();
    let key = crypto::derive_key(password, &salt)?;
    let vault = OpenVault { data, key, salt };
    save(storage, &vault)?;
    Ok(vault)
}

pub fn open(storage: &VaultStorage, password: &str) -> AppResult<OpenVault> {
    let stored = storage.read()?;
    let key = crypto::derive_key(password, &stored.salt)?;
    let plaintext =
        crypto::decrypt(&key, &stored.sealed).map_err(|_| AppError::InvalidCredentials)?;
    let data = serde_json::from_slice(&plaintext)?;
    Ok(OpenVault { data, key, salt: stored.salt })
}

pub fn save(storage: &VaultStorage, vault: &OpenVault) -> AppResult<()> {
    let plaintext = Zeroizing::new(serde_json::to_vec(&vault.data)?);
    let sealed = crypto::encrypt(&vault.key, &plaintext)?;
    storage.write(&vault.salt, &sealed)
}
