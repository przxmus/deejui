use std::collections::HashSet;

use crate::audio::backend::{AudioBackend, AudioBackendResult};
use crate::domain::models::{AudioTarget, AudioTargetKind, ButtonAction};

#[derive(Debug)]
pub struct AudioService<B: AudioBackend> {
    backend: B,
}

impl<B: AudioBackend> AudioService<B> {
    pub fn new(backend: B) -> Self {
        Self { backend }
    }

    pub fn backend(&self) -> &B {
        &self.backend
    }

    pub fn apply_channel_targets(
        &self,
        targets: &[AudioTarget],
        level: f32,
        muted: bool,
        mapped_processes: &HashSet<String>,
        excluded_from_unmapped: &HashSet<String>,
    ) -> AudioBackendResult<()> {
        for target in targets {
            match target.kind {
                AudioTargetKind::Master => self.backend.set_master_volume(level, muted)?,
                AudioTargetKind::System => self.backend.set_system_sounds_volume(level, muted)?,
                AudioTargetKind::Process => {
                    self.backend
                        .set_process_volume(&target.name, level, muted)?
                }
                AudioTargetKind::Current => {
                    self.backend.set_current_process_volume(level, muted)?
                }
                AudioTargetKind::Unmapped => self.backend.set_unmapped_processes_volume(
                    level,
                    muted,
                    mapped_processes,
                    excluded_from_unmapped,
                )?,
                AudioTargetKind::InputDevice | AudioTargetKind::Microphone => self
                    .backend
                    .set_input_device_volume(&target.name, level, muted)?,
                AudioTargetKind::OutputDevice => {
                    self.backend
                        .set_output_device_volume(&target.name, level, muted)?
                }
                AudioTargetKind::Monitor => self.backend.set_monitor_brightness(
                    &target.name,
                    if muted {
                        0
                    } else {
                        (level.clamp(0.0, 1.0) * 100.0).round() as u32
                    },
                )?,
            }
        }
        Ok(())
    }

    pub fn execute_button_action(
        &self,
        action: ButtonAction,
        channel_targets: &[AudioTarget],
        channel_muted: bool,
        mapped_processes: &HashSet<String>,
        excluded_from_unmapped: &HashSet<String>,
    ) -> AudioBackendResult<bool> {
        match action {
            ButtonAction::None => Ok(channel_muted),
            ButtonAction::MuteChannel => {
                let next_mute_state = !channel_muted;
                self.apply_channel_targets(
                    channel_targets,
                    0.0,
                    next_mute_state,
                    mapped_processes,
                    excluded_from_unmapped,
                )?;
                Ok(next_mute_state)
            }
            ButtonAction::MediaPlayPause
            | ButtonAction::MediaNext
            | ButtonAction::MediaPrevious
            | ButtonAction::MediaStop => {
                self.backend.trigger_media_action(action)?;
                Ok(channel_muted)
            }
            ButtonAction::GlobalMute | ButtonAction::ToggleInputOutput => Ok(channel_muted),
        }
    }

    pub fn list_running_processes(&self) -> AudioBackendResult<Vec<String>> {
        self.backend.list_running_processes()
    }

    pub fn list_input_devices(
        &self,
    ) -> AudioBackendResult<Vec<crate::audio::backend::AudioDevice>> {
        self.backend.list_input_devices()
    }

    pub fn list_output_devices(
        &self,
    ) -> AudioBackendResult<Vec<crate::audio::backend::AudioDevice>> {
        self.backend.list_output_devices()
    }

    pub fn list_monitors(&self) -> AudioBackendResult<Vec<crate::audio::backend::MonitorDevice>> {
        self.backend.list_monitors()
    }
}

#[cfg(test)]
mod tests {
    use std::collections::HashSet;

    use crate::audio::mock::{MockAudioBackend, MockCall};
    use crate::audio::service::AudioService;
    use crate::domain::models::{AudioTarget, AudioTargetKind, ButtonAction};

    #[test]
    fn dispatches_targets_to_matching_backend_methods() {
        let mock = MockAudioBackend::default();
        let service = AudioService::new(mock.clone());
        let mapped = HashSet::from(["discord.exe".to_string()]);
        let excluded = HashSet::from(["explorer.exe".to_string()]);

        let targets = vec![
            AudioTarget {
                kind: AudioTargetKind::Master,
                name: "master".to_string(),
            },
            AudioTarget {
                kind: AudioTargetKind::System,
                name: "system".to_string(),
            },
            AudioTarget {
                kind: AudioTargetKind::Process,
                name: "spotify.exe".to_string(),
            },
            AudioTarget {
                kind: AudioTargetKind::Current,
                name: "deej.current".to_string(),
            },
            AudioTarget {
                kind: AudioTargetKind::Unmapped,
                name: "deej.unmapped".to_string(),
            },
            AudioTarget {
                kind: AudioTargetKind::InputDevice,
                name: "Microphone".to_string(),
            },
            AudioTarget {
                kind: AudioTargetKind::OutputDevice,
                name: "Headphones".to_string(),
            },
            AudioTarget {
                kind: AudioTargetKind::Monitor,
                name: "monitor-1".to_string(),
            },
        ];

        service
            .apply_channel_targets(&targets, 0.42, false, &mapped, &excluded)
            .expect("dispatches calls");

        let calls = mock.calls();
        assert!(calls.contains(&MockCall::Master(0.42, false)));
        assert!(calls.contains(&MockCall::System(0.42, false)));
        assert!(calls.contains(&MockCall::Process("spotify.exe".to_string(), 0.42, false)));
        assert!(calls.contains(&MockCall::Current(0.42, false)));
        assert!(calls.contains(&MockCall::InputDevice(
            "Microphone".to_string(),
            0.42,
            false
        )));
        assert!(calls.contains(&MockCall::OutputDevice(
            "Headphones".to_string(),
            0.42,
            false
        )));
        assert!(calls.contains(&MockCall::Monitor("monitor-1".to_string(), 42)));
        assert!(calls
            .iter()
            .any(|call| matches!(call, MockCall::Unmapped(_, _, mapped, excluded) if mapped.contains("discord.exe") && excluded.contains("explorer.exe"))));
    }

    #[test]
    fn mute_channel_button_flips_mute_state() {
        let mock = MockAudioBackend::default();
        let service = AudioService::new(mock.clone());
        let mapped = HashSet::new();
        let excluded = HashSet::new();
        let targets = vec![AudioTarget {
            kind: AudioTargetKind::Process,
            name: "obs64.exe".to_string(),
        }];

        let new_state = service
            .execute_button_action(
                ButtonAction::MuteChannel,
                &targets,
                false,
                &mapped,
                &excluded,
            )
            .expect("mute action works");

        assert!(new_state);
        assert!(mock
            .calls()
            .contains(&MockCall::Process("obs64.exe".to_string(), 0.0, true)));
    }

    #[test]
    fn media_buttons_delegate_to_backend() {
        let mock = MockAudioBackend::default();
        let service = AudioService::new(mock.clone());
        let mapped = HashSet::new();
        let excluded = HashSet::new();

        service
            .execute_button_action(ButtonAction::MediaNext, &[], false, &mapped, &excluded)
            .expect("media action works");

        assert!(mock
            .calls()
            .contains(&MockCall::Media(ButtonAction::MediaNext)));
    }
}
