use std::collections::HashSet;
use std::sync::Arc;

use tauri::{AppHandle, Emitter, Manager, Runtime};
use tauri_plugin_autostart::ManagerExt;
use tokio::sync::{broadcast, Mutex, RwLock};

use crate::audio::backend::AudioBackend;
use crate::audio::service::AudioService;
#[cfg(not(windows))]
use crate::audio::{mock::MockAudioBackend, service::AudioService as _};
#[cfg(windows)]
use crate::audio::windows_backend::WindowsAudioBackend;
use crate::connection::events::{ConnectionKind, HardwareEvent};
use crate::connection::serial_manager::{SerialConnectionConfig, SerialConnectionManager};
use crate::connection::websocket_manager::{
    OutboundMessage, WebSocketConnectionConfig, WebSocketConnectionManager,
};
use crate::domain::curves::{maybe_exponential, maybe_invert, smooth_step};
use crate::domain::models::{
    AppSettings, AudioTargetKind, ButtonAction, ButtonMapping, ButtonValueMode, ChannelRuntimeState,
    ConnectionMode, ProfileCollection,
};
use crate::domain::profiles::ProfileManager;
use crate::domain::protocol::{ParseOptions, SliderReading};
use crate::persistence::AppPersistence;

#[cfg(windows)]
type PlatformBackend = WindowsAudioBackend;
#[cfg(not(windows))]
type PlatformBackend = MockAudioBackend;

#[derive(Debug, Clone, serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct RuntimeStatusSnapshot {
    pub mode: ConnectionMode,
    pub serial_connected: bool,
    pub websocket_connected: bool,
    pub channels: Vec<ChannelView>,
    pub button_states: Vec<bool>,
}

#[derive(Debug, Clone, serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ChannelView {
    pub index: usize,
    pub level: f32,
    pub smoothed_level: f32,
    pub muted: bool,
    pub inline_muted: bool,
}

#[derive(Debug, Clone, serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct BootstrapState {
    pub settings: AppSettings,
    pub profiles: ProfileCollection,
    pub status: RuntimeStatusSnapshot,
}

#[derive(Debug)]
pub struct RuntimeState<R: Runtime> {
    app: AppHandle<R>,
    persistence: AppPersistence,
    profiles: RwLock<ProfileManager>,
    settings: RwLock<AppSettings>,
    channels: RwLock<Vec<ChannelRuntimeState>>,
    button_states: RwLock<Vec<bool>>,
    serial_manager: Mutex<SerialConnectionManager>,
    websocket_manager: Mutex<WebSocketConnectionManager>,
    event_tx: broadcast::Sender<HardwareEvent>,
    audio_service: AudioService<PlatformBackend>,
    serial_connected: RwLock<bool>,
    websocket_connected: RwLock<bool>,
}

impl<R: Runtime> RuntimeState<R> {
    pub fn new(
        app: AppHandle<R>,
        persistence: AppPersistence,
        profile_manager: ProfileManager,
        settings: AppSettings,
    ) -> Arc<Self> {
        let (event_tx, _event_rx) = broadcast::channel(512);

        #[cfg(windows)]
        let backend = WindowsAudioBackend;
        #[cfg(not(windows))]
        let backend = MockAudioBackend::default();

        Arc::new(Self {
            app,
            persistence,
            profiles: RwLock::new(profile_manager),
            settings: RwLock::new(settings),
            channels: RwLock::new(Vec::new()),
            button_states: RwLock::new(Vec::new()),
            serial_manager: Mutex::new(SerialConnectionManager::new(event_tx.clone())),
            websocket_manager: Mutex::new(WebSocketConnectionManager::new(event_tx.clone())),
            event_tx,
            audio_service: AudioService::new(backend),
            serial_connected: RwLock::new(false),
            websocket_connected: RwLock::new(false),
        })
    }

    pub fn start_event_loop(self: &Arc<Self>) {
        let runtime = Arc::clone(self);
        let mut rx = runtime.event_tx.subscribe();
        tauri::async_runtime::spawn(async move {
            while let Ok(event) = rx.recv().await {
                runtime.handle_event(event).await;
            }
        });
    }

    pub async fn bootstrap_state(&self) -> BootstrapState {
        let settings = self.settings.read().await.clone();
        let profiles = self.profiles.read().await.collection().clone();
        let status = self.status_snapshot().await;
        BootstrapState {
            settings,
            profiles,
            status,
        }
    }

    pub async fn status_snapshot(&self) -> RuntimeStatusSnapshot {
        let mode = self.settings.read().await.connection_mode;
        let serial_connected = *self.serial_connected.read().await;
        let websocket_connected = *self.websocket_connected.read().await;
        let channels = self
            .channels
            .read()
            .await
            .iter()
            .map(|channel| ChannelView {
                index: channel.index,
                level: channel.level,
                smoothed_level: channel.smoothed_level,
                muted: channel.is_muted,
                inline_muted: channel.is_inline_muted,
            })
            .collect::<Vec<_>>();
        let button_states = self.button_states.read().await.clone();
        RuntimeStatusSnapshot {
            mode,
            serial_connected,
            websocket_connected,
            channels,
            button_states,
        }
    }

    pub async fn save_settings(&self, settings: AppSettings) -> Result<(), String> {
        {
            let mut guard = self.settings.write().await;
            *guard = settings.clone();
        }

        {
            let mut profiles = self.profiles.write().await;
            profiles.update_active_settings(settings.clone());
            self.persistence
                .save_profiles(profiles.collection())
                .map_err(|err| err.to_string())?;
        }
        self.persistence
            .save_settings(&settings)
            .map_err(|err| err.to_string())?;

        self.sync_autostart(settings.start_on_boot)?;
        self.emit_runtime_update().await;
        Ok(())
    }

    pub async fn switch_profile(&self, profile_name: &str) -> Result<(), String> {
        let mut profiles = self.profiles.write().await;
        if !profiles.switch_to_profile(profile_name) {
            return Err(format!("profile not found: {profile_name}"));
        }

        let settings = profiles
            .active_profile()
            .map(|profile| profile.settings.clone())
            .ok_or_else(|| "missing active profile".to_string())?;
        drop(profiles);
        self.save_settings(settings).await
    }

    pub async fn create_profile(&self, profile_name: &str, copy_from_active: bool) -> Result<(), String> {
        let mut profiles = self.profiles.write().await;
        if !profiles.create_profile(profile_name, copy_from_active) {
            return Err(format!("cannot create profile: {profile_name}"));
        }
        self.persistence
            .save_profiles(profiles.collection())
            .map_err(|err| err.to_string())?;
        self.emit_runtime_update().await;
        Ok(())
    }

    pub async fn delete_profile(&self, profile_name: &str) -> Result<(), String> {
        let mut profiles = self.profiles.write().await;
        if !profiles.delete_profile(profile_name) {
            return Err(format!("cannot delete profile: {profile_name}"));
        }
        self.persistence
            .save_profiles(profiles.collection())
            .map_err(|err| err.to_string())?;

        if let Some(active) = profiles.active_profile() {
            self.save_settings(active.settings.clone()).await?;
        }

        self.emit_runtime_update().await;
        Ok(())
    }

    pub async fn rename_profile(&self, old_name: &str, new_name: &str) -> Result<(), String> {
        let mut profiles = self.profiles.write().await;
        if !profiles.rename_profile(old_name, new_name) {
            return Err("profile rename failed".to_string());
        }
        self.persistence
            .save_profiles(profiles.collection())
            .map_err(|err| err.to_string())?;
        self.emit_runtime_update().await;
        Ok(())
    }

    pub async fn list_serial_ports(&self) -> Result<Vec<String>, String> {
        let ports = tokio_serial::available_ports()
            .map_err(|err| format!("serial port enumeration failed: {err}"))?;
        Ok(ports.into_iter().map(|port| port.port_name).collect())
    }

    pub async fn connect_serial(&self) -> Result<(), String> {
        let settings = self.settings.read().await.clone();
        let port_name = settings
            .serial
            .com_port
            .clone()
            .ok_or_else(|| "missing serial port name".to_string())?;
        let parse_options = ParseOptions {
            button_mode: settings.serial.button_value_mode,
            expected_slider_count: Some(settings.slider_targets.len()),
        };

        let config = SerialConnectionConfig {
            port_name,
            baud_rate: settings.serial.baud_rate,
            reconnect: settings.serial.reconnect,
            reconnect_delay: std::time::Duration::from_millis(1_000),
            parse_options,
        };
        self.serial_manager.lock().await.start(config);
        Ok(())
    }

    pub async fn disconnect_serial(&self) {
        self.serial_manager.lock().await.stop();
        *self.serial_connected.write().await = false;
        self.emit_runtime_update().await;
    }

    pub async fn connect_websocket(&self) -> Result<(), String> {
        let settings = self.settings.read().await.clone();
        let config = WebSocketConnectionConfig {
            host: settings.websocket.host.clone(),
            port: settings.websocket.port,
            reconnect: settings.websocket.reconnect,
            reconnect_delay: std::time::Duration::from_millis(1_500),
        };
        let mut manager = self.websocket_manager.lock().await;
        manager.start(config);

        let names = settings
            .slider_targets
            .iter()
            .enumerate()
            .map(|(idx, _)| format!("CH{}", idx + 1))
            .collect::<Vec<_>>();
        let _ = manager.send(OutboundMessage::Config {
            names,
            screensaver_timeout_seconds: settings.websocket.screensaver_timeout_seconds,
            encoder_sensitivity: settings.websocket.encoder_sensitivity,
        });
        Ok(())
    }

    pub async fn disconnect_websocket(&self) {
        self.websocket_manager.lock().await.stop();
        *self.websocket_connected.write().await = false;
        self.emit_runtime_update().await;
    }

    pub async fn set_channel_mute(&self, channel_index: usize, muted: bool) -> Result<(), String> {
        let settings = self.settings.read().await.clone();
        let mut channels = self.channels.write().await;
        ensure_channel(&mut channels, channel_index);
        channels[channel_index].is_muted = muted;
        let level = channels[channel_index].smoothed_level;
        let mapped = mapped_process_targets(&settings);
        let excluded = excluded_processes(&settings);
        let targets = settings
            .slider_targets
            .get(channel_index)
            .cloned()
            .unwrap_or_default();
        self.audio_service
            .apply_channel_targets(&targets, level, muted, &mapped, &excluded)
            .map_err(|err| err.to_string())?;
        drop(channels);
        self.emit_runtime_update().await;
        Ok(())
    }

    pub async fn set_channel_targets(
        &self,
        channel_index: usize,
        targets: Vec<crate::domain::models::AudioTarget>,
    ) -> Result<(), String> {
        let mut settings = self.settings.read().await.clone();
        if settings.slider_targets.len() <= channel_index {
            settings.slider_targets.resize(channel_index + 1, Vec::new());
        }
        settings.slider_targets[channel_index] = targets;
        self.save_settings(settings).await
    }

    pub async fn apply_virtual_slider_values(&self, values: Vec<f32>) -> Result<(), String> {
        let frame = crate::domain::protocol::ParsedFrame {
            sliders: values
                .into_iter()
                .map(|value| SliderReading::Level {
                    normalized: value.clamp(0.0, 1.0),
                    raw: value.clamp(0.0, 1.0),
                })
                .collect(),
            buttons: Vec::new(),
        };
        self.apply_frame(frame).await?;
        self.emit_runtime_update().await;
        Ok(())
    }

    pub async fn apply_startup_visibility(&self, launched_from_autostart: bool) {
        let settings = self.settings.read().await.clone();
        if !launched_from_autostart || !settings.start_hidden_on_boot {
            return;
        }

        if let Some(window) = self.app.get_webview_window("main") {
            let _ = window.destroy();
        }
    }

    pub fn sync_autostart(&self, enabled: bool) -> Result<(), String> {
        let autostart = self.app.autolaunch();
        if enabled {
            autostart.enable().map_err(|err| err.to_string())
        } else {
            autostart.disable().map_err(|err| err.to_string())
        }
    }

    async fn handle_event(&self, event: HardwareEvent) {
        match event {
            HardwareEvent::Connected(ConnectionKind::Serial) => {
                *self.serial_connected.write().await = true;
            }
            HardwareEvent::Connected(ConnectionKind::WebSocket) => {
                *self.websocket_connected.write().await = true;
            }
            HardwareEvent::Disconnected(ConnectionKind::Serial, _) => {
                *self.serial_connected.write().await = false;
            }
            HardwareEvent::Disconnected(ConnectionKind::WebSocket, _) => {
                *self.websocket_connected.write().await = false;
            }
            HardwareEvent::Frame(frame) => {
                let _ = self.apply_frame(frame).await;
            }
            HardwareEvent::WebSocketUpdate(update) => {
                let frame = crate::domain::protocol::ParsedFrame {
                    sliders: update
                        .volumes
                        .into_iter()
                        .map(|value| SliderReading::Level {
                            normalized: (value as f32 / 100.0).clamp(0.0, 1.0),
                            raw: (value as f32 / 100.0).clamp(0.0, 1.0),
                        })
                        .collect::<Vec<_>>(),
                    buttons: Vec::new(),
                };
                let _ = self.apply_frame(frame).await;
            }
            HardwareEvent::ProtocolError(_) => {}
        }

        self.emit_runtime_update().await;
    }

    async fn apply_frame(&self, frame: crate::domain::protocol::ParsedFrame) -> Result<(), String> {
        let settings = self.settings.read().await.clone();
        let mapped = mapped_process_targets(&settings);
        let excluded = excluded_processes(&settings);

        let mut channels = self.channels.write().await;
        if channels.len() < frame.sliders.len() {
            for idx in channels.len()..frame.sliders.len() {
                channels.push(ChannelRuntimeState::new(idx));
            }
        }

        let mut button_states = self.button_states.write().await;
        if button_states.len() < frame.buttons.len() {
            button_states.resize(frame.buttons.len(), false);
        }

        for button in frame.buttons {
            let previous = button_states[button.index];
            button_states[button.index] = button.pressed;
            if !previous && button.pressed {
                self.execute_button_mapping(button.index, &settings, &mut channels, &mapped, &excluded)
                    .await?;
            }
        }

        for (idx, reading) in frame.sliders.iter().enumerate() {
            let channel = &mut channels[idx];
            match reading {
                SliderReading::InlineMute => {
                    channel.is_inline_muted = true;
                }
                SliderReading::Level { normalized, .. } => {
                    channel.is_inline_muted = false;
                    let mut next_level = maybe_invert(*normalized, settings.invert_sliders);
                    next_level = maybe_exponential(
                        next_level,
                        settings.use_exponential_volume,
                        settings.exponential_volume_factor,
                    );

                    if settings.disable_smoothing {
                        channel.smoothed_level = next_level;
                    } else {
                        channel.smoothed_level = smooth_step(channel.smoothed_level, next_level, 0.35);
                    }
                    channel.level = next_level;
                }
            }

            let effective_mute = channel.is_muted || channel.is_inline_muted;
            let targets = settings.slider_targets.get(idx).cloned().unwrap_or_default();
            if !targets.is_empty() {
                self.audio_service
                    .apply_channel_targets(
                        &targets,
                        channel.smoothed_level,
                        effective_mute,
                        &mapped,
                        &excluded,
                    )
                    .map_err(|err| err.to_string())?;
            }
        }

        Ok(())
    }

    async fn execute_button_mapping(
        &self,
        button_index: usize,
        settings: &AppSettings,
        channels: &mut [ChannelRuntimeState],
        mapped: &HashSet<String>,
        excluded: &HashSet<String>,
    ) -> Result<(), String> {
        let mapping = settings
            .button_mappings
            .iter()
            .find(|mapping| mapping.button_index == button_index)
            .cloned();
        let Some(mapping) = mapping else {
            return Ok(());
        };

        match mapping.action {
            ButtonAction::MuteChannel => {
                let Some(channel_index) = mapping.target_channel_index else {
                    return Ok(());
                };
                if channel_index >= channels.len() {
                    return Ok(());
                }
                let channel = &mut channels[channel_index];
                channel.is_muted = !channel.is_muted;
                let targets = settings
                    .slider_targets
                    .get(channel_index)
                    .cloned()
                    .unwrap_or_default();
                self.audio_service
                    .apply_channel_targets(
                        &targets,
                        channel.smoothed_level,
                        channel.is_muted || channel.is_inline_muted,
                        mapped,
                        excluded,
                    )
                    .map_err(|err| err.to_string())?;
            }
            ButtonAction::GlobalMute => {
                let any_unmuted = channels.iter().any(|channel| !channel.is_muted);
                for channel in channels.iter_mut() {
                    channel.is_muted = any_unmuted;
                }
                for (idx, channel) in channels.iter().enumerate() {
                    let targets = settings.slider_targets.get(idx).cloned().unwrap_or_default();
                    self.audio_service
                        .apply_channel_targets(
                            &targets,
                            channel.smoothed_level,
                            channel.is_muted || channel.is_inline_muted,
                            mapped,
                            excluded,
                        )
                        .map_err(|err| err.to_string())?;
                }
            }
            ButtonAction::MediaPlayPause
            | ButtonAction::MediaNext
            | ButtonAction::MediaPrevious
            | ButtonAction::MediaStop => {
                self.audio_service
                    .backend()
                    .trigger_media_action(mapping.action)
                    .map_err(|err| err.to_string())?;
            }
            ButtonAction::ToggleInputOutput | ButtonAction::None => {}
        }

        Ok(())
    }

    async fn emit_runtime_update(&self) {
        let snapshot = self.status_snapshot().await;
        let _ = self.app.emit("runtime://status", &snapshot);
    }
}

fn ensure_channel(channels: &mut Vec<ChannelRuntimeState>, index: usize) {
    if channels.len() <= index {
        for idx in channels.len()..=index {
            channels.push(ChannelRuntimeState::new(idx));
        }
    }
}

fn mapped_process_targets(settings: &AppSettings) -> HashSet<String> {
    settings
        .slider_targets
        .iter()
        .flat_map(|targets| targets.iter())
        .filter_map(|target| {
            if target.kind == AudioTargetKind::Process {
                Some(target.name.clone())
            } else {
                None
            }
        })
        .collect()
}

fn excluded_processes(settings: &AppSettings) -> HashSet<String> {
    settings.excluded_from_unmapped.iter().cloned().collect()
}

pub fn default_button_mapping(index: usize) -> ButtonMapping {
    ButtonMapping {
        button_index: index,
        action: ButtonAction::None,
        target_channel_index: None,
        friendly_name: format!("Button {}", index + 1),
    }
}

pub fn parse_button_value_mode(value: &str) -> ButtonValueMode {
    match value {
        "legacy_binary" => ButtonValueMode::LegacyBinary,
        "extended" => ButtonValueMode::Extended,
        _ => ButtonValueMode::Auto,
    }
}
