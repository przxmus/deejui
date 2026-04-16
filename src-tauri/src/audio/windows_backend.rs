#![cfg(windows)]

use std::collections::{BTreeSet, HashMap, HashSet};
use std::path::Path;
use std::process::Command;

use windows::core::HRESULT;
use windows::core::{Error as WinError, Interface, BOOL, PWSTR};
use windows::Win32::Devices::Display::{
    DestroyPhysicalMonitor, DisplayConfigGetDeviceInfo, GetDisplayConfigBufferSizes,
    GetMonitorBrightness, GetNumberOfPhysicalMonitorsFromHMONITOR, GetPhysicalMonitorsFromHMONITOR,
    QueryDisplayConfig, SetMonitorBrightness, DISPLAYCONFIG_DEVICE_INFO_GET_SOURCE_NAME,
    DISPLAYCONFIG_DEVICE_INFO_GET_TARGET_NAME, DISPLAYCONFIG_MODE_INFO, DISPLAYCONFIG_PATH_INFO,
    DISPLAYCONFIG_SOURCE_DEVICE_NAME, DISPLAYCONFIG_TARGET_DEVICE_NAME, PHYSICAL_MONITOR,
    QDC_ONLY_ACTIVE_PATHS,
};
use windows::Win32::Devices::FunctionDiscovery::PKEY_Device_FriendlyName;
use windows::Win32::Foundation::{
    CloseHandle, HANDLE, LPARAM, RECT, RPC_E_CHANGED_MODE, S_OK, WIN32_ERROR,
};
use windows::Win32::Graphics::Gdi::{
    EnumDisplayMonitors, GetMonitorInfoW, HDC, HMONITOR, MONITORINFOEXW,
};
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

use crate::audio::backend::{
    AudioBackend, AudioBackendError, AudioBackendResult, AudioDevice, MonitorDevice,
};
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

    fn list_monitors(&self) -> AudioBackendResult<Vec<MonitorDevice>> {
        let friendly_names = display_friendly_names_by_gdi_device();
        let mut monitors = Vec::new();
        for_each_physical_monitor(|hmonitor, index, monitor| {
            let mut min = 0u32;
            let mut current = 0u32;
            let mut max = 0u32;
            let can_read = unsafe {
                GetMonitorBrightness(monitor.hPhysicalMonitor, &mut min, &mut current, &mut max)
                    != 0
            };
            if !can_read {
                return Ok(());
            }

            let id = monitor_identifier(hmonitor, index);
            let fallback = physical_monitor_description(monitor);
            let name = monitor_gdi_device_name(hmonitor)
                .and_then(|gdi_name| friendly_names.get(&gdi_name.to_ascii_lowercase()).cloned())
                .filter(|friendly| !is_generic_monitor_name(friendly))
                .unwrap_or(fallback);
            monitors.push(MonitorDevice { id, name });
            Ok(())
        })?;
        Ok(monitors)
    }

    fn set_monitor_brightness(&self, monitor_id: &str, brightness: u32) -> AudioBackendResult<()> {
        let clamped = brightness.min(100);
        let mut applied = false;
        let requested = monitor_id.trim().to_ascii_lowercase();

        for_each_physical_monitor(|hmonitor, index, monitor| {
            if applied {
                return Ok(());
            }

            let current_id = monitor_identifier(hmonitor, index);
            let should_apply = requested.is_empty() || current_id.eq_ignore_ascii_case(&requested);
            if !should_apply {
                return Ok(());
            }

            let ok = unsafe { SetMonitorBrightness(monitor.hPhysicalMonitor, clamped) != 0 };
            if !ok {
                return Err(AudioBackendError::OperationFailed(
                    "unable to set monitor brightness".to_string(),
                ));
            }
            applied = true;
            Ok(())
        })?;

        if applied {
            Ok(())
        } else {
            Err(AudioBackendError::OperationFailed(format!(
                "monitor not found or unsupported: {monitor_id}"
            )))
        }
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

fn list_display_monitors() -> AudioBackendResult<Vec<HMONITOR>> {
    unsafe extern "system" fn callback(
        hmonitor: HMONITOR,
        _hdc: HDC,
        _rect: *mut RECT,
        lparam: LPARAM,
    ) -> BOOL {
        let monitors = &mut *(lparam.0 as *mut Vec<HMONITOR>);
        monitors.push(hmonitor);
        BOOL(1)
    }

    let mut monitors = Vec::new();
    unsafe {
        let success = EnumDisplayMonitors(
            None,
            None,
            Some(callback),
            LPARAM((&mut monitors as *mut Vec<HMONITOR>) as isize),
        );
        if !success.as_bool() {
            return Err(AudioBackendError::OperationFailed(
                "display monitor enumeration failed".to_string(),
            ));
        }
    }
    Ok(monitors)
}

fn for_each_physical_monitor(
    mut apply: impl FnMut(HMONITOR, usize, &PHYSICAL_MONITOR) -> AudioBackendResult<()>,
) -> AudioBackendResult<()> {
    let monitors = list_display_monitors()?;
    for hmonitor in monitors {
        let mut count = 0u32;
        unsafe {
            GetNumberOfPhysicalMonitorsFromHMONITOR(hmonitor, &mut count)
                .map_err(windows_error_to_backend)?;
        }
        if count == 0 {
            continue;
        }

        let mut physical = vec![PHYSICAL_MONITOR::default(); count as usize];
        unsafe {
            GetPhysicalMonitorsFromHMONITOR(hmonitor, &mut physical)
                .map_err(windows_error_to_backend)?;
        }

        for (index, monitor) in physical.iter().enumerate() {
            if let Err(err) = apply(hmonitor, index, monitor) {
                cleanup_physical_monitors(&physical);
                return Err(err);
            }
        }

        cleanup_physical_monitors(&physical);
    }
    Ok(())
}

fn cleanup_physical_monitors(monitors: &[PHYSICAL_MONITOR]) {
    for monitor in monitors {
        unsafe {
            let _ = DestroyPhysicalMonitor(monitor.hPhysicalMonitor);
        }
    }
}

fn monitor_identifier(hmonitor: HMONITOR, index: usize) -> String {
    format!("hmonitor:{:x}:{index}", hmonitor.0 as usize)
}

fn monitor_gdi_device_name(hmonitor: HMONITOR) -> Option<String> {
    let mut info = MONITORINFOEXW::default();
    info.monitorInfo.cbSize = std::mem::size_of::<MONITORINFOEXW>() as u32;
    let ok = unsafe { GetMonitorInfoW(hmonitor, &mut info as *mut _ as *mut _) }.as_bool();
    if !ok {
        return None;
    }
    let name = utf16z_to_string(&info.szDevice);
    if name.trim().is_empty() {
        None
    } else {
        Some(name)
    }
}

fn display_friendly_names_by_gdi_device() -> HashMap<String, String> {
    let mut path_count = 0u32;
    let mut mode_count = 0u32;
    let status = unsafe {
        GetDisplayConfigBufferSizes(QDC_ONLY_ACTIVE_PATHS, &mut path_count, &mut mode_count)
    };
    if status != WIN32_ERROR(0) || path_count == 0 {
        return HashMap::new();
    }

    let mut paths = vec![DISPLAYCONFIG_PATH_INFO::default(); path_count as usize];
    let mut modes = vec![DISPLAYCONFIG_MODE_INFO::default(); mode_count as usize];
    let status = unsafe {
        QueryDisplayConfig(
            QDC_ONLY_ACTIVE_PATHS,
            &mut path_count,
            paths.as_mut_ptr(),
            &mut mode_count,
            modes.as_mut_ptr(),
            None,
        )
    };
    if status != WIN32_ERROR(0) {
        return HashMap::new();
    }
    paths.truncate(path_count as usize);

    let mut friendly_by_gdi = HashMap::new();
    for path in paths {
        let mut source_name = DISPLAYCONFIG_SOURCE_DEVICE_NAME::default();
        source_name.header.r#type = DISPLAYCONFIG_DEVICE_INFO_GET_SOURCE_NAME;
        source_name.header.size = std::mem::size_of::<DISPLAYCONFIG_SOURCE_DEVICE_NAME>() as u32;
        source_name.header.adapterId = path.sourceInfo.adapterId;
        source_name.header.id = path.sourceInfo.id;
        let source_status = unsafe { DisplayConfigGetDeviceInfo(&mut source_name.header) };
        if source_status != 0 {
            continue;
        }

        let mut target_name = DISPLAYCONFIG_TARGET_DEVICE_NAME::default();
        target_name.header.r#type = DISPLAYCONFIG_DEVICE_INFO_GET_TARGET_NAME;
        target_name.header.size = std::mem::size_of::<DISPLAYCONFIG_TARGET_DEVICE_NAME>() as u32;
        target_name.header.adapterId = path.targetInfo.adapterId;
        target_name.header.id = path.targetInfo.id;
        let target_status = unsafe { DisplayConfigGetDeviceInfo(&mut target_name.header) };
        if target_status != 0 {
            continue;
        }

        let gdi_name = utf16z_to_string(&source_name.viewGdiDeviceName);
        let friendly_name = utf16z_to_string(&target_name.monitorFriendlyDeviceName);
        if gdi_name.trim().is_empty() || friendly_name.trim().is_empty() {
            continue;
        }
        friendly_by_gdi.insert(gdi_name.to_ascii_lowercase(), friendly_name);
    }

    friendly_by_gdi
}

fn utf16z_to_string(buffer: &[u16]) -> String {
    let end = buffer
        .iter()
        .position(|ch| *ch == 0)
        .unwrap_or(buffer.len());
    String::from_utf16_lossy(&buffer[..end]).trim().to_string()
}

fn is_generic_monitor_name(value: &str) -> bool {
    let normalized = value.trim().to_ascii_lowercase();
    normalized.is_empty()
        || normalized == "generic monitor"
        || normalized == "generic pnp monitor"
        || normalized == "monitor"
}

fn physical_monitor_description(monitor: &PHYSICAL_MONITOR) -> String {
    let wide = unsafe { std::ptr::addr_of!(monitor.szPhysicalMonitorDescription).read_unaligned() };
    let end = wide.iter().position(|ch| *ch == 0).unwrap_or(wide.len());
    let text = String::from_utf16_lossy(&wide[..end]).trim().to_string();
    if text.is_empty() {
        "Display".to_string()
    } else {
        text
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
