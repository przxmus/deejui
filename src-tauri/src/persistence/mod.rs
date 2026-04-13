use std::fs;
use std::path::{Path, PathBuf};

use anyhow::{Context, Result};

use crate::domain::models::{AppSettings, ProfileCollection};

const SETTINGS_FILE: &str = "settings.json";
const PROFILES_FILE: &str = "profiles.json";

#[derive(Debug, Clone)]
pub struct AppPersistence {
    root: PathBuf,
}

impl AppPersistence {
    pub fn new(root: impl Into<PathBuf>) -> Self {
        Self { root: root.into() }
    }

    pub fn root(&self) -> &Path {
        &self.root
    }

    pub fn load_settings(&self) -> Result<AppSettings> {
        let path = self.root.join(SETTINGS_FILE);
        if !path.exists() {
            return Ok(AppSettings::default());
        }

        let raw = fs::read_to_string(&path)
            .with_context(|| format!("failed to read settings from {}", path.display()))?;
        let settings = serde_json::from_str::<AppSettings>(&raw)
            .with_context(|| format!("invalid settings json in {}", path.display()))?;
        Ok(settings)
    }

    pub fn save_settings(&self, settings: &AppSettings) -> Result<()> {
        self.ensure_root()?;
        let path = self.root.join(SETTINGS_FILE);
        let raw =
            serde_json::to_string_pretty(settings).context("failed to encode settings json")?;
        fs::write(&path, raw)
            .with_context(|| format!("failed to write settings to {}", path.display()))?;
        Ok(())
    }

    pub fn load_profiles(&self) -> Result<ProfileCollection> {
        let path = self.root.join(PROFILES_FILE);
        if !path.exists() {
            return Ok(ProfileCollection::default());
        }

        let raw = fs::read_to_string(&path)
            .with_context(|| format!("failed to read profiles from {}", path.display()))?;
        let profiles = serde_json::from_str::<ProfileCollection>(&raw)
            .with_context(|| format!("invalid profiles json in {}", path.display()))?;
        Ok(profiles)
    }

    pub fn save_profiles(&self, profiles: &ProfileCollection) -> Result<()> {
        self.ensure_root()?;
        let path = self.root.join(PROFILES_FILE);
        let raw =
            serde_json::to_string_pretty(profiles).context("failed to encode profiles json")?;
        fs::write(&path, raw)
            .with_context(|| format!("failed to write profiles to {}", path.display()))?;
        Ok(())
    }

    fn ensure_root(&self) -> Result<()> {
        fs::create_dir_all(&self.root)
            .with_context(|| format!("failed to create persistence root {}", self.root.display()))
    }
}

#[cfg(test)]
mod tests {
    use tempfile::tempdir;

    use crate::domain::models::{AppSettings, ProfileCollection};
    use crate::persistence::AppPersistence;

    #[test]
    fn returns_defaults_when_files_are_missing() {
        let dir = tempdir().expect("tempdir");
        let persistence = AppPersistence::new(dir.path());

        let settings = persistence.load_settings().expect("load settings");
        let profiles = persistence.load_profiles().expect("load profiles");

        assert_eq!(settings, AppSettings::default());
        assert_eq!(profiles, ProfileCollection::default());
    }

    #[test]
    fn saves_and_loads_settings_and_profiles() {
        let dir = tempdir().expect("tempdir");
        let persistence = AppPersistence::new(dir.path());

        let mut settings = AppSettings::default();
        settings.invert_sliders = true;
        settings.theme = "ocean".to_string();
        persistence.save_settings(&settings).expect("save settings");

        let mut profiles = ProfileCollection::default();
        profiles.active_profile_name = "Default".to_string();
        persistence.save_profiles(&profiles).expect("save profiles");

        let loaded_settings = persistence.load_settings().expect("load settings");
        let loaded_profiles = persistence.load_profiles().expect("load profiles");

        assert!(loaded_settings.invert_sliders);
        assert_eq!(loaded_settings.theme, "ocean");
        assert_eq!(loaded_profiles, profiles);
    }
}
