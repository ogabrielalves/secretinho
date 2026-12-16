use crate::crypto::Key;
use crate::error::{AppError, AppResult};
use crate::models::VaultData;

pub struct OpenVault {
    pub data: VaultData,
    pub key: Key,
    pub salt: Vec<u8>,
}

#[derive(Default)]
pub enum Session {
    #[default]
    Locked,
    AwaitingCode {
        vault: OpenVault,
        failures: u8,
    },
    Unlocked(OpenVault),
}

impl Session {
    pub fn unlocked(&mut self) -> AppResult<&mut OpenVault> {
        match self {
            Session::Unlocked(vault) => Ok(vault),
            _ => Err(AppError::Locked),
        }
    }
}
