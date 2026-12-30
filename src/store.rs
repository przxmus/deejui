//! Where settings live on disk and how they get there safely.

use std::{
    fs, io,
    path::{Path, PathBuf},
};

use anyhow::{Context, Result};

use crate::domain::settings::Settings;

const APP_ID: &str = "dev.przxmus.deejui";
/// Points the app at another settings directory, for development and tests.
const DATA_DIR_ENV: &str = "DEEJUI_DATA_DIR";

#[derive(Debug, Clone)]
pub struct Store {
    file: PathBuf,
}

impl Store {
    pub fn open() -> Self {
        let root = data_dir_override().unwrap_or_else(|| env_dir("APPDATA").join(APP_ID));
        Self::at(&root)
    }

    fn at(root: &Path) -> Self {
        Self {
            file: root.join("settings.json"),
        }
    }

    /// Loads settings. An unreadable file is moved aside, not overwritten.
    pub fn load(&self) -> Settings {
        let mut settings = match fs::read_to_string(&self.file) {
            Ok(raw) => serde_json::from_str(&raw).unwrap_or_else(|err| {
                let backup = self.file.with_extension("broken.json");
                log::error!(
                    "settings.json is invalid ({err}); moved to {}",
                    backup.display()
                );
                let _ = fs::rename(&self.file, backup);
                Settings::default()
            }),
            Err(err) => {
                if err.kind() != io::ErrorKind::NotFound {
                    log::error!("cannot read settings.json: {err}");
                }
                Settings::default()
            }
        };
        settings.sanitize();
        settings
    }

    /// Writes to a temporary file first, so a crash or shutdown mid-write
    /// cannot leave a truncated settings file behind.
    pub fn save(&self, settings: &Settings) -> Result<()> {
        let raw = serde_json::to_vec_pretty(settings)?;
        let temp = self.file.with_extension("json.tmp");
        if let Some(dir) = self.file.parent() {
            fs::create_dir_all(dir).with_context(|| format!("create {}", dir.display()))?;
        }
        fs::write(&temp, raw).with_context(|| format!("write {}", temp.display()))?;
        fs::rename(&temp, &self.file).with_context(|| format!("replace {}", self.file.display()))
    }
}

pub fn data_dir_override() -> Option<PathBuf> {
    std::env::var_os(DATA_DIR_ENV)
        .filter(|dir| !dir.is_empty())
        .map(PathBuf::from)
}

pub fn log_dir() -> PathBuf {
    data_dir_override()
        .unwrap_or_else(|| env_dir("LOCALAPPDATA").join(APP_ID))
        .join("logs")
}

fn env_dir(name: &str) -> PathBuf {
    std::env::var_os(name).map_or_else(std::env::temp_dir, PathBuf::from)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn saves_and_loads() {
        let dir = tempfile::tempdir().unwrap();
        let store = Store::at(&dir.path().join("nested"));
        assert_eq!(store.load(), Settings::default());

        let settings = Settings {
            invert_sliders: true,
            ..Settings::default()
        };
        store.save(&settings).unwrap();
        store.save(&settings).unwrap();
        assert_eq!(store.load(), settings);
    }

    #[test]
    fn keeps_a_copy_of_a_broken_file() {
        let dir = tempfile::tempdir().unwrap();
        fs::write(dir.path().join("settings.json"), "{ oops").unwrap();
        assert_eq!(Store::at(dir.path()).load(), Settings::default());
        assert_eq!(
            fs::read_to_string(dir.path().join("settings.broken.json")).unwrap(),
            "{ oops"
        );
    }
}
