use std::collections::HashMap;
use std::fs;
use std::path::{Path, PathBuf};

use zeroize::Zeroizing;

use crate::crypto;
use crate::error::{AppError, AppResult};
use crate::models::{ImportMode, VaultData};
use crate::session::OpenVault;
use crate::storage;

pub const EXTENSION: &str = "sct";

const INVALID_FILE: AppError = AppError::Validation("Este arquivo não é um backup do Secretinho.");

pub fn export(vault: &OpenVault, path: &Path) -> AppResult<()> {
    let plaintext = Zeroizing::new(serde_json::to_vec(&vault.data)?);
    let sealed = crypto::encrypt(&vault.key, &plaintext)?;
    let content = storage::encode_vault(&vault.salt, &sealed)?;
    let mut temporary = path.as_os_str().to_owned();
    temporary.push(".tmp");
    let temporary = PathBuf::from(temporary);
    fs::write(&temporary, content)?;
    fs::rename(temporary, path)?;
    Ok(())
}

pub fn read(path: &Path, password: &str) -> AppResult<VaultData> {
    let stored = storage::decode_vault(&fs::read(path)?).map_err(|_| INVALID_FILE)?;
    let key = crypto::derive_key(password, &stored.salt)?;
    let plaintext = crypto::decrypt(&key, &stored.sealed)
        .map_err(|_| AppError::Validation("Senha mestra do backup incorreta."))?;
    let data: VaultData = serde_json::from_slice(&plaintext).map_err(|_| INVALID_FILE)?;
    if data.workspaces.is_empty() {
        return Err(INVALID_FILE);
    }
    Ok(data)
}

pub fn import(data: &mut VaultData, incoming: VaultData, mode: ImportMode) -> usize {
    match mode {
        ImportMode::Merge => merge(data, incoming),
        ImportMode::Replace => replace(data, incoming),
    }
}

fn replace(data: &mut VaultData, mut incoming: VaultData) -> usize {
    incoming.pending_secret = None;
    if let Some(two_factor) = incoming.two_factor.as_mut() {
        two_factor.trusted_token = None;
        two_factor.trusted_until = 0;
    }
    *data = incoming;
    data.credentials.len()
}

fn merge(data: &mut VaultData, incoming: VaultData) -> usize {
    let existing_count = data.credentials.len();
    let mut targets = HashMap::new();
    for mut workspace in incoming.workspaces {
        let source = workspace.id;
        let found = data.workspaces.iter().find(|item| item.name == workspace.name);
        let target = match found.map(|item| item.id) {
            Some(id) => id,
            None => {
                workspace.id = data.next_id();
                let id = workspace.id;
                data.workspaces.push(workspace);
                id
            }
        };
        targets.insert(source, target);
    }
    for mut credential in incoming.credentials {
        let Some(&target) = targets.get(&credential.workspace_id) else {
            continue;
        };
        let is_duplicated = data.credentials[..existing_count].iter().any(|item| {
            item.workspace_id == target
                && item.name == credential.name
                && item.login == credential.login
        });
        if is_duplicated {
            continue;
        }
        credential.id = data.next_id();
        credential.workspace_id = target;
        data.credentials.push(credential);
    }
    data.credentials.len() - existing_count
}
