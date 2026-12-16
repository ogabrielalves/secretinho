use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize, Clone)]
pub struct Workspace {
    pub id: u64,
    pub name: String,
    pub icon: String,
    pub color: String,
}
