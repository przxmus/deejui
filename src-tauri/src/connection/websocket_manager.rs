use std::time::Duration;

use futures_util::{SinkExt, StreamExt};
use serde::{Deserialize, Serialize};
use tokio::sync::{broadcast, mpsc};
use tokio::task::JoinHandle;
use tokio_tungstenite::{connect_async, tungstenite::Message};

use crate::connection::events::{ConnectionKind, HardwareEvent, WebSocketUpdate};

#[derive(Debug, Clone)]
pub struct WebSocketConnectionConfig {
    pub host: String,
    pub port: u16,
    pub reconnect: bool,
    pub reconnect_delay: Duration,
}

impl Default for WebSocketConnectionConfig {
    fn default() -> Self {
        Self {
            host: "192.168.1.100".to_string(),
            port: 8_765,
            reconnect: true,
            reconnect_delay: Duration::from_millis(1_500),
        }
    }
}

#[derive(Debug)]
pub struct WebSocketConnectionManager {
    event_tx: broadcast::Sender<HardwareEvent>,
    control_tx: Option<mpsc::Sender<ControlMessage>>,
    outbound_tx: Option<mpsc::Sender<OutboundMessage>>,
    worker: Option<JoinHandle<()>>,
}

#[derive(Debug)]
enum ControlMessage {
    Stop,
}

#[derive(Debug)]
pub enum OutboundMessage {
    Config {
        names: Vec<String>,
        screensaver_timeout_seconds: u16,
        encoder_sensitivity: u8,
    },
    State {
        volumes: Vec<i32>,
        muted: Vec<bool>,
    },
    Vu {
        levels: Vec<f32>,
    },
    Raw(String),
}

impl WebSocketConnectionManager {
    pub fn new(event_tx: broadcast::Sender<HardwareEvent>) -> Self {
        Self {
            event_tx,
            control_tx: None,
            outbound_tx: None,
            worker: None,
        }
    }

    pub fn is_running(&self) -> bool {
        self.worker.is_some()
    }

    pub fn start(&mut self, config: WebSocketConnectionConfig) {
        self.stop();

        let event_tx = self.event_tx.clone();
        let (control_tx, mut control_rx) = mpsc::channel::<ControlMessage>(4);
        let (outbound_tx, mut outbound_rx) = mpsc::channel::<OutboundMessage>(128);
        self.control_tx = Some(control_tx);
        self.outbound_tx = Some(outbound_tx);

        self.worker = Some(tokio::spawn(async move {
            loop {
                let url = format!("ws://{}:{}/ws", config.host, config.port);
                let stream = match connect_async(&url).await {
                    Ok((stream, _)) => stream,
                    Err(err) => {
                        let _ = event_tx.send(HardwareEvent::Disconnected(
                            ConnectionKind::WebSocket,
                            format!("websocket connect failed: {err}"),
                        ));
                        if !config.reconnect {
                            break;
                        }
                        tokio::select! {
                            _ = tokio::time::sleep(config.reconnect_delay) => {},
                            control = control_rx.recv() => {
                                if matches!(control, Some(ControlMessage::Stop)) {
                                    break;
                                }
                            }
                        }
                        continue;
                    }
                };

                let _ = event_tx.send(HardwareEvent::Connected(ConnectionKind::WebSocket));
                let (mut writer, mut reader) = stream.split();

                loop {
                    tokio::select! {
                        control = control_rx.recv() => {
                            if matches!(control, Some(ControlMessage::Stop)) {
                                return;
                            }
                        }
                        outbound = outbound_rx.recv() => {
                            if let Some(outbound_message) = outbound {
                                let payload = match outbound_message {
                                    OutboundMessage::Config { names, screensaver_timeout_seconds, encoder_sensitivity } => {
                                        serde_json::to_string(&OutboundEnvelope::Config {
                                            names,
                                            screensaver: screensaver_timeout_seconds,
                                            sensitivity: encoder_sensitivity,
                                        })
                                    }
                                    OutboundMessage::State { volumes, muted } => {
                                        serde_json::to_string(&OutboundEnvelope::State {
                                            vol: volumes,
                                            mute: muted,
                                        })
                                    }
                                    OutboundMessage::Vu { levels } => {
                                        serde_json::to_string(&OutboundEnvelope::Vu { levels })
                                    }
                                    OutboundMessage::Raw(raw) => Ok(raw),
                                };

                                match payload {
                                    Ok(payload) => {
                                        if let Err(err) = writer.send(Message::Text(payload.into())).await {
                                            let _ = event_tx.send(HardwareEvent::Disconnected(
                                                ConnectionKind::WebSocket,
                                                format!("websocket send failed: {err}"),
                                            ));
                                            break;
                                        }
                                    }
                                    Err(err) => {
                                        let _ = event_tx.send(HardwareEvent::ProtocolError(format!(
                                            "websocket payload serialization failed: {err}"
                                        )));
                                    }
                                }
                            }
                        }
                        inbound = reader.next() => {
                            match inbound {
                                Some(Ok(message)) => {
                                    if let Message::Text(text) = message {
                                        if let Some(update) = parse_update_message(&text) {
                                            let _ = event_tx.send(HardwareEvent::WebSocketUpdate(update));
                                        }
                                    }
                                }
                                Some(Err(err)) => {
                                    let _ = event_tx.send(HardwareEvent::Disconnected(
                                        ConnectionKind::WebSocket,
                                        format!("websocket read failed: {err}"),
                                    ));
                                    break;
                                }
                                None => {
                                    let _ = event_tx.send(HardwareEvent::Disconnected(
                                        ConnectionKind::WebSocket,
                                        "websocket stream closed".to_string(),
                                    ));
                                    break;
                                }
                            }
                        }
                    }
                }

                if !config.reconnect {
                    break;
                }
                tokio::select! {
                    _ = tokio::time::sleep(config.reconnect_delay) => {},
                    control = control_rx.recv() => {
                        if matches!(control, Some(ControlMessage::Stop)) {
                            break;
                        }
                    }
                }
            }
        }));
    }

    pub fn stop(&mut self) {
        if let Some(control_tx) = self.control_tx.take() {
            let _ = control_tx.try_send(ControlMessage::Stop);
        }
        self.outbound_tx = None;
        if let Some(worker) = self.worker.take() {
            worker.abort();
        }
    }

    pub fn send(&self, message: OutboundMessage) -> Result<(), String> {
        let Some(outbound_tx) = &self.outbound_tx else {
            return Err("websocket manager is not running".to_string());
        };
        outbound_tx
            .try_send(message)
            .map_err(|err| format!("failed to queue outbound message: {err}"))
    }
}

impl Drop for WebSocketConnectionManager {
    fn drop(&mut self) {
        self.stop();
    }
}

#[derive(Debug, Serialize)]
#[serde(tag = "type")]
enum OutboundEnvelope {
    #[serde(rename = "config")]
    Config {
        names: Vec<String>,
        screensaver: u16,
        sensitivity: u8,
    },
    #[serde(rename = "state")]
    State { vol: Vec<i32>, mute: Vec<bool> },
    #[serde(rename = "vu")]
    Vu { levels: Vec<f32> },
}

#[derive(Debug, Deserialize)]
#[serde(tag = "type")]
enum InboundEnvelope {
    #[serde(rename = "update")]
    Update {
        vol: Vec<i32>,
        mute: Vec<bool>,
        #[serde(default)]
        bak: Vec<bool>,
        #[serde(default)]
        con: Vec<bool>,
    },
}

fn parse_update_message(raw: &str) -> Option<WebSocketUpdate> {
    let parsed = serde_json::from_str::<InboundEnvelope>(raw).ok()?;
    match parsed {
        InboundEnvelope::Update { vol, mute, bak, con } => Some(WebSocketUpdate {
            volumes: vol,
            muted: mute,
            back: bak,
            confirm: con,
        }),
    }
}

#[cfg(test)]
mod tests {
    use crate::connection::websocket_manager::parse_update_message;

    #[test]
    fn parses_update_payload_with_optional_buttons() {
        let raw = r#"{"type":"update","vol":[10,20],"mute":[false,true],"bak":[true,false],"con":[false,false]}"#;
        let parsed = parse_update_message(raw).expect("payload parses");
        assert_eq!(parsed.volumes, vec![10, 20]);
        assert_eq!(parsed.muted, vec![false, true]);
        assert_eq!(parsed.back, vec![true, false]);
        assert_eq!(parsed.confirm, vec![false, false]);
    }

    #[test]
    fn rejects_invalid_payload() {
        assert!(parse_update_message("{\"foo\":\"bar\"}").is_none());
    }
}
