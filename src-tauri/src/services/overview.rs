use serde::Serialize;

use crate::models::{CredentialSummary, VaultData, Workspace};
use crate::services::health;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Overview {
    pub username: String,
    pub is_two_factor_enabled: bool,
    pub workspaces: Vec<Workspace>,
    pub credentials: Vec<CredentialSummary>,
}

pub fn build(data: &VaultData) -> Overview {
    let counts = health::count_passwords(&data.credentials);
    let credentials = data
        .credentials
        .iter()
        .map(|item| CredentialSummary {
            id: item.id,
            workspace_id: item.workspace_id,
            category: item.category,
            name: item.name.clone(),
            login: item.login.clone(),
            is_favorite: item.is_favorite,
            status: health::status_of(&item.password, &counts),
        })
        .collect();
    Overview {
        username: data.username.clone(),
        is_two_factor_enabled: data.two_factor.is_some(),
        workspaces: data.workspaces.clone(),
        credentials,
    }
}
