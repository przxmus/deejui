use std::time::{SystemTime, UNIX_EPOCH};

use crate::domain::models::{AppSettings, Profile, ProfileCollection};

#[derive(Debug, Clone)]
pub struct ProfileManager {
    collection: ProfileCollection,
}

impl ProfileManager {
    pub fn new(collection: ProfileCollection) -> Self {
        let mut manager = Self { collection };
        manager.ensure_default_profile();
        manager
    }

    pub fn collection(&self) -> &ProfileCollection {
        &self.collection
    }

    pub fn collection_mut(&mut self) -> &mut ProfileCollection {
        &mut self.collection
    }

    pub fn active_profile(&self) -> Option<&Profile> {
        self.collection
            .profiles
            .iter()
            .find(|profile| profile.name == self.collection.active_profile_name)
    }

    pub fn active_profile_mut(&mut self) -> Option<&mut Profile> {
        let active = self.collection.active_profile_name.clone();
        self.collection
            .profiles
            .iter_mut()
            .find(|profile| profile.name == active)
    }

    pub fn switch_to_profile(&mut self, name: &str) -> bool {
        if self
            .collection
            .profiles
            .iter()
            .any(|profile| profile.name == name)
        {
            self.collection.active_profile_name = name.to_string();
            true
        } else {
            false
        }
    }

    pub fn create_profile(&mut self, name: &str, copy_from_active: bool) -> bool {
        if name.trim().is_empty() {
            return false;
        }
        if self
            .collection
            .profiles
            .iter()
            .any(|profile| profile.name == name)
        {
            return false;
        }

        let now = timestamp_now();
        let settings = if copy_from_active {
            self.active_profile()
                .map(|profile| profile.settings.clone())
                .unwrap_or_default()
        } else {
            AppSettings::default()
        };

        self.collection.profiles.push(Profile {
            name: name.to_string(),
            settings,
            created_at: now.clone(),
            updated_at: now,
        });
        true
    }

    pub fn rename_profile(&mut self, old_name: &str, new_name: &str) -> bool {
        if new_name.trim().is_empty() || old_name == new_name {
            return false;
        }
        if self
            .collection
            .profiles
            .iter()
            .any(|profile| profile.name == new_name)
        {
            return false;
        }

        let Some(profile) = self
            .collection
            .profiles
            .iter_mut()
            .find(|profile| profile.name == old_name)
        else {
            return false;
        };

        profile.name = new_name.to_string();
        profile.updated_at = timestamp_now();
        if self.collection.active_profile_name == old_name {
            self.collection.active_profile_name = new_name.to_string();
        }
        true
    }

    pub fn delete_profile(&mut self, name: &str) -> bool {
        if self.collection.profiles.len() <= 1 {
            return false;
        }

        let Some(position) = self
            .collection
            .profiles
            .iter()
            .position(|profile| profile.name == name)
        else {
            return false;
        };

        self.collection.profiles.remove(position);

        if self.collection.active_profile_name == name {
            if let Some(first) = self.collection.profiles.first() {
                self.collection.active_profile_name = first.name.clone();
            }
        }
        true
    }

    pub fn update_active_settings(&mut self, settings: AppSettings) -> bool {
        if let Some(profile) = self.active_profile_mut() {
            profile.settings = settings;
            profile.updated_at = timestamp_now();
            return true;
        }
        false
    }

    fn ensure_default_profile(&mut self) {
        if self.collection.profiles.is_empty() {
            self.collection = ProfileCollection::default();
            return;
        }
        if self
            .collection
            .profiles
            .iter()
            .all(|profile| profile.name != self.collection.active_profile_name)
        {
            if let Some(first) = self.collection.profiles.first() {
                self.collection.active_profile_name = first.name.clone();
            }
        }
    }
}

fn timestamp_now() -> String {
    let seconds = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|duration| duration.as_secs())
        .unwrap_or_default();
    format!("unix:{seconds}")
}

#[cfg(test)]
mod tests {
    use crate::domain::models::ProfileCollection;
    use crate::domain::profiles::ProfileManager;

    #[test]
    fn creates_profile_with_copy() {
        let mut manager = ProfileManager::new(ProfileCollection::default());
        manager
            .active_profile_mut()
            .expect("default profile exists")
            .settings
            .invert_sliders = true;

        let created = manager.create_profile("Gaming", true);
        assert!(created);
        let gaming = manager
            .collection()
            .profiles
            .iter()
            .find(|profile| profile.name == "Gaming")
            .expect("created profile exists");
        assert!(gaming.settings.invert_sliders);
    }

    #[test]
    fn cannot_create_duplicate_or_empty_profiles() {
        let mut manager = ProfileManager::new(ProfileCollection::default());
        assert!(!manager.create_profile("", true));
        assert!(!manager.create_profile("Default", true));
    }

    #[test]
    fn switches_and_renames_profile() {
        let mut manager = ProfileManager::new(ProfileCollection::default());
        assert!(manager.create_profile("Streaming", false));
        assert!(manager.switch_to_profile("Streaming"));
        assert_eq!(manager.collection().active_profile_name, "Streaming");

        assert!(manager.rename_profile("Streaming", "Live"));
        assert_eq!(manager.collection().active_profile_name, "Live");
    }

    #[test]
    fn cannot_delete_last_profile() {
        let mut manager = ProfileManager::new(ProfileCollection::default());
        assert!(!manager.delete_profile("Default"));
    }

    #[test]
    fn delete_profile_reassigns_active() {
        let mut manager = ProfileManager::new(ProfileCollection::default());
        assert!(manager.create_profile("A", false));
        assert!(manager.create_profile("B", false));
        assert!(manager.switch_to_profile("B"));

        assert!(manager.delete_profile("B"));
        assert_ne!(manager.collection().active_profile_name, "B");
    }
}
