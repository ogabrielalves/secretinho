use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize, Clone, Copy, Debug, PartialEq)]
#[serde(rename_all = "camelCase")]
pub enum Category {
    Login,
    Server,
    Note,
}

#[derive(Serialize, Clone, Copy, Debug, PartialEq)]
#[serde(rename_all = "camelCase")]
pub enum PasswordStatus {
    Strong,
    Weak,
    Reused,
    Compromised,
    Empty,
}

#[derive(Serialize, Deserialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct Credential {
    pub id: u64,
    pub workspace_id: u64,
    pub category: Category,
    pub name: String,
    pub url: String,
    pub login: String,
    pub password: String,
    pub note: String,
    pub is_favorite: bool,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CredentialDraft {
    pub id: Option<u64>,
    pub workspace_id: u64,
    pub category: Category,
    pub name: String,
    pub url: String,
    pub login: String,
    pub password: String,
    pub note: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CredentialSummary {
    pub id: u64,
    pub workspace_id: u64,
    pub category: Category,
    pub name: String,
    pub login: String,
    pub is_favorite: bool,
    pub status: PasswordStatus,
}
