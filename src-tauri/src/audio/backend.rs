use std::collections::HashSet;
use std::fmt::{Display, Formatter};

use crate::domain::models::ButtonAction;

#[derive(Debug, Clone, PartialEq, Eq, serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AudioDevice {
    pub id: String,
    pub name: String,
}

#[derive(Debug, Clone, PartialEq, Eq, serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct MonitorDevice {
    pub id: String,
    pub name: String,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum AudioBackendError {
    Unsupported(String),
    OperationFailed(String),
}

impl Display for AudioBackendError {
    fn fmt(&self, f: &mut Formatter<'_>) -> std::fmt::Result {
        match self {
            Self::Unsupported(reason) => write!(f, "unsupported: {reason}"),
            Self::OperationFailed(reason) => write!(f, "operation failed: {reason}"),
        }
    }
}

impl std::error::Error for AudioBackendError {}

pub type AudioBackendResult<T> = Result<T, AudioBackendError>;

pub trait AudioBackend: Send + Sync + 'static {
    fn set_master_volume(&self, level: f32, muted: bool) -> AudioBackendResult<()>;
    fn set_system_sounds_volume(&self, level: f32, muted: bool) -> AudioBackendResult<()>;
    fn set_process_volume(
        &self,
        process_name: &str,
        level: f32,
        muted: bool,
    ) -> AudioBackendResult<()>;
    fn set_current_process_volume(&self, level: f32, muted: bool) -> AudioBackendResult<()>;
    fn set_unmapped_processes_volume(
        &self,
        level: f32,
        muted: bool,
        mapped_processes: &HashSet<String>,
        excluded_processes: &HashSet<String>,
    ) -> AudioBackendResult<()>;
    fn set_input_device_volume(
        &self,
        device_name: &str,
        level: f32,
        muted: bool,
    ) -> AudioBackendResult<()>;
    fn set_output_device_volume(
        &self,
        device_name: &str,
        level: f32,
        muted: bool,
    ) -> AudioBackendResult<()>;

    fn list_running_processes(&self) -> AudioBackendResult<Vec<String>>;
    fn list_input_devices(&self) -> AudioBackendResult<Vec<AudioDevice>>;
    fn list_output_devices(&self) -> AudioBackendResult<Vec<AudioDevice>>;
    fn list_monitors(&self) -> AudioBackendResult<Vec<MonitorDevice>>;
    fn set_monitor_brightness(&self, monitor_id: &str, brightness: u32) -> AudioBackendResult<()>;

    fn trigger_media_action(&self, action: ButtonAction) -> AudioBackendResult<()>;
}
