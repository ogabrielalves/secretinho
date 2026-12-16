use std::fmt;

use serde::{Serialize, Serializer};

#[derive(Debug, PartialEq)]
pub enum AppError {
    InvalidCredentials,
    InvalidCode,
    Locked,
    NotFound,
    Validation(&'static str),
    Storage(String),
    Crypto,
}

pub type AppResult<T> = Result<T, AppError>;

impl fmt::Display for AppError {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            AppError::InvalidCredentials => formatter.write_str("Usuário ou senha incorretos."),
            AppError::InvalidCode => formatter.write_str("Código inválido."),
            AppError::Locked => formatter.write_str("O cofre está bloqueado. Entre novamente."),
            AppError::NotFound => formatter.write_str("Item não encontrado."),
            AppError::Validation(message) => formatter.write_str(message),
            AppError::Storage(detail) => write!(formatter, "Falha ao acessar o cofre: {detail}"),
            AppError::Crypto => formatter.write_str("Falha na criptografia do cofre."),
        }
    }
}

impl From<std::io::Error> for AppError {
    fn from(error: std::io::Error) -> Self {
        AppError::Storage(error.to_string())
    }
}

impl From<serde_json::Error> for AppError {
    fn from(error: serde_json::Error) -> Self {
        AppError::Storage(error.to_string())
    }
}

impl Serialize for AppError {
    fn serialize<S: Serializer>(&self, serializer: S) -> Result<S::Ok, S::Error> {
        serializer.serialize_str(&self.to_string())
    }
}
