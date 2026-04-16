use std::time::Duration;

use tokio::io::{AsyncBufReadExt, BufReader};
use tokio::sync::{broadcast, mpsc};
use tokio::task::JoinHandle;
use tokio_serial::SerialPortBuilderExt;

use crate::connection::events::{ConnectionKind, HardwareEvent};
use crate::domain::protocol::{parse_serial_frame, ParseOptions};

#[derive(Debug, Clone)]
pub struct SerialConnectionConfig {
    pub port_name: String,
    pub baud_rate: u32,
    pub reconnect: bool,
    pub reconnect_delay: Duration,
    pub parse_options: ParseOptions,
}

impl Default for SerialConnectionConfig {
    fn default() -> Self {
        Self {
            port_name: "COM4".to_string(),
            baud_rate: 9_600,
            reconnect: false,
            reconnect_delay: Duration::from_millis(1_000),
            parse_options: ParseOptions::default(),
        }
    }
}

#[derive(Debug)]
pub struct SerialConnectionManager {
    event_tx: broadcast::Sender<HardwareEvent>,
    control_tx: Option<mpsc::Sender<ControlMessage>>,
    worker: Option<JoinHandle<()>>,
}

#[derive(Debug)]
enum ControlMessage {
    Stop,
}

impl SerialConnectionManager {
    pub fn new(event_tx: broadcast::Sender<HardwareEvent>) -> Self {
        Self {
            event_tx,
            control_tx: None,
            worker: None,
        }
    }

    pub fn is_running(&self) -> bool {
        self.worker.is_some()
    }

    pub fn start(&mut self, config: SerialConnectionConfig) {
        self.stop();

        let event_tx = self.event_tx.clone();
        let (control_tx, mut control_rx) = mpsc::channel::<ControlMessage>(4);
        self.control_tx = Some(control_tx);

        self.worker = Some(tokio::spawn(async move {
            loop {
                let builder = tokio_serial::new(&config.port_name, config.baud_rate);
                let serial = match builder.open_native_async() {
                    Ok(serial) => serial,
                    Err(err) => {
                        let _ = event_tx.send(HardwareEvent::Disconnected(
                            ConnectionKind::Serial,
                            format!("failed to open serial port: {err}"),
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

                let _ = event_tx.send(HardwareEvent::Connected(ConnectionKind::Serial));
                let mut reader = BufReader::new(serial);
                let mut line = String::new();

                loop {
                    tokio::select! {
                        control = control_rx.recv() => {
                            if matches!(control, Some(ControlMessage::Stop)) {
                                return;
                            }
                        }
                        result = reader.read_line(&mut line) => {
                            match result {
                                Ok(0) => {
                                    let _ = event_tx.send(HardwareEvent::Disconnected(
                                        ConnectionKind::Serial,
                                        "serial stream closed".to_string(),
                                    ));
                                    break;
                                }
                                Ok(_) => {
                                    let current = std::mem::take(&mut line);
                                    if current.trim().is_empty() {
                                        continue;
                                    }
                                    match parse_serial_frame(&current, config.parse_options) {
                                        Ok(frame) => {
                                            let _ = event_tx.send(HardwareEvent::Frame(frame));
                                        }
                                        Err(err) => {
                                            let _ = event_tx.send(HardwareEvent::ProtocolError(err.to_string()));
                                        }
                                    }
                                }
                                Err(err) => {
                                    let _ = event_tx.send(HardwareEvent::Disconnected(
                                        ConnectionKind::Serial,
                                        format!("serial read failed: {err}"),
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
        if let Some(worker) = self.worker.take() {
            worker.abort();
        }
    }
}

impl Drop for SerialConnectionManager {
    fn drop(&mut self) {
        self.stop();
    }
}
