use serde::{Deserialize, Serialize};

use crate::domain::protocol::ParsedFrame;

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ConnectionKind {
    Serial,
}

#[derive(Debug, Clone, PartialEq)]
pub enum HardwareEvent {
    Connected(ConnectionKind),
    Disconnected(ConnectionKind, String),
    Frame(ParsedFrame),
    ProtocolError(String),
}
