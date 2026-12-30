//! What can be picked as a target: programs with their icons, audio devices
//! and displays. Read on a background thread when a picker needs it.

use std::{
    collections::HashMap,
    sync::{Arc, Mutex, PoisonError},
};

use gpui::RenderImage;
use image::{Frame, RgbaImage};
use windows::{
    Win32::{
        Foundation::{HWND, LPARAM},
        Graphics::{
            Dwm::{DWMWA_CLOAKED, DwmGetWindowAttribute},
            Gdi::{
                BI_RGB, BITMAPINFO, BITMAPINFOHEADER, CreateCompatibleDC, CreateDIBSection,
                DIB_RGB_COLORS, DeleteDC, DeleteObject, SelectObject,
            },
        },
        Storage::FileSystem::FILE_FLAGS_AND_ATTRIBUTES,
        UI::{
            Shell::{SHFILEINFOW, SHGFI_ICON, SHGetFileInfoW},
            WindowsAndMessaging::{
                DI_NORMAL, DestroyIcon, DrawIconEx, EnumWindows, GW_OWNER, GWL_EXSTYLE, GetWindow,
                GetWindowLongPtrW, GetWindowTextW, GetWindowThreadProcessId, HICON,
                IsWindowVisible, WS_EX_TOOLWINDOW,
            },
        },
    },
    core::{BOOL, HSTRING},
};

use crate::{
    audio::{AudioCatalog, file_name, process_path},
    brightness,
    domain::settings::process_key,
};

#[derive(Clone)]
pub struct Program {
    /// File name, as stored in a target.
    pub name: String,
    pub title: String,
    pub icon: Option<Arc<RenderImage>>,
}

#[derive(Clone, PartialEq)]
pub struct Display {
    pub id: String,
    pub name: String,
}

#[derive(Clone, Default)]
pub struct Catalog {
    pub programs: Vec<Program>,
    pub inputs: Vec<String>,
    pub outputs: Vec<String>,
    pub displays: Vec<Display>,
}

impl Catalog {
    pub fn program(&self, name: &str) -> Option<&Program> {
        let key = process_key(name);
        self.programs
            .iter()
            .find(|program| process_key(&program.name) == key)
    }
}

/// Icons by program path. They never change, and reusing one image keeps the
/// renderer from uploading the same picture again on every refresh.
#[derive(Clone, Default)]
pub struct IconCache(Arc<Mutex<HashMap<String, Option<Arc<RenderImage>>>>>);

impl IconCache {
    fn get(&self, path: &str) -> Option<Arc<RenderImage>> {
        let mut icons = self.0.lock().unwrap_or_else(PoisonError::into_inner);
        icons
            .entry(path.to_owned())
            .or_insert_with(|| load_icon(path))
            .clone()
    }
}

/// Asking monitors about brightness is slow, so displays are optional.
pub fn read(icons: &IconCache, with_displays: bool) -> Catalog {
    let audio = AudioCatalog::read();
    let mut programs = Vec::<Program>::new();
    let windows = list_windows()
        .into_iter()
        .map(|(path, title)| (path, Some(title)));
    // Programs that play sound but have no window sit in the tray.
    let windowless = audio.programs.into_iter().map(|path| (path, None));
    for (path, title) in windows.chain(windowless) {
        let Some(name) = file_name(&path) else {
            continue;
        };
        let key = process_key(&name);
        if key == "deejui"
            || programs
                .iter()
                .any(|program| process_key(&program.name) == key)
        {
            continue;
        }
        let title = title.unwrap_or_else(|| name.clone());
        programs.push(Program {
            icon: icons.get(&path),
            name,
            title,
        });
    }
    programs.sort_by_key(|program| program.title.to_lowercase());

    let displays = if with_displays {
        brightness::list_monitors()
    } else {
        Vec::new()
    };
    Catalog {
        programs,
        inputs: audio.inputs,
        outputs: audio.outputs,
        displays: displays
            .iter()
            .map(|display| Display {
                id: display.id.clone(),
                name: display.name.clone(),
            })
            .collect(),
    }
}

/// Program path and title of every window that has a taskbar button.
fn list_windows() -> Vec<(String, String)> {
    unsafe extern "system" fn collect(window: HWND, list: LPARAM) -> BOOL {
        // SAFETY: `list` is the vector below, which outlives the enumeration.
        let list = unsafe { &mut *(list.0 as *mut Vec<(String, String)>) };
        list.extend(describe_window(window));
        true.into()
    }
    let mut list = Vec::<(String, String)>::new();
    let _ = unsafe { EnumWindows(Some(collect), LPARAM(&raw mut list as isize)) };
    list
}

fn describe_window(window: HWND) -> Option<(String, String)> {
    unsafe {
        let owned = GetWindow(window, GW_OWNER).is_ok_and(|owner| !owner.0.is_null());
        let style = GetWindowLongPtrW(window, GWL_EXSTYLE) as u32;
        if owned || !IsWindowVisible(window).as_bool() || style & WS_EX_TOOLWINDOW.0 != 0 {
            return None;
        }
        // Suspended store apps keep an invisible, "cloaked" window around.
        let mut cloaked = 0u32;
        let size = size_of::<u32>() as u32;
        let _ = DwmGetWindowAttribute(window, DWMWA_CLOAKED, (&raw mut cloaked).cast(), size);
        if cloaked != 0 {
            return None;
        }

        let mut title = [0u16; 256];
        let len = GetWindowTextW(window, &mut title);
        let title = String::from_utf16_lossy(&title[..len as usize])
            .trim()
            .to_owned();
        if title.is_empty() {
            return None;
        }
        let mut process = 0;
        GetWindowThreadProcessId(window, Some(&mut process));
        Some((process_path(process)?, title))
    }
}

fn load_icon(path: &str) -> Option<Arc<RenderImage>> {
    let mut info = SHFILEINFOW::default();
    unsafe {
        let size = size_of::<SHFILEINFOW>() as u32;
        let attributes = FILE_FLAGS_AND_ATTRIBUTES(0);
        SHGetFileInfoW(
            &HSTRING::from(path),
            attributes,
            Some(&mut info),
            size,
            SHGFI_ICON,
        );
        if info.hIcon.is_invalid() {
            return None;
        }
        let image = rasterize(info.hIcon);
        let _ = DestroyIcon(info.hIcon);
        image
    }
}

/// Draws an icon into a 32×32 BGRA image, the format GPUI renders from.
fn rasterize(icon: HICON) -> Option<Arc<RenderImage>> {
    const SIZE: i32 = 32;
    let info = BITMAPINFO {
        bmiHeader: BITMAPINFOHEADER {
            biSize: size_of::<BITMAPINFOHEADER>() as u32,
            biWidth: SIZE,
            // Negative height means top-down rows.
            biHeight: -SIZE,
            biPlanes: 1,
            biBitCount: 32,
            biCompression: BI_RGB.0,
            ..Default::default()
        },
        ..Default::default()
    };
    let pixels = unsafe {
        let context = CreateCompatibleDC(None);
        let mut bits = std::ptr::null_mut();
        let bitmap = CreateDIBSection(Some(context), &info, DIB_RGB_COLORS, &mut bits, None, 0);
        let pixels = bitmap.ok().and_then(|bitmap| {
            let previous = SelectObject(context, bitmap.into());
            let drawn = DrawIconEx(context, 0, 0, icon, SIZE, SIZE, 0, None, DI_NORMAL).is_ok();
            let len = (SIZE * SIZE * 4) as usize;
            let pixels = drawn.then(|| std::slice::from_raw_parts(bits.cast::<u8>(), len).to_vec());
            SelectObject(context, previous);
            let _ = DeleteObject(bitmap.into());
            pixels
        });
        let _ = DeleteDC(context);
        pixels
    }?;
    let image = RgbaImage::from_raw(SIZE as u32, SIZE as u32, pixels)?;
    Some(Arc::new(RenderImage::new(vec![Frame::new(image)])))
}
