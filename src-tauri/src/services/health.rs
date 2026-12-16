use std::collections::HashMap;

use crate::models::{Credential, PasswordStatus};

const STRONG_LENGTH: usize = 12;
const COMMON_PASSWORDS: [&str; 24] = [
    "123456", "123456789", "12345678", "12345", "1234567", "1234567890", "111111", "123123",
    "000000", "abc123", "password", "password1", "qwerty", "qwerty123", "iloveyou", "admin",
    "welcome", "senha", "senha123", "mudar123", "brasil", "flamengo", "102030", "admin123",
];

pub fn count_passwords(credentials: &[Credential]) -> HashMap<&str, usize> {
    let mut counts = HashMap::new();
    for credential in credentials.iter().filter(|item| !item.password.is_empty()) {
        *counts.entry(credential.password.as_str()).or_insert(0) += 1;
    }
    counts
}

pub fn status_of(password: &str, counts: &HashMap<&str, usize>) -> PasswordStatus {
    if password.is_empty() {
        return PasswordStatus::Empty;
    }
    if COMMON_PASSWORDS.contains(&password.to_lowercase().as_str()) {
        return PasswordStatus::Compromised;
    }
    if counts.get(password).copied().unwrap_or_default() > 1 {
        return PasswordStatus::Reused;
    }
    if password.chars().count() < STRONG_LENGTH {
        return PasswordStatus::Weak;
    }
    PasswordStatus::Strong
}
