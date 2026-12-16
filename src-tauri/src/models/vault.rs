use serde::{Deserialize, Serialize};

use super::{Credential, Workspace};

#[derive(Serialize, Deserialize, Clone)]
pub struct TwoFactor {
    pub secret: Vec<u8>,
    pub recovery_codes: Vec<String>,
    pub trusted_token: Option<String>,
    pub trusted_until: u64,
}

#[derive(Serialize, Deserialize, Clone)]
pub struct VaultData {
    pub username: String,
    pub workspaces: Vec<Workspace>,
    pub credentials: Vec<Credential>,
    pub two_factor: Option<TwoFactor>,
    pub pending_secret: Option<Vec<u8>>,
    pub last_id: u64,
}

impl VaultData {
    pub fn new(username: &str) -> Self {
        Self {
            username: username.to_owned(),
            workspaces: vec![Workspace {
                id: 1,
                name: "Pessoal".into(),
                icon: "home".into(),
                color: "#8fd6b4".into(),
            }],
            credentials: Vec::new(),
            two_factor: None,
            pending_secret: None,
            last_id: 1,
        }
    }

    pub fn next_id(&mut self) -> u64 {
        self.last_id += 1;
        self.last_id
    }
}
