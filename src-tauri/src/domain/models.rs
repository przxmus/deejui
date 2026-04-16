use serde::{Deserialize, Serialize};

use crate::domain::calibration::MixerCalibrationProfile;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ConnectionMode {
    Serial,
    #[serde(alias = "web_socket")]
    WebSocket,
}

impl Default for ConnectionMode {
    fn default() -> Self {
        Self::Serial
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum NoiseReductionLevel {
    Low,
    Default,
    High,
}

impl Default for NoiseReductionLevel {
    fn default() -> Self {
        Self::Default
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ButtonValueMode {
    Auto,
    LegacyBinary,
    Extended,
}

impl Default for ButtonValueMode {
    fn default() -> Self {
        Self::Auto
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum AudioTargetKind {
    System,
    Process,
    Current,
    Unmapped,
    InputDevice,
    OutputDevice,
    Monitor,
    Master,
    Microphone,
}

#[derive(Debug, Clone, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AudioTarget {
    pub kind: AudioTargetKind,
    pub name: String,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum ButtonAction {
    None,
    MediaPlayPause,
    MediaNext,
    MediaPrevious,
    MediaStop,
    MuteChannel,
    GlobalMute,
    ToggleInputOutput,
}

impl Default for ButtonAction {
    fn default() -> Self {
        Self::None
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ButtonMapping {
    pub button_index: usize,
    pub action: ButtonAction,
    pub target_channel_index: Option<usize>,
    pub friendly_name: String,
}

impl Default for ButtonMapping {
    fn default() -> Self {
        Self {
            button_index: 0,
            action: ButtonAction::None,
            target_channel_index: None,
            friendly_name: String::new(),
        }
    }
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct OverlaySettings {
    pub enabled: bool,
    pub timeout_seconds: u16,
    pub opacity: f32,
    pub text_color: String,
    pub x: Option<f64>,
    pub y: Option<f64>,
}

impl Default for OverlaySettings {
    fn default() -> Self {
        Self {
            enabled: false,
            timeout_seconds: 5,
            opacity: 0.85,
            text_color: "auto".to_string(),
            x: None,
            y: None,
        }
    }
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SerialSettings {
    pub com_port: Option<String>,
    pub baud_rate: u32,
    pub noise_reduction: NoiseReductionLevel,
    pub button_value_mode: ButtonValueMode,
    pub reconnect: bool,
    #[serde(default)]
    pub mixer_calibration: Vec<Option<MixerCalibrationProfile>>,
}

impl Default for SerialSettings {
    fn default() -> Self {
        Self {
            com_port: None,
            baud_rate: 9_600,
            noise_reduction: NoiseReductionLevel::Default,
            button_value_mode: ButtonValueMode::Auto,
            reconnect: false,
            mixer_calibration: Vec::new(),
        }
    }
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AppSettings {
    pub slider_targets: Vec<Vec<AudioTarget>>,
    #[serde(default)]
    pub channel_names: Vec<String>,
    pub input_modes: Vec<bool>,
    pub mute_states: Vec<bool>,
    pub button_mappings: Vec<ButtonMapping>,
    pub excluded_from_unmapped: Vec<String>,
    pub disable_smoothing: bool,
    pub use_exponential_volume: bool,
    pub exponential_volume_factor: f32,
    pub invert_sliders: bool,
    pub show_vu_meters: bool,
    pub theme: String,
    pub start_on_boot: bool,
    pub start_hidden_on_boot: bool,
    pub overlay: OverlaySettings,
    pub connection_mode: ConnectionMode,
    pub serial: SerialSettings,
}

impl Default for AppSettings {
    fn default() -> Self {
        Self {
            slider_targets: Vec::new(),
            channel_names: Vec::new(),
            input_modes: Vec::new(),
            mute_states: Vec::new(),
            button_mappings: Vec::new(),
            excluded_from_unmapped: vec![
                "explorer.exe".to_string(),
                "searchhost.exe".to_string(),
                "shellexperiencehost.exe".to_string(),
            ],
            disable_smoothing: false,
            use_exponential_volume: false,
            exponential_volume_factor: 2.0,
            invert_sliders: false,
            show_vu_meters: true,
            theme: "dark".to_string(),
            start_on_boot: true,
            start_hidden_on_boot: false,
            overlay: OverlaySettings::default(),
            connection_mode: ConnectionMode::Serial,
            serial: SerialSettings::default(),
        }
    }
}

impl AppSettings {
    pub fn sanitize_serial_only(&mut self) {
        self.connection_mode = ConnectionMode::Serial;
        self.theme = "dark".to_string();
    }
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Profile {
    pub name: String,
    pub settings: AppSettings,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ProfileCollection {
    pub active_profile_name: String,
    pub profiles: Vec<Profile>,
}

impl Default for ProfileCollection {
    fn default() -> Self {
        Self {
            active_profile_name: "Default".to_string(),
            profiles: vec![Profile {
                name: "Default".to_string(),
                settings: AppSettings::default(),
                created_at: "1970-01-01T00:00:00Z".to_string(),
                updated_at: "1970-01-01T00:00:00Z".to_string(),
            }],
        }
    }
}

#[derive(Debug, Clone, PartialEq)]
pub struct ChannelRuntimeState {
    pub index: usize,
    pub level: f32,
    pub smoothed_level: f32,
    pub linear_level: f32,
    pub is_muted: bool,
    pub is_inline_muted: bool,
}

impl ChannelRuntimeState {
    pub fn new(index: usize) -> Self {
        Self {
            index,
            level: 0.0,
            smoothed_level: 0.0,
            linear_level: 0.0,
            is_muted: false,
            is_inline_muted: false,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::AppSettings;

    #[test]
    fn defaults_to_exponential_curve_disabled() {
        let defaults = AppSettings::default();
        assert!(!defaults.use_exponential_volume);
    }

    #[test]
    fn defaults_channel_names_to_empty_list() {
        let defaults = AppSettings::default();
        assert!(defaults.channel_names.is_empty());
    }
}
