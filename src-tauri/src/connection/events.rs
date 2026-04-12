use serde::{Deserialize, Serialize};

use crate::domain::protocol::ParsedFrame;

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ConnectionKind {
    Serial,
    WebSocket,
}

#[derive(Debug, Clone, PartialEq)]
pub enum HardwareEvent {
    Connected(ConnectionKind),
    Disconnected(ConnectionKind, String),
    Frame(ParsedFrame),
    WebSocketUpdate(WebSocketUpdate),
    ProtocolError(String),
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WebSocketUpdate {
    pub volumes: Vec<i32>,
    pub muted: Vec<bool>,
    pub back: Vec<bool>,
    pub confirm: Vec<bool>,
}
