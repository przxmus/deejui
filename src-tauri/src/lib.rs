pub mod audio;
pub mod connection;
pub mod domain;
pub mod persistence;
pub mod runtime;

use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;
use tauri::menu::{Menu, MenuItem};
use tauri::tray::TrayIconBuilder;
use tauri::tray::{MouseButton, MouseButtonState, TrayIconEvent};
use tauri::{AppHandle, Manager, RunEvent, Runtime, WebviewUrl, WebviewWindowBuilder, WindowEvent};
use tauri_plugin_autostart::MacosLauncher;

use crate::domain::calibration::MixerCalibrationResult;
use crate::domain::models::{AppSettings, AudioTarget, ProfileCollection};
use crate::domain::profiles::ProfileManager;
use crate::persistence::AppPersistence;
use crate::runtime::{
    AudioTargetCatalog, BootstrapState, MixerCalibrationBatchResult, MixerCalibrationProgress,
    RuntimeState, RuntimeStatusSnapshot,
};

type DesktopRuntimeState = RuntimeState<tauri::Wry>;

struct SharedAppState {
    runtime: Arc<DesktopRuntimeState>,
    allow_exit: AtomicBool,
    main_window_ready: AtomicBool,
    main_window_creating: AtomicBool,
}

#[tauri::command]
async fn cmd_bootstrap(state: tauri::State<'_, SharedAppState>) -> Result<BootstrapState, String> {
    Ok(state.runtime.bootstrap_state().await)
}

#[tauri::command]
async fn cmd_status(
    state: tauri::State<'_, SharedAppState>,
) -> Result<RuntimeStatusSnapshot, String> {
    Ok(state.runtime.status_snapshot().await)
}

#[tauri::command]
async fn cmd_save_settings(
    state: tauri::State<'_, SharedAppState>,
    settings: AppSettings,
) -> Result<(), String> {
    state.runtime.save_settings(settings).await
}

#[tauri::command]
async fn cmd_switch_profile(
    state: tauri::State<'_, SharedAppState>,
    profile_name: String,
) -> Result<(), String> {
    state.runtime.switch_profile(&profile_name).await
}

#[tauri::command]
async fn cmd_create_profile(
    state: tauri::State<'_, SharedAppState>,
    profile_name: String,
    copy_from_active: bool,
) -> Result<(), String> {
    state
        .runtime
        .create_profile(&profile_name, copy_from_active)
        .await
}

#[tauri::command]
async fn cmd_delete_profile(
    state: tauri::State<'_, SharedAppState>,
    profile_name: String,
) -> Result<(), String> {
    state.runtime.delete_profile(&profile_name).await
}

#[tauri::command]
async fn cmd_rename_profile(
    state: tauri::State<'_, SharedAppState>,
    old_name: String,
    new_name: String,
) -> Result<(), String> {
    state.runtime.rename_profile(&old_name, &new_name).await
}

#[tauri::command]
async fn cmd_list_serial_ports(
    state: tauri::State<'_, SharedAppState>,
) -> Result<Vec<String>, String> {
    state.runtime.list_serial_ports().await
}

#[tauri::command]
async fn cmd_connect_serial(state: tauri::State<'_, SharedAppState>) -> Result<(), String> {
    state.runtime.connect_serial().await
}

#[tauri::command]
async fn cmd_disconnect_serial(state: tauri::State<'_, SharedAppState>) -> Result<(), String> {
    state.runtime.disconnect_serial().await;
    Ok(())
}

#[tauri::command]
async fn cmd_set_realtime_status_updates(
    state: tauri::State<'_, SharedAppState>,
    enabled: bool,
) -> Result<(), String> {
    state.runtime.set_realtime_status_updates(enabled).await;
    Ok(())
}

#[tauri::command]
async fn cmd_list_audio_target_catalog(
    state: tauri::State<'_, SharedAppState>,
) -> Result<AudioTargetCatalog, String> {
    state.runtime.audio_target_catalog().await
}

#[tauri::command]
async fn cmd_set_channel_mute(
    state: tauri::State<'_, SharedAppState>,
    channel_index: usize,
    muted: bool,
) -> Result<(), String> {
    state.runtime.set_channel_mute(channel_index, muted).await
}

#[tauri::command]
async fn cmd_set_channel_targets(
    state: tauri::State<'_, SharedAppState>,
    channel_index: usize,
    targets: Vec<AudioTarget>,
) -> Result<(), String> {
    state
        .runtime
        .set_channel_targets(channel_index, targets)
        .await
}

#[tauri::command]
async fn cmd_apply_virtual_slider_values(
    state: tauri::State<'_, SharedAppState>,
    values: Vec<f32>,
) -> Result<(), String> {
    state.runtime.apply_virtual_slider_values(values).await
}

#[tauri::command]
async fn cmd_start_mixer_calibration(
    state: tauri::State<'_, SharedAppState>,
    channel_index: usize,
) -> Result<MixerCalibrationProgress, String> {
    state.runtime.start_mixer_calibration(channel_index).await
}

#[tauri::command]
async fn cmd_start_all_mixer_calibration(
    state: tauri::State<'_, SharedAppState>,
) -> Result<(), String> {
    state.runtime.start_all_mixer_calibration().await
}

#[tauri::command]
fn cmd_advance_mixer_calibration_stage(
    state: tauri::State<'_, SharedAppState>,
) -> Result<MixerCalibrationProgress, String> {
    state.runtime.advance_mixer_calibration_stage()
}

#[tauri::command]
fn cmd_pause_mixer_calibration_capture(
    state: tauri::State<'_, SharedAppState>,
) -> Result<MixerCalibrationProgress, String> {
    state.runtime.pause_mixer_calibration_capture()
}

#[tauri::command]
fn cmd_cancel_mixer_calibration(state: tauri::State<'_, SharedAppState>) -> Result<(), String> {
    state.runtime.cancel_mixer_calibration();
    Ok(())
}

#[tauri::command]
async fn cmd_complete_mixer_calibration(
    state: tauri::State<'_, SharedAppState>,
) -> Result<MixerCalibrationResult, String> {
    state.runtime.complete_mixer_calibration().await
}

#[tauri::command]
async fn cmd_complete_all_mixer_calibration(
    state: tauri::State<'_, SharedAppState>,
) -> Result<MixerCalibrationBatchResult, String> {
    state.runtime.complete_all_mixer_calibration().await
}

#[tauri::command]
fn cmd_show_main_window(app: tauri::AppHandle) -> Result<(), String> {
    ensure_main_window(&app).map_err(|err| err.to_string())?;
    Ok(())
}

#[tauri::command]
fn cmd_main_window_ready(
    app: tauri::AppHandle,
    state: tauri::State<'_, SharedAppState>,
) -> Result<(), String> {
    state.main_window_creating.store(false, Ordering::SeqCst);
    state.main_window_ready.store(true, Ordering::SeqCst);

    if let Some(window) = app.get_webview_window("main") {
        window.show().map_err(|err| err.to_string())?;
        window.set_focus().map_err(|err| err.to_string())?;
    }

    Ok(())
}

fn load_profile_manager(persistence: &AppPersistence) -> (ProfileManager, AppSettings) {
    let loaded_profiles = persistence
        .load_profiles()
        .unwrap_or_else(|_| ProfileCollection::default());
    let mut loaded_settings = persistence
        .load_settings()
        .unwrap_or_else(|_| AppSettings::default());
    loaded_settings.sanitize_serial_only();

    let mut manager = ProfileManager::new(loaded_profiles);
    if let Some(profile) = manager.active_profile_mut() {
        profile.settings = loaded_settings.clone();
        profile.settings.sanitize_serial_only();
    }
    (manager, loaded_settings)
}

fn ensure_main_window<R: Runtime>(app: &AppHandle<R>) -> tauri::Result<()> {
    if let Some(window) = app.get_webview_window("main") {
        let is_ready = app
            .try_state::<SharedAppState>()
            .map(|state| state.main_window_ready.load(Ordering::SeqCst))
            .unwrap_or(true);

        if is_ready {
            window.show()?;
            window.set_focus()?;
        }
        return Ok(());
    }

    if let Some(state) = app.try_state::<SharedAppState>() {
        if state.main_window_creating.swap(true, Ordering::SeqCst) {
            return Ok(());
        }
        state.main_window_ready.store(false, Ordering::SeqCst);
    }

    let window_result =
        WebviewWindowBuilder::new(app, "main", WebviewUrl::App("index.html".into()))
            .title("Deej UI")
            .inner_size(1440.0, 810.0)
            .min_inner_size(1152.0, 648.0)
            .visible(false)
            .build();

    if let Some(state) = app.try_state::<SharedAppState>() {
        state.main_window_creating.store(false, Ordering::SeqCst);
    }

    window_result?;
    Ok(())
}

fn create_tray<R: Runtime>(app: &AppHandle<R>) -> tauri::Result<()> {
    let open_item = MenuItem::with_id(app, "open", "Open Deej UI", true, None::<&str>)?;
    let quit_item = MenuItem::with_id(app, "quit", "Quit", true, None::<&str>)?;
    let menu = Menu::with_items(app, &[&open_item, &quit_item])?;

    let mut tray_builder = TrayIconBuilder::with_id("deejui-tray");
    if let Some(icon) = app.default_window_icon().cloned() {
        tray_builder = tray_builder.icon(icon);
    }

    tray_builder
        .menu(&menu)
        .tooltip("Deej UI")
        .show_menu_on_left_click(false)
        .on_menu_event(|app, event| match event.id().as_ref() {
            "open" => {
                let _ = ensure_main_window(app);
            }
            "quit" => {
                if let Some(state) = app.try_state::<SharedAppState>() {
                    state.allow_exit.store(true, Ordering::SeqCst);
                }
                app.exit(0)
            }
            _ => {}
        })
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click {
                button,
                button_state,
                ..
            } = event
            {
                if button == MouseButton::Left && button_state == MouseButtonState::Up {
                    let _ = ensure_main_window(&tray.app_handle());
                }
            }
        })
        .build(app)?;
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let app = tauri::Builder::default()
        .plugin(
            tauri_plugin_log::Builder::new()
                .level(tauri_plugin_log::log::LevelFilter::Info)
                .build(),
        )
        .plugin(tauri_plugin_store::Builder::default().build())
        .plugin(tauri_plugin_process::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_autostart::init(
            MacosLauncher::LaunchAgent,
            Some(vec!["--autostart"]),
        ))
        .setup(|app| {
            let app_handle = app.handle().clone();
            let data_dir = app
                .path()
                .app_data_dir()
                .map_err(|err| anyhow::anyhow!("failed to resolve app data dir: {err}"))?;
            let persistence = AppPersistence::new(data_dir);
            let (profile_manager, settings) = load_profile_manager(&persistence);
            let runtime = RuntimeState::new(
                app_handle.clone(),
                persistence,
                profile_manager,
                settings.clone(),
            );

            runtime.start_event_loop();
            let _ = runtime.sync_autostart(settings.start_on_boot);

            let launched_from_autostart = std::env::args().any(|arg| arg == "--autostart");
            tauri::async_runtime::block_on(
                runtime.apply_startup_visibility(launched_from_autostart),
            );

            app.manage(SharedAppState {
                runtime: Arc::clone(&runtime),
                allow_exit: AtomicBool::new(false),
                main_window_ready: AtomicBool::new(true),
                main_window_creating: AtomicBool::new(false),
            });

            if settings.serial.com_port.is_some() {
                let runtime_for_connect = Arc::clone(&runtime);
                tauri::async_runtime::spawn(async move {
                    if let Err(err) = runtime_for_connect.connect_serial().await {
                        tauri_plugin_log::log::warn!("initial serial auto-connect failed: {err}");
                    }
                });
            }

            create_tray(&app_handle)?;
            Ok(())
        })
        .on_window_event(|window, event| {
            if let WindowEvent::CloseRequested { api, .. } = event {
                api.prevent_close();
                if let Some(state) = window.app_handle().try_state::<SharedAppState>() {
                    state.main_window_ready.store(false, Ordering::SeqCst);
                    state.main_window_creating.store(false, Ordering::SeqCst);
                }
                let _ = window.destroy();
            }
        })
        .invoke_handler(tauri::generate_handler![
            cmd_bootstrap,
            cmd_status,
            cmd_save_settings,
            cmd_switch_profile,
            cmd_create_profile,
            cmd_delete_profile,
            cmd_rename_profile,
            cmd_list_serial_ports,
            cmd_list_audio_target_catalog,
            cmd_connect_serial,
            cmd_disconnect_serial,
            cmd_set_realtime_status_updates,
            cmd_set_channel_mute,
            cmd_set_channel_targets,
            cmd_apply_virtual_slider_values,
            cmd_start_mixer_calibration,
            cmd_start_all_mixer_calibration,
            cmd_advance_mixer_calibration_stage,
            cmd_pause_mixer_calibration_capture,
            cmd_cancel_mixer_calibration,
            cmd_complete_mixer_calibration,
            cmd_complete_all_mixer_calibration,
            cmd_show_main_window,
            cmd_main_window_ready
        ])
        .build(tauri::generate_context!())
        .expect("error while building tauri application");

    app.run(|app_handle, event| {
        if let RunEvent::ExitRequested { api, .. } = event {
            if let Some(state) = app_handle.try_state::<SharedAppState>() {
                if !state.allow_exit.load(Ordering::SeqCst) {
                    api.prevent_exit();
                }
            }
        }
    });
}
