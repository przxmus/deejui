use std::collections::HashSet;
use std::sync::{Arc, Mutex};

use crate::audio::backend::{AudioBackend, AudioBackendResult, AudioDevice, MonitorDevice};
use crate::domain::models::ButtonAction;

#[derive(Debug, Clone, PartialEq)]
pub enum MockCall {
    Master(f32, bool),
    System(f32, bool),
    Process(String, f32, bool),
    Current(f32, bool),
    Unmapped(f32, bool, HashSet<String>, HashSet<String>),
    InputDevice(String, f32, bool),
    OutputDevice(String, f32, bool),
    Monitor(String, u32),
    Media(ButtonAction),
}

#[derive(Debug, Clone, Default)]
pub struct MockAudioBackend {
    calls: Arc<Mutex<Vec<MockCall>>>,
}

impl MockAudioBackend {
    pub fn calls(&self) -> Vec<MockCall> {
        self.calls.lock().expect("mock call lock").clone()
    }

    fn push(&self, call: MockCall) {
        self.calls.lock().expect("mock call lock").push(call);
    }
}

impl AudioBackend for MockAudioBackend {
    fn set_master_volume(&self, level: f32, muted: bool) -> AudioBackendResult<()> {
        self.push(MockCall::Master(level, muted));
        Ok(())
    }

    fn set_system_sounds_volume(&self, level: f32, muted: bool) -> AudioBackendResult<()> {
        self.push(MockCall::System(level, muted));
        Ok(())
    }

    fn set_process_volume(
        &self,
        process_name: &str,
        level: f32,
        muted: bool,
    ) -> AudioBackendResult<()> {
        self.push(MockCall::Process(process_name.to_string(), level, muted));
        Ok(())
    }

    fn set_current_process_volume(&self, level: f32, muted: bool) -> AudioBackendResult<()> {
        self.push(MockCall::Current(level, muted));
        Ok(())
    }

    fn set_unmapped_processes_volume(
        &self,
        level: f32,
        muted: bool,
        mapped_processes: &HashSet<String>,
        excluded_processes: &HashSet<String>,
    ) -> AudioBackendResult<()> {
        self.push(MockCall::Unmapped(
            level,
            muted,
            mapped_processes.clone(),
            excluded_processes.clone(),
        ));
        Ok(())
    }

    fn set_input_device_volume(
        &self,
        device_name: &str,
        level: f32,
        muted: bool,
    ) -> AudioBackendResult<()> {
        self.push(MockCall::InputDevice(device_name.to_string(), level, muted));
        Ok(())
    }

    fn set_output_device_volume(
        &self,
        device_name: &str,
        level: f32,
        muted: bool,
    ) -> AudioBackendResult<()> {
        self.push(MockCall::OutputDevice(
            device_name.to_string(),
            level,
            muted,
        ));
        Ok(())
    }

    fn list_running_processes(&self) -> AudioBackendResult<Vec<String>> {
        Ok(vec!["spotify.exe".to_string(), "discord.exe".to_string()])
    }

    fn list_input_devices(&self) -> AudioBackendResult<Vec<AudioDevice>> {
        Ok(vec![AudioDevice {
            id: "input-1".to_string(),
            name: "Microphone".to_string(),
        }])
    }

    fn list_output_devices(&self) -> AudioBackendResult<Vec<AudioDevice>> {
        Ok(vec![AudioDevice {
            id: "output-1".to_string(),
            name: "Headphones".to_string(),
        }])
    }

    fn list_monitors(&self) -> AudioBackendResult<Vec<MonitorDevice>> {
        Ok(vec![MonitorDevice {
            id: "monitor-1".to_string(),
            name: "Monitor 1".to_string(),
        }])
    }

    fn set_monitor_brightness(&self, monitor_id: &str, brightness: u32) -> AudioBackendResult<()> {
        self.push(MockCall::Monitor(monitor_id.to_string(), brightness));
        Ok(())
    }

    fn trigger_media_action(&self, action: ButtonAction) -> AudioBackendResult<()> {
        self.push(MockCall::Media(action));
        Ok(())
    }
}
