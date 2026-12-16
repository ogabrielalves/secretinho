use std::time::{SystemTime, UNIX_EPOCH};

use serde::Serialize;
use totp_rs::{Algorithm, TOTP};

use crate::crypto;
use crate::error::{AppError, AppResult};
use crate::models::{TwoFactor, VaultData};
use crate::storage::VaultStorage;

const ISSUER: &str = "Secretinho";
const DIGITS: usize = 6;
const SKEW: u8 = 1;
const PERIOD_SECONDS: u64 = 30;
const SECRET_LENGTH: usize = 20;
const TRUST_SECONDS: u64 = 30 * 24 * 60 * 60;
const RECOVERY_CODE_COUNT: usize = 8;
const RECOVERY_CODE_LENGTH: usize = 12;
const RECOVERY_GROUP_LENGTH: usize = 4;
const RECOVERY_ALPHABET: &[u8; 32] = b"ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

#[derive(Serialize)]
pub struct Enrollment {
    pub secret: String,
    pub qr: String,
}

pub fn start(data: &mut VaultData) -> AppResult<Enrollment> {
    let secret = crypto::random_bytes::<SECRET_LENGTH>().to_vec();
    let totp = build_totp(&secret, &data.username)?;
    let qr = totp.get_qr_base64().map_err(|_| AppError::Crypto)?;
    data.pending_secret = Some(secret);
    Ok(Enrollment {
        secret: totp.get_secret_base32(),
        qr: format!("data:image/png;base64,{qr}"),
    })
}

pub fn confirm(data: &mut VaultData, code: &str) -> AppResult<Vec<String>> {
    let secret = data.pending_secret.clone().ok_or(AppError::NotFound)?;
    check_code(&secret, &data.username, code)?;
    let recovery_codes: Vec<String> = (0..RECOVERY_CODE_COUNT).map(|_| recovery_code()).collect();
    data.two_factor = Some(TwoFactor {
        secret,
        recovery_codes: recovery_codes.clone(),
        trusted_token: None,
        trusted_until: 0,
    });
    data.pending_secret = None;
    Ok(recovery_codes)
}

pub fn disable(data: &mut VaultData) {
    data.two_factor = None;
    data.pending_secret = None;
}

pub fn is_required(data: &VaultData, storage: &VaultStorage) -> bool {
    let Some(two_factor) = &data.two_factor else {
        return false;
    };
    let is_trusted = two_factor.trusted_until > now()
        && two_factor.trusted_token.is_some()
        && two_factor.trusted_token == storage.read_trust_token();
    !is_trusted
}

pub fn verify(data: &VaultData, code: &str) -> AppResult<()> {
    let two_factor = data.two_factor.as_ref().ok_or(AppError::NotFound)?;
    check_code(&two_factor.secret, &data.username, code)
}

pub fn consume_recovery_code(data: &mut VaultData, code: &str) -> AppResult<()> {
    let two_factor = data.two_factor.as_mut().ok_or(AppError::NotFound)?;
    let code = code.trim().to_uppercase();
    let position = two_factor
        .recovery_codes
        .iter()
        .position(|candidate| *candidate == code)
        .ok_or(AppError::InvalidCode)?;
    two_factor.recovery_codes.remove(position);
    Ok(())
}

pub fn trust_computer(data: &mut VaultData, storage: &VaultStorage) -> AppResult<()> {
    let two_factor = data.two_factor.as_mut().ok_or(AppError::NotFound)?;
    let token: String = crypto::random_bytes::<32>()
        .iter()
        .map(|byte| format!("{byte:02x}"))
        .collect();
    storage.write_trust_token(&token)?;
    two_factor.trusted_token = Some(token);
    two_factor.trusted_until = now() + TRUST_SECONDS;
    Ok(())
}

fn check_code(secret: &[u8], username: &str, code: &str) -> AppResult<()> {
    let is_valid = build_totp(secret, username)?
        .check_current(code)
        .map_err(|_| AppError::Crypto)?;
    if is_valid {
        Ok(())
    } else {
        Err(AppError::InvalidCode)
    }
}

fn build_totp(secret: &[u8], username: &str) -> AppResult<TOTP> {
    TOTP::new(
        Algorithm::SHA1,
        DIGITS,
        SKEW,
        PERIOD_SECONDS,
        secret.to_vec(),
        Some(ISSUER.to_owned()),
        username.replace(':', ""),
    )
    .map_err(|_| AppError::Crypto)
}

fn recovery_code() -> String {
    let characters: Vec<char> = crypto::random_bytes::<RECOVERY_CODE_LENGTH>()
        .iter()
        .map(|byte| RECOVERY_ALPHABET[usize::from(*byte) % RECOVERY_ALPHABET.len()] as char)
        .collect();
    characters
        .chunks(RECOVERY_GROUP_LENGTH)
        .map(|group| group.iter().collect::<String>())
        .collect::<Vec<_>>()
        .join("-")
}

fn now() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|elapsed| elapsed.as_secs())
        .unwrap_or_default()
}
