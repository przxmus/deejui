//! The "launch on boot" entry in the current user's `Run` key.

use anyhow::Result;
use windows::{
    Win32::System::Registry::{
        HKEY_CURRENT_USER, REG_SZ, RRF_RT_REG_SZ, RegDeleteKeyValueW, RegGetValueW, RegSetKeyValueW,
    },
    core::{PCWSTR, w},
};

const KEY: PCWSTR = w!(r"Software\Microsoft\Windows\CurrentVersion\Run");
const VALUE: PCWSTR = w!("Deej UI");
/// Marks a launch by Windows at login, as opposed to one by the user.
pub const FLAG: &str = "--autostart";

/// Makes the registry match the setting. Task Manager's own on/off switch
/// lives elsewhere and is left alone.
pub fn sync(enabled: bool) -> Result<()> {
    let command = format!("\"{}\" {FLAG}", std::env::current_exe()?.display());
    let current = read();
    if enabled && current.as_deref() != Some(&command) {
        let data = command.encode_utf16().chain([0]).collect::<Vec<u16>>();
        let size = u32::try_from(size_of_val(data.as_slice()))?;
        unsafe {
            RegSetKeyValueW(
                HKEY_CURRENT_USER,
                KEY,
                VALUE,
                REG_SZ.0,
                Some(data.as_ptr().cast()),
                size,
            )
        }
        .ok()?;
    } else if !enabled && current.is_some() {
        unsafe { RegDeleteKeyValueW(HKEY_CURRENT_USER, KEY, VALUE) }.ok()?;
    }
    Ok(())
}

fn read() -> Option<String> {
    let mut buffer = [0u16; 1024];
    let mut size = size_of_val(&buffer) as u32;
    unsafe {
        RegGetValueW(
            HKEY_CURRENT_USER,
            KEY,
            VALUE,
            RRF_RT_REG_SZ,
            None,
            Some(buffer.as_mut_ptr().cast()),
            Some(&mut size),
        )
    }
    .ok()
    .ok()?;
    let len = buffer.iter().position(|unit| *unit == 0)?;
    Some(String::from_utf16_lossy(&buffer[..len]))
}
