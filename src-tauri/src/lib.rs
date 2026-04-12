pub mod audio;
pub mod connection;
pub mod domain;
pub mod persistence;

use std::sync::Mutex;

use tauri::Manager;
use tauri_plugin_autostart::MacosLauncher;

use crate::domain::models::{AppSettings, ProfileCollection};
use crate::domain::profiles::ProfileManager;
use crate::persistence::AppPersistence;

#[derive(Debug)]
struct AppBootstrapState {
    persistence: AppPersistence,
    profile_manager: Mutex<ProfileManager>,
}

#[tauri::command]
fn backend_health() -> String {
    "ok".to_string()
}

#[tauri::command]
fn get_bootstrap_snapshot(state: tauri::State<'_, AppBootstrapState>) -> Result<BootstrapSnapshot, String> {
    let active_name = state
        .profile_manager
        .lock()
        .map_err(|_| "profile manager lock poisoned".to_string())?
        .collection()
        .active_profile_name
        .clone();

    Ok(BootstrapSnapshot {
        data_dir: state.persistence.root().display().to_string(),
        active_profile: active_name,
    })
}

#[derive(Debug, Clone, serde::Serialize)]
#[serde(rename_all = "camelCase")]
struct BootstrapSnapshot {
    data_dir: String,
    active_profile: String,
}

fn load_profile_manager(persistence: &AppPersistence) -> ProfileManager {
    let loaded_profiles = persistence
        .load_profiles()
        .unwrap_or_else(|_| ProfileCollection::default());
    let loaded_settings = persistence
        .load_settings()
        .unwrap_or_else(|_| AppSettings::default());

    let mut manager = ProfileManager::new(loaded_profiles);
    if let Some(profile) = manager.active_profile_mut() {
        profile.settings = loaded_settings;
    }
    manager
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(
            tauri_plugin_log::Builder::new()
                .level(tauri_plugin_log::log::LevelFilter::Info)
                .build(),
        )
        .plugin(tauri_plugin_store::Builder::default().build())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_autostart::init(
            MacosLauncher::LaunchAgent,
            Some(vec!["--autostart"]),
        ))
        .setup(|app| {
            let data_dir = app
                .path()
                .app_data_dir()
                .map_err(|err| anyhow::anyhow!("failed to resolve app data dir: {err}"))?;
            let persistence = AppPersistence::new(data_dir);
            let profile_manager = load_profile_manager(&persistence);
            app.manage(AppBootstrapState {
                persistence,
                profile_manager: Mutex::new(profile_manager),
            });
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![backend_health, get_bootstrap_snapshot])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
