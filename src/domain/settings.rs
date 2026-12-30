use serde::{Deserialize, Serialize};
use serde_json::{Map, Value};

use crate::domain::calibration::CalibrationProfile;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum TargetKind {
    Process,
    Master,
    System,
    Current,
    Unmapped,
    InputDevice,
    OutputDevice,
    Monitor,
    Microphone,
}

impl TargetKind {
    pub const ALL: [Self; 9] = [
        Self::Process,
        Self::Master,
        Self::System,
        Self::Current,
        Self::Unmapped,
        Self::InputDevice,
        Self::OutputDevice,
        Self::Monitor,
        Self::Microphone,
    ];

    /// Whether the target needs a name (which process, which device).
    pub fn is_named(self) -> bool {
        matches!(
            self,
            Self::Process | Self::InputDevice | Self::OutputDevice | Self::Monitor
        )
    }

    /// The name stored for targets that do not need one.
    pub fn placeholder_name(self) -> &'static str {
        match self {
            Self::Process => "process",
            Self::Master => "master",
            Self::System => "system",
            Self::Current => "current",
            Self::Unmapped => "unmapped",
            Self::InputDevice => "input_device",
            Self::OutputDevice => "output_device",
            Self::Monitor => "monitor",
            Self::Microphone => "microphone",
        }
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Target {
    pub kind: TargetKind,
    pub name: String,
}

impl Target {
    /// Same target, ignoring how the name is written (`Spotify` = `spotify.exe`).
    pub fn is_same(&self, other: &Self) -> bool {
        self.kind == other.kind
            && match self.kind {
                TargetKind::Process => process_key(&self.name) == process_key(&other.name),
                kind if kind.is_named() => self.name.trim().eq_ignore_ascii_case(other.name.trim()),
                _ => true,
            }
    }
}

/// Canonical form of a process name: lowercase, without the `.exe` suffix.
pub fn process_key(name: &str) -> String {
    let lower = name.trim().to_lowercase();
    lower.strip_suffix(".exe").unwrap_or(&lower).to_owned()
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct SerialSettings {
    pub com_port: Option<String>,
    pub baud_rate: u32,
    pub reconnect: bool,
    pub mixer_calibration: Vec<Option<CalibrationProfile>>,
    #[serde(flatten)]
    pub other: Map<String, Value>,
}

impl Default for SerialSettings {
    fn default() -> Self {
        Self {
            com_port: None,
            baud_rate: 9_600,
            reconnect: true,
            mixer_calibration: Vec::new(),
            other: Map::new(),
        }
    }
}

/// Everything in `settings.json`. The layout is the one Deej UI 1.x wrote;
/// fields this version does not use are carried along in `other`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Settings {
    pub slider_targets: Vec<Vec<Target>>,
    pub channel_names: Vec<String>,
    pub excluded_from_unmapped: Vec<String>,
    pub use_exponential_volume: bool,
    pub exponential_volume_factor: f32,
    pub invert_sliders: bool,
    pub start_on_boot: bool,
    pub start_hidden_on_boot: bool,
    /// `None` follows the Windows display language.
    pub language: Option<String>,
    pub serial: SerialSettings,
    #[serde(flatten)]
    pub other: Map<String, Value>,
}

impl Default for Settings {
    fn default() -> Self {
        Self {
            slider_targets: Vec::new(),
            channel_names: Vec::new(),
            excluded_from_unmapped: ["explorer.exe", "searchhost.exe", "shellexperiencehost.exe"]
                .map(str::to_owned)
                .to_vec(),
            use_exponential_volume: false,
            exponential_volume_factor: 2.0,
            invert_sliders: false,
            start_on_boot: true,
            start_hidden_on_boot: false,
            language: None,
            serial: SerialSettings::default(),
            other: Map::new(),
        }
    }
}

impl Settings {
    /// Drops values that can only do harm. Deej UI 1.x stored a calibration
    /// for channels whose slider never moved; it blows ADC noise up to 0–100%.
    pub fn sanitize(&mut self) {
        for profile in &mut self.serial.mixer_calibration {
            if profile.is_some_and(|profile| !profile.is_usable()) {
                *profile = None;
            }
        }
        if self.serial.baud_rate == 0 {
            self.serial.baud_rate = SerialSettings::default().baud_rate;
        }
        if !self.exponential_volume_factor.is_finite() || self.exponential_volume_factor < 1.0 {
            self.exponential_volume_factor = 2.0;
        }
    }

    pub fn targets(&self, channel: usize) -> &[Target] {
        self.slider_targets.get(channel).map_or(&[], Vec::as_slice)
    }

    pub fn targets_mut(&mut self, channel: usize) -> &mut Vec<Target> {
        if self.slider_targets.len() <= channel {
            self.slider_targets.resize_with(channel + 1, Vec::new);
        }
        &mut self.slider_targets[channel]
    }

    pub fn channel_name(&self, channel: usize) -> &str {
        self.channel_names
            .get(channel)
            .map_or("", |name| name.trim())
    }

    pub fn set_channel_name(&mut self, channel: usize, name: String) {
        if self.channel_names.len() <= channel {
            self.channel_names.resize(channel + 1, String::new());
        }
        self.channel_names[channel] = name;
    }

    pub fn calibration(&self, channel: usize) -> Option<&CalibrationProfile> {
        self.serial.mixer_calibration.get(channel)?.as_ref()
    }

    pub fn set_calibration(&mut self, channel: usize, profile: CalibrationProfile) {
        let profiles = &mut self.serial.mixer_calibration;
        if profiles.len() <= channel {
            profiles.resize(channel + 1, None);
        }
        profiles[channel] = Some(profile);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn reads_v1_settings_and_keeps_unknown_fields() {
        let raw = r##"{
            "sliderTargets": [[{"kind": "master", "name": "master"}], []],
            "channelNames": ["Main"], "inputModes": [], "muteStates": [], "buttonMappings": [],
            "excludedFromUnmapped": ["explorer.exe"], "disableSmoothing": false,
            "useExponentialVolume": true, "exponentialVolumeFactor": 2.0, "invertSliders": false,
            "showVuMeters": true, "theme": "dark", "startOnBoot": true, "startHiddenOnBoot": false,
            "overlay": {"enabled": false, "timeoutSeconds": 5}, "connectionMode": "serial",
            "serial": {"comPort": "COM3", "baudRate": 9600, "noiseReduction": "default",
                "buttonValueMode": "auto", "reconnect": false, "mixerCalibration": [
                    {"minInput": 0.0, "maxInput": 0.98, "noiseGate": 0.004, "edgeSnap": 0.015},
                    {"minInput": 0.0, "maxInput": 0.02, "noiseGate": 0.004, "edgeSnap": 0.015}]}
        }"##;
        let mut settings: Settings = serde_json::from_str(raw).unwrap();
        settings.sanitize();

        assert_eq!(settings.targets(0)[0].kind, TargetKind::Master);
        assert_eq!(settings.serial.com_port.as_deref(), Some("COM3"));
        assert!(!settings.serial.reconnect);
        assert!(settings.calibration(0).is_some());
        assert!(
            settings.calibration(1).is_none(),
            "unmoved slider profile is dropped"
        );

        let saved = serde_json::to_value(&settings).unwrap();
        assert_eq!(saved["overlay"]["timeoutSeconds"], 5);
        assert_eq!(saved["serial"]["noiseReduction"], "default");
    }

    #[test]
    fn missing_fields_fall_back_to_defaults() {
        let settings: Settings = serde_json::from_str("{}").unwrap();
        assert_eq!(settings, Settings::default());
    }

    #[test]
    fn process_targets_compare_by_name_without_extension() {
        let target = |name: &str| Target {
            kind: TargetKind::Process,
            name: name.into(),
        };
        assert!(target("Spotify.exe").is_same(&target(" spotify ")));
        assert!(!target("steam.exe").is_same(&target("steamwebhelper.exe")));
    }
}
