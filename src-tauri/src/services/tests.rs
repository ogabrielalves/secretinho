use std::fs;
use std::path::PathBuf;

use crate::crypto;
use crate::error::AppError;
use crate::models::{Category, CredentialDraft, PasswordStatus, VaultData};
use crate::services::{auth, credentials, health, overview, two_factor, workspaces};
use crate::storage::VaultStorage;

fn temporary_directory() -> PathBuf {
    let suffix = u64::from_le_bytes(crypto::random_bytes::<8>());
    std::env::temp_dir().join(format!("secretinho-test-{suffix}"))
}

#[test]
fn opens_default_vault_and_rejects_wrong_credentials() {
    let directory = temporary_directory();
    let storage = VaultStorage::new(directory.clone());

    assert!(auth::open_with_credentials(&storage, "admin", "12345678").is_ok());
    assert_eq!(
        auth::open_with_credentials(&storage, "admin", "wrong-password").err(),
        Some(AppError::InvalidCredentials)
    );
    assert_eq!(
        auth::open_with_credentials(&storage, "someone", "12345678").err(),
        Some(AppError::InvalidCredentials)
    );
    fs::remove_dir_all(directory).unwrap();
}

#[test]
fn changing_password_leaves_no_file_readable_with_the_old_one() {
    let directory = temporary_directory();
    let storage = VaultStorage::new(directory.clone());
    let mut vault = auth::open_with_credentials(&storage, "admin", "12345678").unwrap();

    auth::change_password(&storage, &mut vault, "12345678", "a-much-longer-password").unwrap();

    assert!(auth::open_with_credentials(&storage, "admin", "12345678").is_err());
    assert!(auth::open_with_credentials(&storage, "admin", "a-much-longer-password").is_ok());
    let current = fs::read_to_string(directory.join("vault.json")).unwrap();
    let backup = fs::read_to_string(directory.join("vault.backup.json")).unwrap();
    let salt_of = |content: &str| {
        serde_json::from_str::<serde_json::Value>(content).unwrap()["salt"].clone()
    };
    assert_eq!(salt_of(&current), salt_of(&backup));
    fs::remove_dir_all(directory).unwrap();
}

#[test]
fn grades_passwords() {
    let mut data = VaultData::new("admin");
    for password in ["123456", "Repeated-password-1", "Repeated-password-1", "Unique-password-2026"] {
        let draft = CredentialDraft {
            id: None,
            workspace_id: 1,
            category: Category::Login,
            name: "Account".into(),
            url: String::new(),
            login: String::new(),
            password: password.into(),
            note: String::new(),
        };
        credentials::save(&mut data, draft).unwrap();
    }

    let statuses: Vec<_> = overview::build(&data)
        .credentials
        .iter()
        .map(|item| item.status)
        .collect();
    assert_eq!(
        statuses,
        [
            PasswordStatus::Compromised,
            PasswordStatus::Reused,
            PasswordStatus::Reused,
            PasswordStatus::Strong
        ]
    );
    assert_eq!(health::status_of("short", &Default::default()), PasswordStatus::Weak);
}

#[test]
fn recovery_code_works_only_once() {
    let mut data = VaultData::new("admin");
    two_factor::start(&mut data).unwrap();
    data.two_factor = Some(crate::models::TwoFactor {
        secret: data.pending_secret.clone().unwrap(),
        recovery_codes: vec!["AAAA-BBBB-CCCC".into()],
        trusted_token: None,
        trusted_until: 0,
    });

    assert!(two_factor::consume_recovery_code(&mut data, "aaaa-bbbb-cccc").is_ok());
    assert!(two_factor::consume_recovery_code(&mut data, "AAAA-BBBB-CCCC").is_err());
}

#[test]
fn edits_and_deletes_workspaces_keeping_at_least_one() {
    let mut data = VaultData::new("admin");
    workspaces::create(&mut data, "Work", "case".into(), "#f2b632".into()).unwrap();
    let id = data.workspaces[1].id;
    let draft = CredentialDraft {
        id: None,
        workspace_id: id,
        category: Category::Login,
        name: "Account".into(),
        url: String::new(),
        login: String::new(),
        password: String::new(),
        note: String::new(),
    };
    credentials::save(&mut data, draft).unwrap();

    workspaces::update(&mut data, id, " Office ", "tower".into(), "#9cc7ee".into()).unwrap();
    assert_eq!(data.workspaces[1].name, "Office");
    assert!(workspaces::update(&mut data, id, " ", "tower".into(), "#9cc7ee".into()).is_err());

    assert!(workspaces::delete(&mut data, id, Some(id)).is_err());
    workspaces::delete(&mut data, id, Some(1)).unwrap();
    assert_eq!(data.workspaces.len(), 1);
    assert_eq!(data.credentials[0].workspace_id, 1);
    assert!(workspaces::delete(&mut data, 1, None).is_err());

    workspaces::create(&mut data, "Other", "case".into(), "#f2b632".into()).unwrap();
    workspaces::delete(&mut data, 1, None).unwrap();
    assert!(data.credentials.is_empty());
}
