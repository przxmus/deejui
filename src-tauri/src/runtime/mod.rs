use std::collections::{HashMap, HashSet};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex as StdMutex};
use std::time::{Duration, Instant};

use tauri::{AppHandle, Emitter, Manager, Runtime};
use tauri_plugin_autostart::ManagerExt;
use tokio::sync::broadcast::error::TryRecvError;
use tokio::sync::{broadcast, Mutex, RwLock};

use crate::audio::backend::{AudioDevice, MonitorDevice};
use crate::audio::service::AudioService;
#[cfg(windows)]
use crate::audio::windows_backend::WindowsAudioBackend;
#[cfg(not(windows))]
use crate::audio::{mock::MockAudioBackend, service::AudioService as _};
use crate::connection::events::{ConnectionKind, HardwareEvent};
use crate::connection::serial_manager::{SerialConnectionConfig, SerialConnectionManager};
use crate::domain::calibration::{calibrate_mixer, map_with_calibration, MixerCalibrationResult};
use crate::domain::curves::{maybe_exponential, maybe_invert};
use crate::domain::models::{
    AppSettings, AudioTarget, AudioTargetKind, ButtonValueMode, ChannelRuntimeState,
    ProfileCollection,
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
    pub serial_connected: bool,
    pub serial_error: Option<String>,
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

#[derive(Debug, Clone, serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AudioTargetCatalog {
    pub running_processes: Vec<ProcessCatalogItem>,
    pub input_devices: Vec<AudioDevice>,
    pub output_devices: Vec<AudioDevice>,
    pub monitor_devices: Vec<MonitorDevice>,
}

#[derive(Debug, Clone, serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ProcessCatalogItem {
    pub process_name: String,
    pub window_title: String,
    pub icon_letter: String,
    pub icon_data_url: Option<String>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, serde::Serialize)]
#[serde(rename_all = "snake_case")]
pub enum MixerCalibrationStage {
    Min,
    Max,
}

#[derive(Debug, Clone, serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct MixerCalibrationProgress {
    pub channel_index: usize,
    pub stage: MixerCalibrationStage,
    pub min_samples: usize,
    pub max_samples: usize,
}

#[derive(Debug)]
struct MixerCalibrationSamples {
    min_samples: Vec<f32>,
    max_samples: Vec<f32>,
}

impl Default for MixerCalibrationSamples {
    fn default() -> Self {
        Self {
            min_samples: Vec::new(),
            max_samples: Vec::new(),
        }
    }
}

#[derive(Debug, Clone, Copy)]
enum MixerCalibrationTarget {
    Single(usize),
    All,
}

#[derive(Debug)]
struct MixerCalibrationSession {
    target: MixerCalibrationTarget,
    stage: MixerCalibrationStage,
    capturing: bool,
    samples: HashMap<usize, MixerCalibrationSamples>,
}

#[derive(Debug, Clone, serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct MixerCalibrationBatchEntry {
    pub channel_index: usize,
    pub result: MixerCalibrationResult,
}

#[derive(Debug, Clone, serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct MixerCalibrationBatchResult {
    pub results: Vec<MixerCalibrationBatchEntry>,
}

#[derive(Debug, Clone, PartialEq, Eq, Hash)]
struct AudioApplyKey {
    kind: AudioTargetKind,
    name: String,
}

#[derive(Debug, Clone, Copy)]
struct AudioApplyState {
    level: f32,
    muted: bool,
}

#[derive(Debug, Clone)]
struct PendingTargetState {
    target: AudioTarget,
    level: f32,
    muted: bool,
}

#[derive(Debug, Default)]
struct AudioApplyCache {
    targets: HashMap<AudioApplyKey, AudioApplyState>,
}

impl AudioApplyCache {
    fn should_apply(&self, target: &AudioTarget, level: f32, muted: bool) -> bool {
        let key = audio_apply_key(target);
        let Some(previous) = self.targets.get(&key) else {
            return true;
        };

        previous.muted != muted || (previous.level - level).abs() >= AUDIO_APPLY_EPSILON
    }

    fn record(&mut self, target: &AudioTarget, level: f32, muted: bool) {
        self.targets.insert(
            audio_apply_key(target),
            AudioApplyState {
                level: level.clamp(0.0, 1.0),
                muted,
            },
        );
    }

    fn remove_target(&mut self, target: &AudioTarget) {
        self.targets.remove(&audio_apply_key(target));
    }

    fn clear(&mut self) {
        self.targets.clear();
    }
}

const AUDIO_APPLY_EPSILON: f32 = 0.004;
const AUDIO_CATALOG_TTL: Duration = Duration::from_secs(30);
const PROCESS_TARGET_WATCH_INTERVAL: Duration = Duration::from_secs(4);
const PROCESS_TARGET_WATCH_IDLE_INTERVAL: Duration = Duration::from_secs(15);

#[derive(Debug, Default)]
struct AudioCatalogCache {
    snapshot: Option<(Instant, AudioTargetCatalog)>,
}

impl AudioCatalogCache {
    fn get_fresh(&self, now: Instant) -> Option<AudioTargetCatalog> {
        let (created_at, snapshot) = self.snapshot.as_ref()?;
        if now.duration_since(*created_at) <= AUDIO_CATALOG_TTL {
            Some(snapshot.clone())
        } else {
            None
        }
    }

    fn store(&mut self, now: Instant, snapshot: AudioTargetCatalog) {
        self.snapshot = Some((now, snapshot));
    }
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
    event_tx: broadcast::Sender<HardwareEvent>,
    audio_service: AudioService<PlatformBackend>,
    audio_apply_cache: Mutex<AudioApplyCache>,
    audio_catalog_cache: Mutex<AudioCatalogCache>,
    serial_connected: RwLock<bool>,
    serial_error: RwLock<Option<String>>,
    realtime_status_updates: AtomicBool,
    last_frame_status_emit: Mutex<Option<Instant>>,
    mixer_calibration_session: StdMutex<Option<MixerCalibrationSession>>,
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
            event_tx,
            audio_service: AudioService::new(backend),
            audio_apply_cache: Mutex::new(AudioApplyCache::default()),
            audio_catalog_cache: Mutex::new(AudioCatalogCache::default()),
            serial_connected: RwLock::new(false),
            serial_error: RwLock::new(None),
            realtime_status_updates: AtomicBool::new(false),
            last_frame_status_emit: Mutex::new(None),
            mixer_calibration_session: StdMutex::new(None),
        })
    }

    pub fn start_event_loop(self: &Arc<Self>) {
        let runtime = Arc::clone(self);
        let mut rx = runtime.event_tx.subscribe();
        tauri::async_runtime::spawn(async move {
            while let Ok(event) = rx.recv().await {
                match event {
                    HardwareEvent::Frame(mut frame) => {
                        let mut deferred_events = Vec::new();
                        loop {
                            match rx.try_recv() {
                                Ok(HardwareEvent::Frame(next_frame)) => {
                                    frame = next_frame;
                                }
                                Ok(other) => deferred_events.push(other),
                                Err(TryRecvError::Empty) => break,
                                Err(TryRecvError::Lagged(_)) => continue,
                                Err(TryRecvError::Closed) => return,
                            }
                        }

                        runtime.handle_event(HardwareEvent::Frame(frame)).await;
                        for deferred in deferred_events {
                            runtime.handle_event(deferred).await;
                        }
                    }
                    other => runtime.handle_event(other).await,
                }
            }
        });

        let runtime = Arc::clone(self);
        tauri::async_runtime::spawn(async move {
            runtime.watch_process_target_restarts().await;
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
        let serial_connected = *self.serial_connected.read().await;
        let serial_error = self.serial_error.read().await.clone();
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
            serial_connected,
            serial_error,
            channels,
            button_states,
        }
    }

    pub async fn save_settings(&self, settings: AppSettings) -> Result<(), String> {
        let mut settings = settings;
        settings.sanitize_serial_only();
        let previous_start_on_boot = self.settings.read().await.start_on_boot;
        {
            let mut guard = self.settings.write().await;
            *guard = settings.clone();
        }
        self.audio_apply_cache.lock().await.clear();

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

        if previous_start_on_boot != settings.start_on_boot {
            if let Err(err) = self.sync_autostart(settings.start_on_boot) {
                // Autostart integration can fail on some Windows setups (missing startup link
                // target, race during install/update). Settings persistence must still succeed.
                tauri_plugin_log::log::warn!("autostart sync failed: {err}");
            }
        }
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

    pub async fn create_profile(
        &self,
        profile_name: &str,
        copy_from_active: bool,
    ) -> Result<(), String> {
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
        let mut settings = self.settings.read().await.clone();
        let expected_slider_count = settings.slider_targets.len();
        let available_ports = self.list_serial_ports().await?;
        let configured_port = settings.serial.com_port.clone();
        let baud_rate = settings.serial.baud_rate;

        let port_name = resolve_serial_port(configured_port, &available_ports)?;

        if settings.serial.com_port.as_ref() != Some(&port_name) {
            settings.serial.com_port = Some(port_name.clone());
            self.save_settings(settings.clone()).await?;
        }

        let parse_options = ParseOptions {
            enable_buttons: false,
            button_mode: settings.serial.button_value_mode,
            expected_slider_count: if expected_slider_count == 0 {
                None
            } else {
                Some(expected_slider_count)
            },
        };

        let config = SerialConnectionConfig {
            port_name,
            baud_rate,
            reconnect: settings.serial.reconnect,
            reconnect_delay: std::time::Duration::from_millis(1_000),
            parse_options,
        };
        *self.serial_error.write().await = None;
        self.serial_manager.lock().await.start(config);
        self.emit_runtime_update().await;
        Ok(())
    }

    pub async fn audio_target_catalog(&self) -> Result<AudioTargetCatalog, String> {
        let now = Instant::now();
        if let Some(snapshot) = self.audio_catalog_cache.lock().await.get_fresh(now) {
            return Ok(snapshot);
        }

        let raw_processes = match self.audio_service.list_running_processes() {
            Ok(processes) => processes,
            Err(err) => {
                tauri_plugin_log::log::warn!("running process list failed: {err}");
                Vec::new()
            }
        };
        let running_processes = build_process_catalog_items(raw_processes);
        let input_devices = match self.audio_service.list_input_devices() {
            Ok(devices) => devices,
            Err(err) => {
                tauri_plugin_log::log::warn!("input device list failed: {err}");
                Vec::new()
            }
        };
        let output_devices = match self.audio_service.list_output_devices() {
            Ok(devices) => devices,
            Err(err) => {
                tauri_plugin_log::log::warn!("output device list failed: {err}");
                Vec::new()
            }
        };
        let monitor_devices = match self.audio_service.list_monitors() {
            Ok(devices) => devices,
            Err(err) => {
                tauri_plugin_log::log::warn!("monitor list failed: {err}");
                Vec::new()
            }
        };

        let snapshot = AudioTargetCatalog {
            running_processes,
            input_devices,
            output_devices,
            monitor_devices,
        };
        self.audio_catalog_cache
            .lock()
            .await
            .store(now, snapshot.clone());

        Ok(snapshot)
    }

    pub async fn disconnect_serial(&self) {
        self.serial_manager.lock().await.stop();
        *self.serial_connected.write().await = false;
        *self.serial_error.write().await = None;
        self.emit_runtime_update().await;
    }

    pub async fn set_realtime_status_updates(&self, enabled: bool) {
        self.realtime_status_updates
            .store(enabled, Ordering::Relaxed);
        if enabled {
            *self.last_frame_status_emit.lock().await = None;
            self.emit_runtime_update().await;
        }
    }

    pub async fn start_mixer_calibration(
        &self,
        channel_index: usize,
    ) -> Result<MixerCalibrationProgress, String> {
        if !*self.serial_connected.read().await {
            return Err("serial connection is required for calibration".to_string());
        }

        let mut guard = self
            .mixer_calibration_session
            .lock()
            .map_err(|_| "failed to lock calibration state".to_string())?;
        *guard = Some(MixerCalibrationSession {
            target: MixerCalibrationTarget::Single(channel_index),
            stage: MixerCalibrationStage::Min,
            capturing: true,
            samples: HashMap::from([(channel_index, MixerCalibrationSamples::default())]),
        });
        Ok(MixerCalibrationProgress {
            channel_index,
            stage: MixerCalibrationStage::Min,
            min_samples: 0,
            max_samples: 0,
        })
    }

    pub async fn start_all_mixer_calibration(&self) -> Result<(), String> {
        if !*self.serial_connected.read().await {
            return Err("serial connection is required for calibration".to_string());
        }

        let mut guard = self
            .mixer_calibration_session
            .lock()
            .map_err(|_| "failed to lock calibration state".to_string())?;
        *guard = Some(MixerCalibrationSession {
            target: MixerCalibrationTarget::All,
            stage: MixerCalibrationStage::Min,
            capturing: true,
            samples: HashMap::new(),
        });
        Ok(())
    }

    pub fn advance_mixer_calibration_stage(&self) -> Result<MixerCalibrationProgress, String> {
        let mut guard = self
            .mixer_calibration_session
            .lock()
            .map_err(|_| "failed to lock calibration state".to_string())?;
        let session = guard
            .as_mut()
            .ok_or_else(|| "no calibration session in progress".to_string())?;
        if session.stage == MixerCalibrationStage::Max {
            return Err("calibration is already in max-capture stage".to_string());
        }

        session.stage = MixerCalibrationStage::Max;
        session.capturing = true;
        let channel_index = match session.target {
            MixerCalibrationTarget::Single(channel_index) => channel_index,
            MixerCalibrationTarget::All => 0,
        };
        Ok(MixerCalibrationProgress {
            channel_index,
            stage: session.stage,
            min_samples: session
                .samples
                .get(&channel_index)
                .map(|samples| samples.min_samples.len())
                .unwrap_or_default(),
            max_samples: session
                .samples
                .get(&channel_index)
                .map(|samples| samples.max_samples.len())
                .unwrap_or_default(),
        })
    }

    pub fn pause_mixer_calibration_capture(&self) -> Result<MixerCalibrationProgress, String> {
        let mut guard = self
            .mixer_calibration_session
            .lock()
            .map_err(|_| "failed to lock calibration state".to_string())?;
        let session = guard
            .as_mut()
            .ok_or_else(|| "no calibration session in progress".to_string())?;

        session.capturing = false;
        let channel_index = match session.target {
            MixerCalibrationTarget::Single(channel_index) => channel_index,
            MixerCalibrationTarget::All => 0,
        };
        Ok(MixerCalibrationProgress {
            channel_index,
            stage: session.stage,
            min_samples: session
                .samples
                .get(&channel_index)
                .map(|samples| samples.min_samples.len())
                .unwrap_or_default(),
            max_samples: session
                .samples
                .get(&channel_index)
                .map(|samples| samples.max_samples.len())
                .unwrap_or_default(),
        })
    }

    pub fn cancel_mixer_calibration(&self) {
        if let Ok(mut guard) = self.mixer_calibration_session.lock() {
            *guard = None;
        }
    }

    pub async fn complete_mixer_calibration(&self) -> Result<MixerCalibrationResult, String> {
        let (channel_index, samples) = {
            let mut guard = self
                .mixer_calibration_session
                .lock()
                .map_err(|_| "failed to lock calibration state".to_string())?;
            let session = guard
                .take()
                .ok_or_else(|| "no calibration session in progress".to_string())?;
            match session.target {
                MixerCalibrationTarget::Single(channel_index) => (channel_index, session.samples),
                MixerCalibrationTarget::All => {
                    return Err(
                        "all-channel calibration is in progress; use the batch completion command"
                            .to_string(),
                    );
                }
            }
        };

        let sample_set = samples
            .get(&channel_index)
            .ok_or_else(|| "missing calibration samples for channel".to_string())?;

        let result =
            calibrate_mixer(&sample_set.min_samples, &sample_set.max_samples).ok_or_else(|| {
                "not enough stable data captured; keep dial still for both 5-second steps"
                    .to_string()
            })?;

        let mut settings = self.settings.read().await.clone();
        if settings.serial.mixer_calibration.len() <= channel_index {
            settings
                .serial
                .mixer_calibration
                .resize(channel_index + 1, None);
        }
        settings.serial.mixer_calibration[channel_index] = Some(result.profile);
        self.save_settings(settings).await?;

        Ok(result)
    }

    pub async fn complete_all_mixer_calibration(
        &self,
    ) -> Result<MixerCalibrationBatchResult, String> {
        let sample_sets = {
            let mut guard = self
                .mixer_calibration_session
                .lock()
                .map_err(|_| "failed to lock calibration state".to_string())?;
            let session = guard
                .take()
                .ok_or_else(|| "no calibration session in progress".to_string())?;
            match session.target {
                MixerCalibrationTarget::All => session.samples,
                MixerCalibrationTarget::Single(_) => {
                    return Err("single-channel calibration is in progress; use the regular completion command".to_string());
                }
            }
        };

        if sample_sets.is_empty() {
            return Err("no calibration samples captured".to_string());
        }

        let mut sorted_samples = sample_sets.into_iter().collect::<Vec<_>>();
        sorted_samples.sort_by_key(|(channel_index, _)| *channel_index);

        let mut results = Vec::with_capacity(sorted_samples.len());
        for (channel_index, sample_set) in sorted_samples {
            let result = calibrate_mixer(&sample_set.min_samples, &sample_set.max_samples).ok_or_else(|| {
                format!(
                    "not enough stable data captured for mixer {}; keep every dial still for both 5-second steps",
                    channel_index + 1
                )
            })?;
            results.push(MixerCalibrationBatchEntry {
                channel_index,
                result,
            });
        }

        let mut settings = self.settings.read().await.clone();
        let highest_channel_index = results
            .iter()
            .map(|entry| entry.channel_index)
            .max()
            .unwrap_or_default();
        if settings.serial.mixer_calibration.len() <= highest_channel_index {
            settings
                .serial
                .mixer_calibration
                .resize(highest_channel_index + 1, None);
        }
        for entry in &results {
            settings.serial.mixer_calibration[entry.channel_index] = Some(entry.result.profile);
        }
        self.save_settings(settings).await?;

        Ok(MixerCalibrationBatchResult { results })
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
        let mut pending_target_states = HashMap::new();
        for target in targets {
            merge_target_state(&mut pending_target_states, target, level, muted);
        }
        self.apply_pending_target_states_if_changed(pending_target_states, &mapped, &excluded)
            .await?;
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
            settings
                .slider_targets
                .resize(channel_index + 1, Vec::new());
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
        if !should_hide_main_window_on_start(launched_from_autostart, settings.start_hidden_on_boot)
        {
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
                *self.serial_error.write().await = None;
            }
            HardwareEvent::Disconnected(ConnectionKind::Serial, reason) => {
                *self.serial_connected.write().await = false;
                let hint = if reason.to_lowercase().contains("access is denied")
                    || reason.to_lowercase().contains("permission denied")
                {
                    format!("{reason}. Close other applications using the COM port, such as Arduino IDE or Serial Monitor, and try again.")
                } else {
                    reason
                };
                *self.serial_error.write().await = Some(hint);
            }
            HardwareEvent::Frame(frame) => {
                let _ = self.apply_frame(frame).await;
                if !self.realtime_status_updates.load(Ordering::Relaxed) {
                    return;
                }
                if !self.should_emit_frame_status().await {
                    return;
                }
            }
            HardwareEvent::ProtocolError(reason) => {
                *self.serial_error.write().await = Some(reason);
            }
        }

        self.emit_runtime_update().await;
    }

    async fn apply_frame(&self, frame: crate::domain::protocol::ParsedFrame) -> Result<(), String> {
        let settings = self.settings.read().await.clone();
        let mapped = mapped_process_targets(&settings);
        let excluded = excluded_processes(&settings);
        let mut pending_target_states: HashMap<AudioApplyKey, PendingTargetState> = HashMap::new();

        let mut channels = self.channels.write().await;
        if channels.len() < frame.sliders.len() {
            for idx in channels.len()..frame.sliders.len() {
                channels.push(ChannelRuntimeState::new(idx));
            }
        }

        self.button_states.write().await.clear();

        for (idx, reading) in frame.sliders.iter().enumerate() {
            let channel = &mut channels[idx];
            match reading {
                SliderReading::InlineMute => {
                    channel.is_inline_muted = true;
                }
                SliderReading::Level { normalized, .. } => {
                    channel.is_inline_muted = false;
                    self.record_mixer_calibration_sample(idx, *normalized);

                    let calibrated_level =
                        if let Some(Some(profile)) = settings.serial.mixer_calibration.get(idx) {
                            map_with_calibration(*normalized, profile, channel.linear_level)
                        } else {
                            normalized.clamp(0.0, 1.0)
                        };
                    channel.linear_level = calibrated_level;

                    let mut next_level = maybe_invert(calibrated_level, settings.invert_sliders);
                    next_level = maybe_exponential(
                        next_level,
                        settings.use_exponential_volume,
                        settings.exponential_volume_factor,
                    );
                    channel.smoothed_level = next_level;
                    channel.level = next_level;
                }
            }

            let effective_mute = channel.is_muted || channel.is_inline_muted;
            let targets = settings
                .slider_targets
                .get(idx)
                .cloned()
                .unwrap_or_default();
            for target in targets {
                merge_target_state(
                    &mut pending_target_states,
                    target,
                    channel.smoothed_level,
                    effective_mute,
                );
            }
        }

        self.apply_pending_target_states_if_changed(pending_target_states, &mapped, &excluded)
            .await?;

        Ok(())
    }

    async fn should_emit_frame_status(&self) -> bool {
        let now = Instant::now();
        let mut last_emit = self.last_frame_status_emit.lock().await;
        if last_emit
            .map(|last| now.duration_since(last) < Duration::from_millis(16))
            .unwrap_or(false)
        {
            return false;
        }

        *last_emit = Some(now);
        true
    }

    fn record_mixer_calibration_sample(&self, channel_index: usize, normalized: f32) {
        let Ok(mut guard) = self.mixer_calibration_session.lock() else {
            return;
        };
        let Some(session) = guard.as_mut() else {
            return;
        };
        if !session.capturing {
            return;
        }
        if let MixerCalibrationTarget::Single(target_channel_index) = session.target {
            if target_channel_index != channel_index {
                return;
            }
        }

        let sample = normalized.clamp(0.0, 1.0);
        let stage = session.stage;
        let samples = session.samples.entry(channel_index).or_default();
        match stage {
            MixerCalibrationStage::Min => {
                samples.min_samples.push(sample);
                if samples.min_samples.len() > 2_000 {
                    samples.min_samples.drain(0..200);
                }
            }
            MixerCalibrationStage::Max => {
                samples.max_samples.push(sample);
                if samples.max_samples.len() > 2_000 {
                    samples.max_samples.drain(0..200);
                }
            }
        }
    }

    async fn emit_runtime_update(&self) {
        let snapshot = self.status_snapshot().await;
        let _ = self.app.emit("runtime://status", &snapshot);
    }

    async fn apply_pending_target_states_if_changed(
        &self,
        pending_target_states: HashMap<AudioApplyKey, PendingTargetState>,
        mapped_processes: &HashSet<String>,
        excluded_from_unmapped: &HashSet<String>,
    ) -> Result<(), String> {
        let states_to_apply = {
            let cache = self.audio_apply_cache.lock().await;
            pending_target_states
                .into_values()
                .filter(|state| cache.should_apply(&state.target, state.level, state.muted))
                .collect::<Vec<_>>()
        };

        if states_to_apply.is_empty() {
            return Ok(());
        }

        for state in &states_to_apply {
            self.audio_service
                .apply_channel_targets(
                    std::slice::from_ref(&state.target),
                    state.level,
                    state.muted,
                    mapped_processes,
                    excluded_from_unmapped,
                )
                .map_err(|err| err.to_string())?;
        }

        self.record_applied_targets(&states_to_apply).await;
        Ok(())
    }

    async fn record_applied_targets(&self, states: &[PendingTargetState]) {
        let mut cache = self.audio_apply_cache.lock().await;
        for state in states {
            cache.record(&state.target, state.level, state.muted);
        }
    }

    async fn watch_process_target_restarts(&self) {
        let mut previous_running_processes = HashSet::new();

        loop {
            let settings = self.settings.read().await.clone();
            if !has_process_targets(&settings) {
                previous_running_processes.clear();
                tokio::time::sleep(PROCESS_TARGET_WATCH_IDLE_INTERVAL).await;
                continue;
            }

            let running_processes = match self.audio_service.list_running_processes() {
                Ok(processes) => processes
                    .into_iter()
                    .map(|name| normalize_process_name_for_watch(&name))
                    .collect::<HashSet<_>>(),
                Err(err) => {
                    tauri_plugin_log::log::warn!("process watch list failed: {err}");
                    tokio::time::sleep(PROCESS_TARGET_WATCH_INTERVAL).await;
                    continue;
                }
            };

            if running_processes != previous_running_processes {
                previous_running_processes = running_processes;
                let pending = self.collect_process_pending_target_states(&settings).await;
                if !pending.is_empty() {
                    {
                        let mut cache = self.audio_apply_cache.lock().await;
                        for state in pending.values() {
                            cache.remove_target(&state.target);
                        }
                    }

                    let mapped = mapped_process_targets(&settings);
                    let excluded = excluded_processes(&settings);
                    if let Err(err) = self
                        .apply_pending_target_states_if_changed(pending, &mapped, &excluded)
                        .await
                    {
                        tauri_plugin_log::log::warn!(
                            "reapply process target volumes after process list change failed: {err}"
                        );
                    }
                }
            }

            tokio::time::sleep(PROCESS_TARGET_WATCH_INTERVAL).await;
        }
    }

    async fn collect_process_pending_target_states(
        &self,
        settings: &AppSettings,
    ) -> HashMap<AudioApplyKey, PendingTargetState> {
        let channels = self.channels.read().await.clone();
        let mut pending = HashMap::new();

        for channel in &channels {
            let Some(targets) = settings.slider_targets.get(channel.index) else {
                continue;
            };
            let level = channel.smoothed_level;
            let muted = channel.is_muted || channel.is_inline_muted;

            for target in targets
                .iter()
                .filter(|target| target.kind == AudioTargetKind::Process)
                .cloned()
            {
                merge_target_state(&mut pending, target, level, muted);
            }
        }

        pending
    }
}

fn resolve_serial_port(
    configured_port: Option<String>,
    available_ports: &[String],
) -> Result<String, String> {
    match configured_port {
        Some(port) if available_ports.iter().any(|current| current == &port) => Ok(port),
        Some(missing_port) => Err(format!(
            "selected serial port `{missing_port}` is not available; detected ports: {}",
            if available_ports.is_empty() {
                "<none>".to_string()
            } else {
                available_ports.join(", ")
            }
        )),
        None if available_ports.len() == 1 => Ok(available_ports[0].clone()),
        None => Err(format!(
            "missing serial port; detected ports: {}",
            if available_ports.is_empty() {
                "<none>".to_string()
            } else {
                available_ports.join(", ")
            }
        )),
    }
}

fn should_hide_main_window_on_start(
    launched_from_autostart: bool,
    start_hidden_on_boot: bool,
) -> bool {
    launched_from_autostart && start_hidden_on_boot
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

fn has_process_targets(settings: &AppSettings) -> bool {
    settings
        .slider_targets
        .iter()
        .flat_map(|targets| targets.iter())
        .any(|target| target.kind == AudioTargetKind::Process)
}

fn audio_apply_key(target: &AudioTarget) -> AudioApplyKey {
    AudioApplyKey {
        kind: target.kind,
        name: target.name.trim().to_ascii_lowercase(),
    }
}

fn merge_target_state(
    pending_target_states: &mut HashMap<AudioApplyKey, PendingTargetState>,
    target: AudioTarget,
    level: f32,
    muted: bool,
) {
    let key = audio_apply_key(&target);
    let normalized_level = level.clamp(0.0, 1.0);

    if let Some(current) = pending_target_states.get_mut(&key) {
        current.level = current.level.max(normalized_level);
        current.muted = current.muted && muted;
        return;
    }

    pending_target_states.insert(
        key,
        PendingTargetState {
            target,
            level: normalized_level,
            muted,
        },
    );
}

fn normalize_process_name_for_watch(name: &str) -> String {
    name.trim()
        .to_ascii_lowercase()
        .trim_end_matches(".exe")
        .to_string()
}

fn icon_letter_for_process(process_name: &str) -> String {
    process_name
        .chars()
        .find(|ch| ch.is_ascii_alphanumeric())
        .map(|ch| ch.to_ascii_uppercase().to_string())
        .unwrap_or_else(|| "?".to_string())
}

#[cfg(windows)]
fn build_process_catalog_items(_raw_processes: Vec<String>) -> Vec<ProcessCatalogItem> {
    use std::collections::BTreeMap;

    let windows = list_main_window_processes();
    let mut seen = std::collections::BTreeSet::new();
    let mut icon_cache = BTreeMap::new();
    let mut items = Vec::new();

    for window in windows {
        if should_exclude_process_target(&window.process_name) {
            continue;
        }

        let key = window.process_name.to_ascii_lowercase();
        if seen.insert(key) {
            let icon_data_url = icon_cache
                .entry(window.process_path.clone())
                .or_insert_with(|| process_icon_data_url(&window.process_path))
                .clone();
            items.push(ProcessCatalogItem {
                process_name: window.process_name.clone(),
                window_title: window.window_title,
                icon_letter: icon_letter_for_process(&window.process_name),
                icon_data_url,
            });
        }
    }

    items
}

#[cfg(not(windows))]
fn build_process_catalog_items(raw_processes: Vec<String>) -> Vec<ProcessCatalogItem> {
    raw_processes
        .into_iter()
        .map(|process_name| ProcessCatalogItem {
            window_title: process_name.clone(),
            icon_letter: icon_letter_for_process(&process_name),
            icon_data_url: None,
            process_name,
        })
        .collect()
}

#[cfg(windows)]
#[derive(Debug, Clone)]
struct MainWindowProcess {
    process_name: String,
    process_path: String,
    window_title: String,
}

#[cfg(windows)]
fn list_main_window_processes() -> Vec<MainWindowProcess> {
    use std::path::Path;
    use windows::core::{BOOL, PWSTR};
    use windows::Win32::Foundation::{HWND, LPARAM};
    use windows::Win32::Graphics::Dwm::{DwmGetWindowAttribute, DWMWA_CLOAKED};
    use windows::Win32::System::Threading::{
        OpenProcess, QueryFullProcessImageNameW, PROCESS_NAME_WIN32,
        PROCESS_QUERY_LIMITED_INFORMATION,
    };
    use windows::Win32::UI::WindowsAndMessaging::{
        EnumWindows, GetAncestor, GetWindow, GetWindowLongPtrW, GetWindowTextLengthW,
        GetWindowTextW, GetWindowThreadProcessId, IsWindowVisible, GA_ROOT, GWL_EXSTYLE, GW_OWNER,
        WS_EX_TOOLWINDOW,
    };

    fn process_path_from_pid(pid: u32) -> Option<String> {
        let handle = unsafe { OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, false, pid).ok()? };
        let mut size = 1024u32;
        let mut path_buf = vec![0u16; size as usize];
        let ok = unsafe {
            QueryFullProcessImageNameW(
                handle,
                PROCESS_NAME_WIN32,
                PWSTR(path_buf.as_mut_ptr()),
                &mut size,
            )
            .is_ok()
        };
        let _ = unsafe { windows::Win32::Foundation::CloseHandle(handle) };
        if !ok || size == 0 {
            return None;
        }
        Some(String::from_utf16_lossy(&path_buf[..size as usize]))
    }

    unsafe fn is_taskbar_window(hwnd: HWND) -> bool {
        if !IsWindowVisible(hwnd).as_bool() {
            return false;
        }
        if GetAncestor(hwnd, GA_ROOT) != hwnd {
            return false;
        }
        if GetWindow(hwnd, GW_OWNER).is_ok() {
            return false;
        }
        let ex_style = GetWindowLongPtrW(hwnd, GWL_EXSTYLE) as u32;
        if ex_style & WS_EX_TOOLWINDOW.0 != 0 {
            return false;
        }

        let mut cloaked = 0u32;
        if DwmGetWindowAttribute(
            hwnd,
            DWMWA_CLOAKED,
            (&mut cloaked as *mut u32).cast(),
            std::mem::size_of::<u32>() as u32,
        )
        .is_ok()
            && cloaked != 0
        {
            return false;
        }

        true
    }

    unsafe extern "system" fn enum_window(hwnd: HWND, lparam: LPARAM) -> BOOL {
        let entries = &mut *(lparam.0 as *mut Vec<MainWindowProcess>);
        if !is_taskbar_window(hwnd) {
            return BOOL(1);
        }

        let len = unsafe { GetWindowTextLengthW(hwnd) };
        if len <= 0 {
            return BOOL(1);
        }

        let mut buffer = vec![0u16; len as usize + 1];
        let written = unsafe { GetWindowTextW(hwnd, &mut buffer) };
        if written <= 0 {
            return BOOL(1);
        }
        let title = String::from_utf16_lossy(&buffer[..written as usize])
            .trim()
            .to_string();
        if title.is_empty() {
            return BOOL(1);
        }

        let mut pid = 0u32;
        unsafe { GetWindowThreadProcessId(hwnd, Some(&mut pid)) };
        if pid == 0 {
            return BOOL(1);
        }
        if pid == std::process::id() {
            return BOOL(1);
        }

        let Some(process_path) = process_path_from_pid(pid) else {
            return BOOL(1);
        };
        let process_name = {
            let Some(file_name) = Path::new(&process_path).file_name() else {
                return BOOL(1);
            };
            file_name.to_string_lossy().to_string()
        };

        entries.push(MainWindowProcess {
            process_name,
            process_path,
            window_title: title,
        });
        BOOL(1)
    }

    let mut entries = Vec::new();
    unsafe {
        let _ = EnumWindows(
            Some(enum_window),
            LPARAM((&mut entries as *mut Vec<MainWindowProcess>) as isize),
        );
    }
    entries
}

#[cfg(windows)]
fn should_exclude_process_target(process_name: &str) -> bool {
    normalize_process_name_for_watch(process_name).contains("deejui")
}

#[cfg(windows)]
fn process_icon_data_url(process_path: &str) -> Option<String> {
    use base64::engine::general_purpose::STANDARD;
    use base64::Engine;
    use image::imageops::FilterType;
    use image::{ImageBuffer, ImageEncoder, Rgba};
    use std::ffi::OsStr;
    use std::os::windows::ffi::OsStrExt;
    use windows::core::PCWSTR;
    use windows::Win32::Foundation::HANDLE;
    use windows::Win32::Graphics::Gdi::{
        CreateCompatibleDC, CreateDIBSection, DeleteDC, DeleteObject, SelectObject, BITMAPINFO,
        BITMAPINFOHEADER, BI_RGB, DIB_RGB_COLORS, HGDIOBJ,
    };
    use windows::Win32::Storage::FileSystem::FILE_FLAGS_AND_ATTRIBUTES;
    use windows::Win32::UI::Shell::{SHGetFileInfoW, SHFILEINFOW, SHGFI_ICON};
    use windows::Win32::UI::WindowsAndMessaging::{DestroyIcon, DrawIconEx, DI_NORMAL};

    const ICON_CAPTURE_SIZE: i32 = 40;
    const ICON_OUTPUT_SIZE: u32 = 20;

    let wide_path = OsStr::new(process_path)
        .encode_wide()
        .chain(std::iter::once(0))
        .collect::<Vec<_>>();
    let mut file_info = SHFILEINFOW::default();
    let result = unsafe {
        SHGetFileInfoW(
            PCWSTR(wide_path.as_ptr()),
            FILE_FLAGS_AND_ATTRIBUTES(0),
            Some(&mut file_info),
            std::mem::size_of::<SHFILEINFOW>() as u32,
            SHGFI_ICON,
        )
    };
    if result == 0 || file_info.hIcon.0.is_null() {
        return None;
    }

    let bitmap_info = BITMAPINFO {
        bmiHeader: BITMAPINFOHEADER {
            biSize: std::mem::size_of::<BITMAPINFOHEADER>() as u32,
            biWidth: ICON_CAPTURE_SIZE,
            biHeight: -ICON_CAPTURE_SIZE,
            biPlanes: 1,
            biBitCount: 32,
            biCompression: BI_RGB.0,
            ..Default::default()
        },
        ..Default::default()
    };
    let mut bits = std::ptr::null_mut();
    let hdc = unsafe { CreateCompatibleDC(None) };
    if hdc.0.is_null() {
        let _ = unsafe { DestroyIcon(file_info.hIcon) };
        return None;
    }

    let bitmap = match unsafe {
        CreateDIBSection(
            Some(hdc),
            &bitmap_info,
            DIB_RGB_COLORS,
            &mut bits,
            None::<HANDLE>,
            0,
        )
    } {
        Ok(bitmap) => bitmap,
        Err(_) => {
            unsafe {
                let _ = DeleteDC(hdc);
                let _ = DestroyIcon(file_info.hIcon);
            }
            return None;
        }
    };

    let old_object = unsafe { SelectObject(hdc, HGDIOBJ(bitmap.0)) };
    let drawn = unsafe {
        DrawIconEx(
            hdc,
            0,
            0,
            file_info.hIcon,
            ICON_CAPTURE_SIZE,
            ICON_CAPTURE_SIZE,
            0,
            None,
            DI_NORMAL,
        )
        .is_ok()
    };

    let pixel_count = (ICON_CAPTURE_SIZE * ICON_CAPTURE_SIZE) as usize;
    let bgra = if drawn && !bits.is_null() {
        unsafe { std::slice::from_raw_parts(bits as *const u8, pixel_count * 4) }
            .chunks_exact(4)
            .flat_map(|pixel| [pixel[2], pixel[1], pixel[0], pixel[3]])
            .collect::<Vec<_>>()
    } else {
        Vec::new()
    };

    unsafe {
        if !old_object.0.is_null() {
            let _ = SelectObject(hdc, old_object);
        }
        let _ = DeleteObject(HGDIOBJ(bitmap.0));
        let _ = DeleteDC(hdc);
        let _ = DestroyIcon(file_info.hIcon);
    }

    if bgra.is_empty() {
        return None;
    }

    let image = ImageBuffer::<Rgba<u8>, _>::from_raw(
        ICON_CAPTURE_SIZE as u32,
        ICON_CAPTURE_SIZE as u32,
        bgra,
    )?;
    let smoothed = image::imageops::resize(
        &image,
        ICON_OUTPUT_SIZE,
        ICON_OUTPUT_SIZE,
        FilterType::Triangle,
    );
    let mut png = Vec::new();
    let encoder = image::codecs::png::PngEncoder::new(&mut png);
    if encoder
        .write_image(
            smoothed.as_raw(),
            ICON_OUTPUT_SIZE,
            ICON_OUTPUT_SIZE,
            image::ExtendedColorType::Rgba8,
        )
        .is_err()
    {
        return None;
    }

    Some(format!("data:image/png;base64,{}", STANDARD.encode(png)))
}

pub fn parse_button_value_mode(value: &str) -> ButtonValueMode {
    match value {
        "legacy_binary" => ButtonValueMode::LegacyBinary,
        "extended" => ButtonValueMode::Extended,
        _ => ButtonValueMode::Auto,
    }
}

#[cfg(test)]
mod tests {
    use std::collections::HashMap;

    use crate::domain::models::{AudioTarget, AudioTargetKind};

    use super::{
        audio_apply_key, icon_letter_for_process, merge_target_state, resolve_serial_port,
        should_hide_main_window_on_start, AudioApplyCache,
    };

    #[test]
    fn icon_letter_uses_first_alnum_char() {
        assert_eq!(icon_letter_for_process("brave.exe"), "B");
        assert_eq!(icon_letter_for_process("_spotify"), "S");
    }

    #[cfg(windows)]
    #[test]
    fn excludes_deejui_process_from_target_list() {
        assert!(super::should_exclude_process_target("deejui-app.exe"));
        assert!(!super::should_exclude_process_target("spotify.exe"));
    }

    #[test]
    fn audio_apply_cache_suppresses_tiny_level_changes() {
        let mut cache = AudioApplyCache::default();
        let target = AudioTarget {
            kind: AudioTargetKind::Process,
            name: "Spotify.exe".to_string(),
        };

        assert!(cache.should_apply(&target, 0.5, false));
        cache.record(&target, 0.5, false);
        assert!(!cache.should_apply(&target, 0.502, false));
        assert!(cache.should_apply(&target, 0.51, false));
        assert!(cache.should_apply(&target, 0.502, true));
    }

    #[test]
    fn audio_apply_key_normalizes_process_names() {
        let left = AudioTarget {
            kind: AudioTargetKind::Process,
            name: "Spotify.exe".to_string(),
        };
        let right = AudioTarget {
            kind: AudioTargetKind::Process,
            name: " spotify.EXE ".to_string(),
        };

        assert_eq!(audio_apply_key(&left), audio_apply_key(&right));
    }

    #[test]
    fn merge_target_state_deduplicates_and_combines_duplicate_targets() {
        let target = AudioTarget {
            kind: AudioTargetKind::Process,
            name: "Discord.exe".to_string(),
        };
        let mut pending = HashMap::new();

        merge_target_state(&mut pending, target.clone(), 0.35, false);
        merge_target_state(&mut pending, target, 0.8, true);

        let merged = pending
            .values()
            .next()
            .expect("target should be present after merge");
        assert_eq!(pending.len(), 1);
        assert!((merged.level - 0.8).abs() < f32::EPSILON);
        assert!(!merged.muted);
    }

    #[test]
    fn resolves_selected_port_when_available() {
        let ports = vec!["COM7".to_string(), "COM8".to_string()];

        let resolved = resolve_serial_port(Some("COM8".to_string()), &ports)
            .expect("selected port should resolve");

        assert_eq!(resolved, "COM8");
    }

    #[test]
    fn rejects_falling_back_to_other_port_when_selection_is_missing() {
        let ports = vec!["COM9".to_string()];

        let err = resolve_serial_port(Some("COM7".to_string()), &ports)
            .expect_err("missing selected port must not auto-switch");

        assert!(err.contains("selected serial port `COM7` is not available"));
        assert!(err.contains("COM9"));
    }

    #[test]
    fn allows_single_available_port_only_when_nothing_is_selected() {
        let ports = vec!["COM4".to_string()];

        let resolved = resolve_serial_port(None, &ports).expect("single port should resolve");

        assert_eq!(resolved, "COM4");
    }

    #[test]
    fn hides_window_only_for_autostart_launches_when_requested() {
        assert!(should_hide_main_window_on_start(true, true));
        assert!(!should_hide_main_window_on_start(false, true));
        assert!(!should_hide_main_window_on_start(true, false));
        assert!(!should_hide_main_window_on_start(false, false));
    }
}
