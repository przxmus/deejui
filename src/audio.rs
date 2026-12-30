//! Windows audio: program sessions and device volumes.
//!
//! Interfaces are looked up once and kept. Windows reports new sessions and
//! device changes through callbacks, so nothing here polls.

use std::sync::mpsc::Sender;

use windows::{
    Win32::{
        Devices::FunctionDiscovery::PKEY_Device_FriendlyName,
        Foundation::{CloseHandle, PROPERTYKEY, S_OK},
        Media::Audio::{
            AudioSessionStateExpired, DEVICE_STATE, DEVICE_STATE_ACTIVE, EDataFlow, ERole,
            Endpoints::IAudioEndpointVolume, IAudioSessionControl, IAudioSessionControl2,
            IAudioSessionManager2, IAudioSessionNotification, IAudioSessionNotification_Impl,
            IMMDevice, IMMDeviceEnumerator, IMMNotificationClient, IMMNotificationClient_Impl,
            ISimpleAudioVolume, MMDeviceEnumerator, eCapture, eMultimedia, eRender,
        },
        System::{
            Com::{
                CLSCTX_ALL, COINIT_MULTITHREADED, CoCreateInstance, CoInitializeEx, CoTaskMemFree,
                STGM_READ, StructuredStorage::PropVariantToStringAlloc,
            },
            Threading::{
                OpenProcess, PROCESS_NAME_WIN32, PROCESS_QUERY_LIMITED_INFORMATION,
                QueryFullProcessImageNameW,
            },
        },
        UI::WindowsAndMessaging::{GetForegroundWindow, GetWindowThreadProcessId},
    },
    core::{Interface, PCWSTR, PWSTR, Ref, Result, implement},
};

use crate::{
    brightness::Brightness,
    domain::settings::{TargetKind, process_key},
    engine::Event,
    mixer::{Mixer, Volume},
};

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum AudioChange {
    /// A program opened an audio session.
    Sessions,
    /// Devices came, went, or the default one changed.
    Devices,
}

/// One program's stream on one output device.
struct Session {
    id: String,
    /// [`process_key`] of the owner; `None` for system sounds.
    process: Option<String>,
    volume: ISimpleAudioVolume,
    output: Option<usize>,
    applied: Option<Volume>,
}

struct Device {
    device: IMMDevice,
    id: String,
    name: String,
    flow: EDataFlow,
    volume: Option<IAudioEndpointVolume>,
}

/// Session list of one output device, plus its "session created" callback.
struct Manager {
    manager: IAudioSessionManager2,
    watcher: IAudioSessionNotification,
}

impl Drop for Manager {
    fn drop(&mut self) {
        let _ = unsafe { self.manager.UnregisterSessionNotification(&self.watcher) };
    }
}

pub struct Audio {
    enumerator: IMMDeviceEnumerator,
    device_watcher: IMMNotificationClient,
    events: Sender<Event>,
    devices: Vec<Device>,
    managers: Vec<Manager>,
    sessions: Vec<Session>,
    brightness: Brightness,
    /// Last volume set per mixer output, for everything that is not a session.
    applied: Vec<Option<Volume>>,
}

impl Audio {
    /// Must be called on the thread that will use the result.
    pub fn new(events: Sender<Event>) -> Result<Self> {
        let enumerator = device_enumerator()?;
        let device_watcher: IMMNotificationClient = DeviceWatcher {
            events: events.clone(),
        }
        .into();
        unsafe { enumerator.RegisterEndpointNotificationCallback(&device_watcher)? };
        Ok(Self {
            enumerator,
            device_watcher,
            events,
            devices: Vec::new(),
            managers: Vec::new(),
            sessions: Vec::new(),
            brightness: Brightness::default(),
            applied: Vec::new(),
        })
    }

    /// Re-reads what changed, then brings everything new to its slider's level.
    pub fn refresh(&mut self, change: AudioChange, mixer: &Mixer) {
        if change == AudioChange::Devices {
            self.scan_devices();
            // The slider position is the truth for whatever device is there now.
            self.applied.fill(None);
        }
        self.scan_sessions();
        self.route(mixer);
        self.apply(mixer);
    }

    /// Displays were connected, removed or woken up.
    pub fn displays_changed(&mut self, mixer: &Mixer) {
        self.brightness.forget_monitors();
        for (output, applied) in mixer.outputs().iter().zip(&mut self.applied) {
            if output.target.kind == TargetKind::Monitor {
                *applied = None;
            }
        }
        self.apply(mixer);
    }

    /// Takes over a new set of outputs and applies all of them.
    pub fn reconfigure(&mut self, mixer: &Mixer) {
        self.applied.clear();
        self.applied.resize(mixer.outputs().len(), None);
        for session in &mut self.sessions {
            session.applied = None;
        }
        self.route(mixer);
        self.apply(mixer);
    }

    fn route(&mut self, mixer: &Mixer) {
        for session in &mut self.sessions {
            session.output = match &session.process {
                Some(process) => mixer.route(process),
                None => mixer.find(TargetKind::System),
            };
        }
    }

    /// Sets every volume that is off by more than a hair. One target failing
    /// never keeps the others from being set.
    pub fn apply(&mut self, mixer: &Mixer) {
        for session in &mut self.sessions {
            let Some(volume) = session.output.and_then(|output| mixer.volume(output)) else {
                continue;
            };
            if volume.differs_from(session.applied) {
                // A failure means the program is gone; its session goes next refresh.
                let _ = set_session(&session.volume, volume);
                session.applied = Some(volume);
            }
        }

        self.applied.resize(mixer.outputs().len(), None);
        for (index, output) in mixer.outputs().iter().enumerate() {
            let Some(volume) = mixer.volume(index) else {
                continue;
            };
            if !volume.differs_from(self.applied[index]) {
                continue;
            }
            let name = output.target.name.as_str();
            let done = match output.target.kind {
                TargetKind::Process | TargetKind::Unmapped | TargetKind::System => continue,
                TargetKind::Master => self.set_default(eRender, volume),
                TargetKind::Microphone => self.set_default(eCapture, volume),
                TargetKind::OutputDevice => self.set_device(eRender, name, volume),
                TargetKind::InputDevice => self.set_device(eCapture, name, volume),
                TargetKind::Monitor => {
                    let level = if volume.muted { 0.0 } else { volume.level };
                    self.brightness.set(name, level);
                    true
                }
                TargetKind::Current => {
                    self.set_current(mixer, volume);
                    true
                }
            };
            // An absent device is set as soon as a device change brings it back.
            if done {
                self.applied[index] = Some(volume);
            }
        }
    }

    fn set_default(&mut self, flow: EDataFlow, volume: Volume) -> bool {
        let id = unsafe { self.enumerator.GetDefaultAudioEndpoint(flow, eMultimedia) }
            .and_then(|device| device_id(&device));
        let Ok(id) = id else { return false };
        let device = self.devices.iter_mut().find(|device| device.id == id);
        device.is_some_and(|device| device.set(volume))
    }

    fn set_device(&mut self, flow: EDataFlow, name: &str, volume: Volume) -> bool {
        if name.trim().is_empty() {
            return self.set_default(flow, volume);
        }
        let wanted = device_key(name);
        self.devices
            .iter_mut()
            .find(|device| device.flow == flow && (device.key() == wanted || device.id == name))
            .is_some_and(|device| device.set(volume))
    }

    /// Sets the program in the foreground, unless another slider owns it.
    fn set_current(&mut self, mixer: &Mixer, volume: Volume) {
        let Some(process) = foreground_process() else {
            return;
        };
        for session in &self.sessions {
            let owned = session
                .output
                .is_some_and(|output| mixer.outputs()[output].target.kind == TargetKind::Process);
            if !owned && session.process.as_deref() == Some(&process) {
                let _ = set_session(&session.volume, volume);
            }
        }
    }

    fn scan_devices(&mut self) {
        self.sessions.clear();
        self.managers.clear();
        self.devices = list_devices(&self.enumerator, eRender);
        for device in &self.devices {
            match watch_sessions(&device.device, &self.events) {
                Ok(manager) => self.managers.push(manager),
                Err(err) => log::warn!("no sessions on {}: {err}", device.name),
            }
        }
        self.devices
            .extend(list_devices(&self.enumerator, eCapture));
    }

    fn scan_sessions(&mut self) {
        let mut known = std::mem::take(&mut self.sessions);
        for manager in &self.managers {
            // Windows only sends "session created" after the list was read once.
            for control in list_sessions(&manager.manager).unwrap_or_default() {
                let Ok(id) = (unsafe { control.GetSessionInstanceIdentifier() }).map(take_string)
                else {
                    continue;
                };
                if let Some(index) = known.iter().position(|session| session.id == id) {
                    self.sessions.push(known.swap_remove(index));
                } else if let Some(session) = Session::new(id, &control) {
                    self.sessions.push(session);
                }
            }
        }
    }
}

impl Drop for Audio {
    fn drop(&mut self) {
        let watcher = &self.device_watcher;
        let _ = unsafe {
            self.enumerator
                .UnregisterEndpointNotificationCallback(watcher)
        };
    }
}

impl Session {
    fn new(id: String, control: &IAudioSessionControl2) -> Option<Self> {
        let process = match session_owner(control) {
            Owner::System => None,
            Owner::Process(name) => Some(process_key(&name)),
            Owner::Unknown => return None,
        };
        Some(Self {
            id,
            process,
            volume: control.cast().ok()?,
            output: None,
            applied: None,
        })
    }
}

impl Device {
    fn key(&self) -> String {
        device_key(&self.name)
    }

    fn set(&mut self, volume: Volume) -> bool {
        if self.volume.is_none() {
            self.volume = unsafe { self.device.Activate(CLSCTX_ALL, None) }.ok();
        }
        self.volume
            .as_ref()
            .is_some_and(|endpoint| set_endpoint(endpoint, volume).is_ok())
    }
}

/// Raises or lowers the volume before unmuting, so nothing plays at the old level.
fn set_endpoint(endpoint: &IAudioEndpointVolume, volume: Volume) -> Result<()> {
    let silent = volume.is_silent();
    unsafe {
        if !silent {
            endpoint.SetMasterVolumeLevelScalar(volume.level.clamp(0.0, 1.0), std::ptr::null())?;
        }
        endpoint.SetMute(silent, std::ptr::null())
    }
}

fn set_session(session: &ISimpleAudioVolume, volume: Volume) -> Result<()> {
    let silent = volume.is_silent();
    unsafe {
        if !silent {
            session.SetMasterVolume(volume.level.clamp(0.0, 1.0), std::ptr::null())?;
        }
        session.SetMute(silent, std::ptr::null())
    }
}

/// Device names carry a counter that changes with the USB port, as in
/// `Speakers (2- USB Audio)`. It is dropped so the target keeps working.
fn device_key(name: &str) -> String {
    let name = name.trim().to_lowercase();
    let Some((head, tail)) = name.split_once('(') else {
        return name;
    };
    let digits = tail.len()
        - tail
            .trim_start_matches(|ch: char| ch.is_ascii_digit())
            .len();
    match tail[digits..].strip_prefix("- ") {
        Some(rest) if digits > 0 => format!("{head}({rest}"),
        _ => name,
    }
}

pub fn init_com() {
    let _ = unsafe { CoInitializeEx(None, COINIT_MULTITHREADED) };
}

fn device_enumerator() -> Result<IMMDeviceEnumerator> {
    unsafe { CoCreateInstance(&MMDeviceEnumerator, None, CLSCTX_ALL) }
}

fn list_devices(enumerator: &IMMDeviceEnumerator, flow: EDataFlow) -> Vec<Device> {
    let list = || -> Result<Vec<IMMDevice>> {
        let devices = unsafe { enumerator.EnumAudioEndpoints(flow, DEVICE_STATE_ACTIVE)? };
        (0..unsafe { devices.GetCount()? })
            .map(|index| unsafe { devices.Item(index) })
            .collect()
    };
    list()
        .map_err(|err| log::warn!("cannot list audio devices: {err}"))
        .unwrap_or_default()
        .into_iter()
        .filter_map(|device| {
            let id = device_id(&device).ok()?;
            let name = device_name(&device).unwrap_or_else(|_| id.clone());
            Some(Device {
                device,
                id,
                name,
                flow,
                volume: None,
            })
        })
        .collect()
}

fn device_id(device: &IMMDevice) -> Result<String> {
    unsafe { device.GetId() }.map(take_string)
}

fn device_name(device: &IMMDevice) -> Result<String> {
    unsafe {
        let value = device
            .OpenPropertyStore(STGM_READ)?
            .GetValue(&PKEY_Device_FriendlyName)?;
        PropVariantToStringAlloc(&value).map(take_string)
    }
}

fn watch_sessions(device: &IMMDevice, events: &Sender<Event>) -> Result<Manager> {
    let manager: IAudioSessionManager2 = unsafe { device.Activate(CLSCTX_ALL, None)? };
    let watcher: IAudioSessionNotification = SessionWatcher {
        events: events.clone(),
    }
    .into();
    unsafe { manager.RegisterSessionNotification(&watcher)? };
    Ok(Manager { manager, watcher })
}

fn list_sessions(manager: &IAudioSessionManager2) -> Result<Vec<IAudioSessionControl2>> {
    let sessions = unsafe { manager.GetSessionEnumerator()? };
    let count = unsafe { sessions.GetCount()? };
    Ok((0..count)
        .filter_map(|index| unsafe { sessions.GetSession(index) }.ok())
        .filter(|session| {
            unsafe { session.GetState() }.is_ok_and(|state| state != AudioSessionStateExpired)
        })
        .filter_map(|session| session.cast().ok())
        .collect())
}

enum Owner {
    System,
    /// File name of the executable.
    Process(String),
    Unknown,
}

fn session_owner(control: &IAudioSessionControl2) -> Owner {
    if unsafe { control.IsSystemSoundsSession() } == S_OK {
        return Owner::System;
    }
    let pid = unsafe { control.GetProcessId() }.unwrap_or_default();
    process_path(pid)
        .as_deref()
        .and_then(file_name)
        .or_else(|| {
            // Protected processes cannot be opened, but the identifier has the
            // path too: `{device}|\Device\...\game.exe%b{guid}`.
            let id = take_string(unsafe { control.GetSessionIdentifier() }.ok()?);
            file_name(id.split('|').nth(1)?.split("%b").next()?)
        })
        .map_or(Owner::Unknown, Owner::Process)
}

pub fn file_name(path: &str) -> Option<String> {
    path.rsplit('\\')
        .next()
        .filter(|name| !name.is_empty())
        .map(str::to_owned)
}

pub fn process_path(pid: u32) -> Option<String> {
    if pid == 0 {
        return None;
    }
    unsafe {
        let process = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, false, pid).ok()?;
        let mut path = [0u16; 1024];
        let mut len = path.len() as u32;
        let result = QueryFullProcessImageNameW(
            process,
            PROCESS_NAME_WIN32,
            PWSTR(path.as_mut_ptr()),
            &mut len,
        );
        let _ = CloseHandle(process);
        result.ok()?;
        Some(String::from_utf16_lossy(&path[..len as usize]))
    }
}

fn foreground_process() -> Option<String> {
    let mut pid = 0;
    unsafe { GetWindowThreadProcessId(GetForegroundWindow(), Some(&mut pid)) };
    Some(process_key(&file_name(&process_path(pid)?)?))
}

/// Copies and frees a string that Windows allocated.
fn take_string(raw: PWSTR) -> String {
    if raw.is_null() {
        return String::new();
    }
    unsafe {
        let text = String::from_utf16_lossy(raw.as_wide());
        CoTaskMemFree(Some(raw.as_ptr().cast()));
        text
    }
}

/// What the target picker offers. Read on demand, by the window process.
#[derive(Debug, Clone, Default, PartialEq)]
pub struct AudioCatalog {
    pub inputs: Vec<String>,
    pub outputs: Vec<String>,
    /// Paths of programs that have an audio session.
    pub programs: Vec<String>,
}

impl AudioCatalog {
    pub fn read() -> Self {
        init_com();
        let Ok(enumerator) = device_enumerator() else {
            return Self::default();
        };
        let names = |devices: &[Device]| devices.iter().map(|device| device.name.clone()).collect();
        let outputs = list_devices(&enumerator, eRender);
        let programs = outputs
            .iter()
            .filter_map(|device| {
                let manager: IAudioSessionManager2 =
                    unsafe { device.device.Activate(CLSCTX_ALL, None) }.ok()?;
                list_sessions(&manager).ok()
            })
            .flatten()
            .filter_map(|session| process_path(unsafe { session.GetProcessId() }.ok()?))
            .collect();
        Self {
            inputs: names(&list_devices(&enumerator, eCapture)),
            outputs: names(&outputs),
            programs,
        }
    }
}

#[implement(IAudioSessionNotification)]
struct SessionWatcher {
    events: Sender<Event>,
}

impl IAudioSessionNotification_Impl for SessionWatcher_Impl {
    fn OnSessionCreated(&self, _: Ref<IAudioSessionControl>) -> Result<()> {
        let _ = self.events.send(Event::Audio(AudioChange::Sessions));
        Ok(())
    }
}

#[implement(IMMNotificationClient)]
struct DeviceWatcher {
    events: Sender<Event>,
}

impl DeviceWatcher_Impl {
    fn changed(&self) -> Result<()> {
        let _ = self.events.send(Event::Audio(AudioChange::Devices));
        Ok(())
    }
}

impl IMMNotificationClient_Impl for DeviceWatcher_Impl {
    fn OnDeviceStateChanged(&self, _: &PCWSTR, _: DEVICE_STATE) -> Result<()> {
        self.changed()
    }

    fn OnDeviceAdded(&self, _: &PCWSTR) -> Result<()> {
        self.changed()
    }

    fn OnDeviceRemoved(&self, _: &PCWSTR) -> Result<()> {
        self.changed()
    }

    fn OnDefaultDeviceChanged(&self, _: EDataFlow, role: ERole, _: &PCWSTR) -> Result<()> {
        if role == eMultimedia {
            self.changed()
        } else {
            Ok(())
        }
    }

    fn OnPropertyValueChanged(&self, _: &PCWSTR, _: &PROPERTYKEY) -> Result<()> {
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn device_names_match_across_usb_ports() {
        assert_eq!(
            device_key("Speakers (2- USB Audio)"),
            device_key("speakers (USB Audio)")
        );
        assert_eq!(device_key("Line (3x)"), "line (3x)");
        assert_eq!(device_key("Headphones"), "headphones");
    }

    #[test]
    fn file_name_is_the_last_path_part() {
        assert_eq!(
            file_name(r"C:\Games\Riot Client.exe").as_deref(),
            Some("Riot Client.exe")
        );
        assert_eq!(file_name(r"C:\"), None);
    }
}
