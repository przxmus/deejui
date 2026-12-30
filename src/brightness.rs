//! Monitor brightness over DDC/CI.
//!
//! A monitor takes tens of milliseconds per command, so commands run on their
//! own thread and only the latest value per monitor is sent. The thread exists
//! only if some slider controls a display.

use std::{
    collections::HashMap,
    sync::mpsc::{self, Receiver, Sender},
    thread,
};

use windows::Win32::{
    Devices::Display::{
        DISPLAYCONFIG_DEVICE_INFO_GET_SOURCE_NAME, DISPLAYCONFIG_DEVICE_INFO_GET_TARGET_NAME,
        DISPLAYCONFIG_DEVICE_INFO_HEADER, DISPLAYCONFIG_MODE_INFO, DISPLAYCONFIG_PATH_INFO,
        DISPLAYCONFIG_SOURCE_DEVICE_NAME, DISPLAYCONFIG_TARGET_DEVICE_NAME, DestroyPhysicalMonitor,
        DisplayConfigGetDeviceInfo, GetDisplayConfigBufferSizes, GetMonitorBrightness,
        GetNumberOfPhysicalMonitorsFromHMONITOR, GetPhysicalMonitorsFromHMONITOR, PHYSICAL_MONITOR,
        QDC_ONLY_ACTIVE_PATHS, QueryDisplayConfig, SetMonitorBrightness,
    },
    Foundation::{HANDLE, LPARAM, RECT},
    Graphics::Gdi::{EnumDisplayMonitors, GetMonitorInfoW, HDC, HMONITOR, MONITORINFOEXW},
};

enum Command {
    Set(String, f32),
    Forget,
}

#[derive(Default)]
pub struct Brightness {
    commands: Option<Sender<Command>>,
}

impl Brightness {
    pub fn set(&mut self, monitor: &str, level: f32) {
        let commands = self.commands.get_or_insert_with(|| {
            let (sender, receiver) = mpsc::channel();
            let spawned = thread::Builder::new()
                .name("brightness".into())
                .stack_size(128 * 1024)
                .spawn(move || run(&receiver));
            if let Err(err) = spawned {
                log::error!("cannot start the brightness thread: {err}");
            }
            sender
        });
        let _ = commands.send(Command::Set(monitor.to_owned(), level));
    }

    /// Monitor handles go stale when displays change.
    pub fn forget_monitors(&self) {
        if let Some(commands) = &self.commands {
            let _ = commands.send(Command::Forget);
        }
    }
}

fn run(commands: &Receiver<Command>) {
    let mut monitors: Option<Vec<Monitor>> = None;
    let mut wanted = HashMap::new();
    while let Ok(first) = commands.recv() {
        for command in std::iter::once(first).chain(commands.try_iter()) {
            match command {
                Command::Set(monitor, level) => {
                    wanted.insert(monitor, level);
                }
                Command::Forget => monitors = None,
            }
        }
        for (name, level) in wanted.drain() {
            let monitors = monitors.get_or_insert_with(list_monitors);
            match find(monitors, &name) {
                Some(monitor) => monitor.set(level),
                None => log::warn!("no adjustable display for {name}"),
            }
        }
    }
}

/// Deej UI 1.x stored window-manager handles (`hmonitor:…`), which change with
/// every boot. They can only be resolved when there is just one candidate.
fn find<'a>(monitors: &'a [Monitor], id: &str) -> Option<&'a Monitor> {
    monitors
        .iter()
        .find(|monitor| monitor.id == id)
        .or(match monitors {
            [only] if id.is_empty() || id.starts_with("hmonitor:") => Some(only),
            _ => None,
        })
}

/// A display whose brightness can be set.
pub struct Monitor {
    /// Device path; the same after a reboot.
    pub id: String,
    pub name: String,
    handle: HANDLE,
    min: u32,
    max: u32,
}

impl Monitor {
    fn set(&self, level: f32) {
        let range = self.max.saturating_sub(self.min) as f32;
        let value = self.min + (level.clamp(0.0, 1.0) * range).round() as u32;
        if unsafe { SetMonitorBrightness(self.handle, value) } == 0 {
            log::warn!("{} did not accept a brightness of {value}", self.name);
        }
    }
}

impl Drop for Monitor {
    fn drop(&mut self) {
        let _ = unsafe { DestroyPhysicalMonitor(self.handle) };
    }
}

pub fn list_monitors() -> Vec<Monitor> {
    let displays = display_names();
    let mut monitors = Vec::new();
    for screen in screens() {
        let Some(display) = gdi_name(screen).and_then(|name| displays.get(&name)) else {
            continue;
        };
        for (index, physical) in physical_monitors(screen).into_iter().enumerate() {
            let handle = physical.hPhysicalMonitor;
            let (mut min, mut current, mut max) = (0, 0, 0);
            let supported =
                unsafe { GetMonitorBrightness(handle, &mut min, &mut current, &mut max) } != 0;
            if !supported || max <= min {
                let _ = unsafe { DestroyPhysicalMonitor(handle) };
                continue;
            }
            let id = match index {
                0 => display.path.clone(),
                _ => format!("{}#{index}", display.path),
            };
            monitors.push(Monitor {
                id,
                name: display.name.clone(),
                handle,
                min,
                max,
            });
        }
    }
    monitors
}

fn screens() -> Vec<HMONITOR> {
    unsafe extern "system" fn collect(
        screen: HMONITOR,
        _: HDC,
        _: *mut RECT,
        list: LPARAM,
    ) -> windows::core::BOOL {
        // SAFETY: `list` is the vector below, which outlives the enumeration.
        unsafe { (*(list.0 as *mut Vec<HMONITOR>)).push(screen) };
        true.into()
    }
    let mut screens = Vec::<HMONITOR>::new();
    let list = LPARAM(&raw mut screens as isize);
    let _ = unsafe { EnumDisplayMonitors(None, None, Some(collect), list) };
    screens
}

fn physical_monitors(screen: HMONITOR) -> Vec<PHYSICAL_MONITOR> {
    let mut count = 0;
    if unsafe { GetNumberOfPhysicalMonitorsFromHMONITOR(screen, &mut count) }.is_err() {
        return Vec::new();
    }
    let mut monitors = vec![PHYSICAL_MONITOR::default(); count as usize];
    match unsafe { GetPhysicalMonitorsFromHMONITOR(screen, &mut monitors) } {
        Ok(()) => monitors,
        Err(_) => Vec::new(),
    }
}

fn gdi_name(screen: HMONITOR) -> Option<String> {
    let mut info = MONITORINFOEXW::default();
    info.monitorInfo.cbSize = size_of::<MONITORINFOEXW>() as u32;
    let found = unsafe { GetMonitorInfoW(screen, (&raw mut info).cast()) }.as_bool();
    found.then(|| text(&info.szDevice))
}

struct Display {
    path: String,
    name: String,
}

/// Active displays by GDI name (`\\.\DISPLAY1`).
fn display_names() -> HashMap<String, Display> {
    let (mut path_count, mut mode_count) = (0, 0);
    let mut displays = HashMap::new();
    unsafe {
        if GetDisplayConfigBufferSizes(QDC_ONLY_ACTIVE_PATHS, &mut path_count, &mut mode_count)
            .is_err()
        {
            return displays;
        }
        let mut paths = vec![DISPLAYCONFIG_PATH_INFO::default(); path_count as usize];
        let mut modes = vec![DISPLAYCONFIG_MODE_INFO::default(); mode_count as usize];
        if QueryDisplayConfig(
            QDC_ONLY_ACTIVE_PATHS,
            &mut path_count,
            paths.as_mut_ptr(),
            &mut mode_count,
            modes.as_mut_ptr(),
            None,
        )
        .is_err()
        {
            return displays;
        }
        for path in &paths[..path_count as usize] {
            let mut source = DISPLAYCONFIG_SOURCE_DEVICE_NAME {
                header: DISPLAYCONFIG_DEVICE_INFO_HEADER {
                    r#type: DISPLAYCONFIG_DEVICE_INFO_GET_SOURCE_NAME,
                    size: size_of::<DISPLAYCONFIG_SOURCE_DEVICE_NAME>() as u32,
                    adapterId: path.sourceInfo.adapterId,
                    id: path.sourceInfo.id,
                },
                ..Default::default()
            };
            let mut target = DISPLAYCONFIG_TARGET_DEVICE_NAME {
                header: DISPLAYCONFIG_DEVICE_INFO_HEADER {
                    r#type: DISPLAYCONFIG_DEVICE_INFO_GET_TARGET_NAME,
                    size: size_of::<DISPLAYCONFIG_TARGET_DEVICE_NAME>() as u32,
                    adapterId: path.targetInfo.adapterId,
                    id: path.targetInfo.id,
                },
                ..Default::default()
            };
            if DisplayConfigGetDeviceInfo(&mut source.header) != 0
                || DisplayConfigGetDeviceInfo(&mut target.header) != 0
            {
                continue;
            }
            let gdi_name = text(&source.viewGdiDeviceName);
            let friendly = text(&target.monitorFriendlyDeviceName);
            let name = if friendly.is_empty() {
                gdi_name.trim_start_matches(r"\\.\").to_owned()
            } else {
                friendly
            };
            displays.insert(
                gdi_name,
                Display {
                    path: text(&target.monitorDevicePath),
                    name,
                },
            );
        }
    }
    displays
}

fn text(buffer: &[u16]) -> String {
    let len = buffer
        .iter()
        .position(|unit| *unit == 0)
        .unwrap_or(buffer.len());
    String::from_utf16_lossy(&buffer[..len]).trim().to_owned()
}
