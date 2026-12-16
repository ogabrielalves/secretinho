use aes_gcm::aead::Aead;
use aes_gcm::{Aes256Gcm, KeyInit, Nonce};
use argon2::{Algorithm, Argon2, Params, Version};
use zeroize::Zeroizing;

use crate::error::{AppError, AppResult};

const KEY_LENGTH: usize = 32;
const NONCE_LENGTH: usize = 12;
const MEMORY_KIB: u32 = 64 * 1024;
const ITERATIONS: u32 = 3;
const PARALLELISM: u32 = 1;

pub const SALT_LENGTH: usize = 16;

pub type Key = Zeroizing<[u8; KEY_LENGTH]>;

pub struct Sealed {
    pub nonce: Vec<u8>,
    pub ciphertext: Vec<u8>,
}

pub fn random_bytes<const LENGTH: usize>() -> [u8; LENGTH] {
    let mut bytes = [0u8; LENGTH];
    getrandom::fill(&mut bytes).expect("operating system random generator unavailable");
    bytes
}

pub fn derive_key(password: &str, salt: &[u8]) -> AppResult<Key> {
    let params = Params::new(MEMORY_KIB, ITERATIONS, PARALLELISM, Some(KEY_LENGTH))
        .map_err(|_| AppError::Crypto)?;
    let mut key = Zeroizing::new([0u8; KEY_LENGTH]);
    Argon2::new(Algorithm::Argon2id, Version::V0x13, params)
        .hash_password_into(password.as_bytes(), salt, key.as_mut_slice())
        .map_err(|_| AppError::Crypto)?;
    Ok(key)
}

pub fn encrypt(key: &Key, plaintext: &[u8]) -> AppResult<Sealed> {
    let nonce = random_bytes::<NONCE_LENGTH>();
    let ciphertext = cipher(key)?
        .encrypt(Nonce::from_slice(&nonce), plaintext)
        .map_err(|_| AppError::Crypto)?;
    Ok(Sealed { nonce: nonce.to_vec(), ciphertext })
}

pub fn decrypt(key: &Key, sealed: &Sealed) -> AppResult<Zeroizing<Vec<u8>>> {
    if sealed.nonce.len() != NONCE_LENGTH {
        return Err(AppError::Crypto);
    }
    cipher(key)?
        .decrypt(Nonce::from_slice(&sealed.nonce), sealed.ciphertext.as_slice())
        .map(Zeroizing::new)
        .map_err(|_| AppError::Crypto)
}

fn cipher(key: &Key) -> AppResult<Aes256Gcm> {
    Aes256Gcm::new_from_slice(key.as_slice()).map_err(|_| AppError::Crypto)
}
