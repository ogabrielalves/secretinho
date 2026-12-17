use std::fs;
use std::path::PathBuf;

use base64::engine::general_purpose::STANDARD;
use base64::Engine;
use serde::{Deserialize, Serialize};

use crate::crypto::Sealed;
use crate::error::{AppError, AppResult};

const VAULT_FILE: &str = "vault.json";
const BACKUP_FILE: &str = "vault.backup.json";
const TEMPORARY_FILE: &str = "vault.tmp";
const TRUST_FILE: &str = "trusted.token";

#[derive(Serialize, Deserialize)]
struct Envelope {
    version: u8,
    salt: String,
    nonce: String,
    ciphertext: String,
}

pub struct StoredVault {
    pub salt: Vec<u8>,
    pub sealed: Sealed,
}

pub struct VaultStorage {
    directory: PathBuf,
}

impl VaultStorage {
    pub fn new(directory: PathBuf) -> Self {
        Self { directory }
    }

    pub fn exists(&self) -> bool {
        self.vault_path().exists()
    }

    fn vault_path(&self) -> PathBuf {
        self.directory.join(VAULT_FILE)
    }

    pub fn read(&self) -> AppResult<StoredVault> {
        decode_vault(&fs::read(self.vault_path())?)
    }

    pub fn write(&self, salt: &[u8], sealed: &Sealed) -> AppResult<()> {
        let content = encode_vault(salt, sealed)?;
        fs::create_dir_all(&self.directory)?;
        let temporary = self.directory.join(TEMPORARY_FILE);
        fs::write(&temporary, content)?;
        if self.exists() {
            fs::copy(self.vault_path(), self.directory.join(BACKUP_FILE))?;
        }
        fs::rename(temporary, self.vault_path())?;
        Ok(())
    }

    pub fn read_trust_token(&self) -> Option<String> {
        fs::read_to_string(self.directory.join(TRUST_FILE)).ok()
    }

    pub fn write_trust_token(&self, token: &str) -> AppResult<()> {
        fs::create_dir_all(&self.directory)?;
        fs::write(self.directory.join(TRUST_FILE), token)?;
        Ok(())
    }
}

pub fn encode_vault(salt: &[u8], sealed: &Sealed) -> AppResult<Vec<u8>> {
    let envelope = Envelope {
        version: 1,
        salt: STANDARD.encode(salt),
        nonce: STANDARD.encode(&sealed.nonce),
        ciphertext: STANDARD.encode(&sealed.ciphertext),
    };
    Ok(serde_json::to_vec(&envelope)?)
}

pub fn decode_vault(content: &[u8]) -> AppResult<StoredVault> {
    let envelope: Envelope = serde_json::from_slice(content)?;
    Ok(StoredVault {
        salt: decode(&envelope.salt)?,
        sealed: Sealed {
            nonce: decode(&envelope.nonce)?,
            ciphertext: decode(&envelope.ciphertext)?,
        },
    })
}

fn decode(value: &str) -> AppResult<Vec<u8>> {
    STANDARD
        .decode(value)
        .map_err(|_| AppError::Storage("arquivo corrompido".into()))
}
