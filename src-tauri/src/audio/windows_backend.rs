#![cfg(windows)]

use std::collections::{BTreeSet, HashSet};
use std::path::Path;
use std::process::Command;

use windows::core::HRESULT;
use windows::core::{Error as WinError, Interface, PWSTR};
use windows::Win32::Devices::FunctionDiscovery::PKEY_Device_FriendlyName;
use windows::Win32::Foundation::{CloseHandle, HANDLE, RPC_E_CHANGED_MODE, S_OK};
use windows::Win32::Media::Audio::Endpoints::IAudioEndpointVolume;
use windows::Win32::Media::Audio::{
    eCapture, eMultimedia, eRender, IAudioSessionControl, IAudioSessionControl2,
    IAudioSessionManager2, IMMDevice, IMMDeviceCollection, IMMDeviceEnumerator, ISimpleAudioVolume,
    MMDeviceEnumerator, DEVICE_STATE_ACTIVE,
};
use windows::Win32::System::Com::StructuredStorage::PropVariantClear;
use windows::Win32::System::Com::{
    CoCreateInstance, CoInitializeEx, CoUninitialize, CLSCTX_ALL, COINIT_MULTITHREADED, STGM_READ,
};
use windows::Win32::System::Threading::{
    OpenProcess, QueryFullProcessImageNameW, PROCESS_NAME_WIN32, PROCESS_QUERY_LIMITED_INFORMATION,
};
use windows::Win32::System::Variant::VT_LPWSTR;
use windows::Win32::UI::Input::KeyboardAndMouse::{
    keybd_event, KEYEVENTF_EXTENDEDKEY, KEYEVENTF_KEYUP, VK_MEDIA_NEXT_TRACK, VK_MEDIA_PLAY_PAUSE,
    VK_MEDIA_PREV_TRACK, VK_MEDIA_STOP,
};
use windows::Win32::UI::WindowsAndMessaging::{GetForegroundWindow, GetWindowThreadProcessId};

use crate::audio::backend::{AudioBackend, AudioBackendError, AudioBackendResult, AudioDevice};
use crate::domain::models::ButtonAction;

#[cfg(windows)]
use std::os::windows::process::CommandExt;

#[cfg(windows)]
const CREATE_NO_WINDOW: u32 = 0x0800_0000;

#[derive(Debug, Default)]
pub struct WindowsAudioBackend;

impl WindowsAudioBackend {
    fn with_com_context<T>(
        &self,
        f: impl FnOnce() -> AudioBackendResult<T>,
    ) -> AudioBackendResult<T> {
        let _guard = ComGuard::new()?;
        f()
    }

    fn get_enumerator(&self) -> AudioBackendResult<IMMDeviceEnumerator> {
        unsafe {
            CoCreateInstance(&MMDeviceEnumerator, None, CLSCTX_ALL)
                .map_err(windows_error_to_backend)
        }
    }

    fn get_default_endpoint(&self, capture: bool) -> AudioBackendResult<IMMDevice> {
        let enumerator = self.get_enumerator()?;
        let flow = if capture { eCapture } else { eRender };
        unsafe {
            enumerator
                .GetDefaultAudioEndpoint(flow, eMultimedia)
                .map_err(windows_error_to_backend)
        }
    }

    fn get_device_collection(&self, capture: bool) -> AudioBackendResult<IMMDeviceCollection> {
        let enumerator = self.get_enumerator()?;
        let flow = if capture { eCapture } else { eRender };
        unsafe {
            enumerator
                .EnumAudioEndpoints(flow, DEVICE_STATE_ACTIVE)
                .map_err(windows_error_to_backend)
        }
    }

    fn endpoint_volume_for_device(
        &self,
        device: &IMMDevice,
    ) -> AudioBackendResult<IAudioEndpointVolume> {
        unsafe {
            device
                .Activate(CLSCTX_ALL, None)
                .map_err(windows_error_to_backend)
        }
    }

    fn set_endpoint_volume(
        &self,
        device: &IMMDevice,
        level: f32,
        muted: bool,
    ) -> AudioBackendResult<()> {
        let endpoint = self.endpoint_volume_for_device(device)?;
        let should_mute = should_mute(level, muted);
        unsafe {
            endpoint
                .SetMute(should_mute, std::ptr::null())
                .map_err(windows_error_to_backend)?;
            if !should_mute {
                endpoint
                    .SetMasterVolumeLevelScalar(level.clamp(0.0, 1.0), std::ptr::null())
                    .map_err(windows_error_to_backend)?;
            }
        }
        Ok(())
    }

    fn find_endpoint_by_name_contains(
        &self,
        requested_name: &str,
        capture: bool,
    ) -> AudioBackendResult<Option<IMMDevice>> {
        let collection = self.get_device_collection(capture)?;
        let requested = requested_name.to_lowercase();

        let count = unsafe { collection.GetCount().map_err(windows_error_to_backend)? };
        for idx in 0..count {
            let device = unsafe { collection.Item(idx).map_err(windows_error_to_backend)? };
            let id = self.device_id(&device)?;
            let name = device_friendly_name(&device).unwrap_or_else(|| id.clone());
            if id.to_lowercase().contains(&requested) || name.to_lowercase().contains(&requested) {
                return Ok(Some(device));
            }
        }

        Ok(None)
    }

    fn device_id(&self, device: &IMMDevice) -> AudioBackendResult<String> {
        let raw_id = unsafe { device.GetId().map_err(windows_error_to_backend)? };
        pwstr_to_string(raw_id)
    }

    fn set_session_volume(
        simple: &ISimpleAudioVolume,
        level: f32,
        muted: bool,
    ) -> AudioBackendResult<()> {
        let should_mute = should_mute(level, muted);
        unsafe {
            simple
                .SetMute(should_mute, std::ptr::null())
                .map_err(windows_error_to_backend)?;
            if !should_mute {
                simple
                    .SetMasterVolume(level.clamp(0.0, 1.0), std::ptr::null())
                    .map_err(windows_error_to_backend)?;
            }
        }
        Ok(())
    }

    fn for_each_render_session(
        &self,
        mut f: impl FnMut(String, bool, &ISimpleAudioVolume) -> AudioBackendResult<()>,
    ) -> AudioBackendResult<()> {
        let endpoint = self.get_default_endpoint(false)?;
        let session_manager: IAudioSessionManager2 = unsafe {
            endpoint
                .Activate(CLSCTX_ALL, None)
                .map_err(windows_error_to_backend)?
        };
        let sessions = unsafe {
            session_manager
                .GetSessionEnumerator()
                .map_err(windows_error_to_backend)?
        };
        let count = unsafe { sessions.GetCount().map_err(windows_error_to_backend)? };

        for idx in 0..count {
            let control: IAudioSessionControl =
                unsafe { sessions.GetSession(idx).map_err(windows_error_to_backend)? };
            let control2: IAudioSessionControl2 =
                control.cast().map_err(windows_error_to_backend)?;
            let simple: ISimpleAudioVolume = control2.cast().map_err(windows_error_to_backend)?;

            let pid = unsafe { control2.GetProcessId().unwrap_or_default() };
            let is_system =
                pid == 0 || is_system_sounds_session(unsafe { control2.IsSystemSoundsSession() });
            let process_name = if is_system {
                "system".to_string()
            } else {
                match process_name_from_pid(pid) {
                    Some(name) => name,
                    None => continue,
                }
            };

            f(process_name, is_system, &simple)?;
        }

        Ok(())
    }
}

impl AudioBackend for WindowsAudioBackend {
    fn set_master_volume(&self, level: f32, muted: bool) -> AudioBackendResult<()> {
        self.with_com_context(|| {
            let endpoint = self.get_default_endpoint(false)?;
            self.set_endpoint_volume(&endpoint, level, muted)
        })
    }

    fn set_system_sounds_volume(&self, level: f32, muted: bool) -> AudioBackendResult<()> {
        self.with_com_context(|| {
            self.for_each_render_session(|_, is_system, simple| {
                if is_system {
                    Self::set_session_volume(simple, level, muted)?;
                }
                Ok(())
            })
        })
    }

    fn set_process_volume(
        &self,
        process_name: &str,
        level: f32,
        muted: bool,
    ) -> AudioBackendResult<()> {
        self.with_com_context(|| {
            let expected = normalize_process_name(process_name);
            self.for_each_render_session(|name, is_system, simple| {
                if is_system {
                    return Ok(());
                }
                let actual = normalize_process_name(&name);
                if process_name_matches(&actual, &expected) {
                    Self::set_session_volume(simple, level, muted)?;
                }
                Ok(())
            })
        })
    }

    fn set_current_process_volume(&self, level: f32, muted: bool) -> AudioBackendResult<()> {
        self.with_com_context(|| {
            let Some(current_name) = current_process_name() else {
                return Ok(());
            };
            self.set_process_volume(&current_name, level, muted)
        })
    }

    fn set_unmapped_processes_volume(
        &self,
        level: f32,
        muted: bool,
        mapped_processes: &HashSet<String>,
        excluded_processes: &HashSet<String>,
    ) -> AudioBackendResult<()> {
        self.with_com_context(|| {
            let mapped = mapped_processes
                .iter()
                .map(|name| normalize_process_name(name))
                .collect::<HashSet<_>>();
            let excluded = excluded_processes
                .iter()
                .map(|name| normalize_process_name(name))
                .collect::<HashSet<_>>();

            self.for_each_render_session(|name, is_system, simple| {
                if is_system {
                    return Ok(());
                }
                let normalized = normalize_process_name(&name);
                if excluded
                    .iter()
                    .any(|candidate| process_name_matches(&normalized, candidate))
                {
                    return Ok(());
                }
                if mapped
                    .iter()
                    .any(|candidate| process_name_matches(&normalized, candidate))
                {
                    return Ok(());
                }
                Self::set_session_volume(simple, level, muted)?;
                Ok(())
            })
        })
    }

    fn set_input_device_volume(
        &self,
        device_name: &str,
        level: f32,
        muted: bool,
    ) -> AudioBackendResult<()> {
        self.with_com_context(|| {
            let device = if device_name.trim().is_empty() {
                self.get_default_endpoint(true)?
            } else {
                self.find_endpoint_by_name_contains(device_name, true)?
                    .unwrap_or(self.get_default_endpoint(true)?)
            };
            self.set_endpoint_volume(&device, level, muted)
        })
    }

    fn set_output_device_volume(
        &self,
        device_name: &str,
        level: f32,
        muted: bool,
    ) -> AudioBackendResult<()> {
        self.with_com_context(|| {
            let device = if device_name.trim().is_empty() {
                self.get_default_endpoint(false)?
            } else {
                self.find_endpoint_by_name_contains(device_name, false)?
                    .unwrap_or(self.get_default_endpoint(false)?)
            };
            self.set_endpoint_volume(&device, level, muted)
        })
    }

    fn list_running_processes(&self) -> AudioBackendResult<Vec<String>> {
        self.with_com_context(|| {
            let mut names = BTreeSet::new();
            self.for_each_render_session(|name, is_system, _| {
                if !is_system {
                    names.insert(name);
                }
                Ok(())
            })?;
            if names.is_empty() {
                names.extend(list_tasklist_processes());
            }
            Ok(names.into_iter().collect())
        })
    }

    fn list_input_devices(&self) -> AudioBackendResult<Vec<AudioDevice>> {
        self.with_com_context(|| list_devices(self, true))
    }

    fn list_output_devices(&self) -> AudioBackendResult<Vec<AudioDevice>> {
        self.with_com_context(|| list_devices(self, false))
    }

    fn trigger_media_action(&self, action: ButtonAction) -> AudioBackendResult<()> {
        let Some(vk) = media_virtual_key(action) else {
            return Ok(());
        };
        unsafe {
            keybd_event(vk, 0, KEYEVENTF_EXTENDEDKEY, 0);
            keybd_event(vk, 0, KEYEVENTF_EXTENDEDKEY | KEYEVENTF_KEYUP, 0);
        }
        Ok(())
    }
}

fn media_virtual_key(action: ButtonAction) -> Option<u8> {
    match action {
        ButtonAction::MediaPlayPause => Some(VK_MEDIA_PLAY_PAUSE.0 as u8),
        ButtonAction::MediaNext => Some(VK_MEDIA_NEXT_TRACK.0 as u8),
        ButtonAction::MediaPrevious => Some(VK_MEDIA_PREV_TRACK.0 as u8),
        ButtonAction::MediaStop => Some(VK_MEDIA_STOP.0 as u8),
        _ => None,
    }
}

fn list_devices(
    backend: &WindowsAudioBackend,
    capture: bool,
) -> AudioBackendResult<Vec<AudioDevice>> {
    let collection = backend.get_device_collection(capture)?;
    let count = unsafe { collection.GetCount().map_err(windows_error_to_backend)? };
    let mut devices = Vec::new();

    for idx in 0..count {
        let device = unsafe { collection.Item(idx).map_err(windows_error_to_backend)? };
        let id = backend.device_id(&device)?;
        let name = device_friendly_name(&device).unwrap_or_else(|| id.clone());
        devices.push(AudioDevice { id, name });
    }

    Ok(devices)
}

fn device_friendly_name(device: &IMMDevice) -> Option<String> {
    let store = unsafe { device.OpenPropertyStore(STGM_READ).ok()? };
    let mut value = unsafe { store.GetValue(&PKEY_Device_FriendlyName).ok()? };
    let name = unsafe {
        let inner = &value.Anonymous.Anonymous;
        if inner.vt != VT_LPWSTR || inner.Anonymous.pwszVal.is_null() {
            None
        } else {
            inner.Anonymous.pwszVal.to_string().ok()
        }
    };
    let _ = unsafe { PropVariantClear(&mut value) };
    name.filter(|current| !current.trim().is_empty())
}

fn list_tasklist_processes() -> BTreeSet<String> {
    let mut names = BTreeSet::new();
    let output = Command::new("tasklist")
        .args(["/fo", "csv", "/nh"])
        .creation_flags(CREATE_NO_WINDOW)
        .output();
    let Ok(output) = output else {
        return names;
    };
    if !output.status.success() {
        return names;
    }

    let stdout = String::from_utf8_lossy(&output.stdout);
    for raw_line in stdout.lines() {
        let line = raw_line.trim();
        if !line.starts_with('"') {
            continue;
        }
        let Some(rest) = line.strip_prefix('"') else {
            continue;
        };
        let Some(end_idx) = rest.find('"') else {
            continue;
        };
        let name = rest[..end_idx].trim();
        if name.is_empty() {
            continue;
        }
        names.insert(name.to_string());
    }
    names
}

fn process_name_from_pid(pid: u32) -> Option<String> {
    if pid == 0 {
        return None;
    }

    let handle = unsafe { OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, false, pid).ok()? };

    let result = query_process_image_name(handle);
    unsafe {
        let _ = CloseHandle(handle);
    }
    result
}

fn query_process_image_name(handle: HANDLE) -> Option<String> {
    let mut size = 1024u32;
    let mut buffer = vec![0u16; size as usize];
    let result = unsafe {
        QueryFullProcessImageNameW(
            handle,
            PROCESS_NAME_WIN32,
            PWSTR(buffer.as_mut_ptr()),
            &mut size,
        )
    };
    if result.is_err() {
        return None;
    }

    let path = String::from_utf16_lossy(&buffer[..size as usize]);
    let file_name = Path::new(&path).file_name()?.to_string_lossy().to_string();
    Some(file_name)
}

fn current_process_name() -> Option<String> {
    let window = unsafe { GetForegroundWindow() };
    if window.0.is_null() {
        return None;
    }

    let mut pid = 0u32;
    unsafe {
        GetWindowThreadProcessId(window, Some(&mut pid));
    }
    process_name_from_pid(pid)
}

fn process_name_matches(actual: &str, expected: &str) -> bool {
    actual.eq_ignore_ascii_case(expected) || actual.contains(expected) || expected.contains(actual)
}

#[cfg(all(test, windows))]
mod tests {
    use windows::Win32::Foundation::{E_FAIL, S_FALSE, S_OK};

    use super::{is_system_sounds_session, should_mute};

    #[test]
    fn zero_level_is_mute_even_when_not_explicitly_muted() {
        assert!(should_mute(0.0, false));
    }

    #[test]
    fn tiny_level_is_mute_even_when_not_explicitly_muted() {
        assert!(should_mute(0.0005, false));
    }

    #[test]
    fn full_volume_stays_unmuted_when_not_explicitly_muted() {
        assert!(!should_mute(1.0, false));
    }

    #[test]
    fn explicit_mute_stays_muted_regardless_of_level() {
        assert!(should_mute(0.75, true));
    }

    #[test]
    fn only_s_ok_marks_system_sounds_session() {
        assert!(is_system_sounds_session(S_OK));
        assert!(!is_system_sounds_session(S_FALSE));
        assert!(!is_system_sounds_session(E_FAIL));
    }
}

fn is_system_sounds_session(result: HRESULT) -> bool {
    result == S_OK
}

fn normalize_process_name(name: &str) -> String {
    let lowered = name.trim().to_ascii_lowercase();
    lowered.trim_end_matches(".exe").to_string()
}

fn should_mute(level: f32, muted: bool) -> bool {
    muted || level < 0.01
}

fn pwstr_to_string(value: PWSTR) -> AudioBackendResult<String> {
    unsafe {
        if value.is_null() {
            return Ok(String::new());
        }
        value.to_string().map_err(|err| {
            AudioBackendError::OperationFailed(format!("pwstr decode failed: {err}"))
        })
    }
}

fn windows_error_to_backend(err: WinError) -> AudioBackendError {
    AudioBackendError::OperationFailed(err.to_string())
}

struct ComGuard {
    should_uninitialize: bool,
}

impl ComGuard {
    fn new() -> AudioBackendResult<Self> {
        let result: HRESULT = unsafe { CoInitializeEx(None, COINIT_MULTITHREADED) };
        if result.is_ok() {
            Ok(Self {
                should_uninitialize: true,
            })
        } else if result == RPC_E_CHANGED_MODE {
            Ok(Self {
                should_uninitialize: false,
            })
        } else {
            Err(AudioBackendError::OperationFailed(
                WinError::from(result).to_string(),
            ))
        }
    }
}

impl Drop for ComGuard {
    fn drop(&mut self) {
        if self.should_uninitialize {
            unsafe { CoUninitialize() };
        }
    }
}
