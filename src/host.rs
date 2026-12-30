//! The background process: tray icon, system notifications and the engine.

use std::{
    sync::{
        OnceLock,
        atomic::{AtomicBool, Ordering},
        mpsc::{self, Sender},
    },
    thread,
};

use anyhow::{Context, Result};
use windows::{
    Win32::{
        Foundation::{ERROR_ALREADY_EXISTS, GetLastError, HWND, LPARAM, LRESULT, POINT, WPARAM},
        System::{LibraryLoader::GetModuleHandleW, Threading::CreateMutexW},
        UI::{
            Shell::{
                NIF_ICON, NIF_MESSAGE, NIF_SHOWTIP, NIF_TIP, NIM_ADD, NIM_DELETE, NIM_MODIFY,
                NIM_SETVERSION, NIN_SELECT, NOTIFYICON_VERSION_4, NOTIFYICONDATAW,
                Shell_NotifyIconW,
            },
            WindowsAndMessaging::{
                AllowSetForegroundWindow, AppendMenuW, CreatePopupMenu, CreateWindowExW,
                DefWindowProcW, DestroyMenu, DestroyWindow, DispatchMessageW, FindWindowW,
                GetCursorPos, GetMessageW, GetSystemMetrics, GetWindowThreadProcessId, HICON,
                IMAGE_ICON, KillTimer, LR_DEFAULTCOLOR, LoadImageW, MF_STRING, MSG,
                PBT_APMRESUMEAUTOMATIC, PostMessageW, PostQuitMessage, RegisterClassW,
                RegisterWindowMessageW, SM_CXSMICON, SM_CYSMICON, SetForegroundWindow, SetTimer,
                TPM_NONOTIFY, TPM_RETURNCMD, TPM_RIGHTBUTTON, TrackPopupMenuEx, WINDOW_EX_STYLE,
                WM_APP, WM_CONTEXTMENU, WM_DESTROY, WM_DISPLAYCHANGE, WM_NULL, WM_POWERBROADCAST,
                WM_TIMER, WNDCLASSW, WS_OVERLAPPED,
            },
        },
    },
    core::{HSTRING, PCWSTR, w},
};

use crate::{
    engine::{self, Engine, Event},
    i18n::{self, m},
    store::Store,
};

const CLASS: PCWSTR = w!("DeejUIHost");
const TRAY_ID: u32 = 1;
const RETRY_TIMER: usize = 1;

const MSG_TRAY: u32 = WM_APP + 1;
const MSG_SHOW: u32 = WM_APP + 2;
const MSG_TRAY_UPDATE: u32 = WM_APP + 3;
const MSG_QUIT: u32 = WM_APP + 4;

const MENU_OPEN: usize = 1;
const MENU_QUIT: usize = 2;

/// What the window procedure needs; it has no other way to get at state.
static EVENTS: OnceLock<Sender<Event>> = OnceLock::new();
static TASKBAR_CREATED: OnceLock<u32> = OnceLock::new();
static LIVE: AtomicBool = AtomicBool::new(false);

/// Lets the engine reach the tray icon, which lives on the main thread.
#[derive(Clone, Copy)]
pub struct Tray(isize);

impl Tray {
    pub fn update(self, live: bool) {
        LIVE.store(live, Ordering::Relaxed);
        self.post(MSG_TRAY_UPDATE);
    }

    pub fn quit(self) {
        self.post(MSG_QUIT);
    }

    fn post(self, message: u32) {
        let window = HWND(self.0 as *mut _);
        let _ = unsafe { PostMessageW(Some(window), message, WPARAM(0), LPARAM(0)) };
    }
}

pub fn run(autostarted: bool) -> Result<()> {
    // Two instances would fight over the serial port. Held until exit.
    let _mutex = unsafe { CreateMutexW(None, false, w!(r"Local\DeejUIHost")) }?;
    if unsafe { GetLastError() } == ERROR_ALREADY_EXISTS {
        if !autostarted {
            show_running_instance();
        }
        return Ok(());
    }

    let store = Store::open();
    let settings = store.load();
    i18n::set_locale(settings.language.as_deref());
    engine::sync_autostart(&settings);
    let show_window = !(autostarted && settings.start_hidden_on_boot);

    let (events, inbox) = mpsc::channel();
    let _ = EVENTS.set(events.clone());
    let window = create_window()?;
    add_tray_icon(window);

    if show_window {
        let _ = events.send(Event::ShowWindow);
    }
    let tray = Tray(window.0 as isize);
    thread::Builder::new()
        .name("engine".into())
        .spawn(move || Engine::new(store, settings, tray, events).run(&inbox))
        .context("start the engine")?;

    let mut message = MSG::default();
    while unsafe { GetMessageW(&mut message, None, 0, 0) }.0 > 0 {
        unsafe { DispatchMessageW(&message) };
    }
    Ok(())
}

fn show_running_instance() {
    unsafe {
        let Ok(window) = FindWindowW(CLASS, None) else {
            return;
        };
        let mut process = 0;
        GetWindowThreadProcessId(window, Some(&mut process));
        let _ = AllowSetForegroundWindow(process);
        let _ = PostMessageW(Some(window), MSG_SHOW, WPARAM(0), LPARAM(0));
    }
}

/// A hidden top-level window. A message-only one would miss the broadcasts
/// about sleep, displays and Explorer restarts.
fn create_window() -> Result<HWND> {
    unsafe {
        let _ = TASKBAR_CREATED.set(RegisterWindowMessageW(w!("TaskbarCreated")));
        let instance = GetModuleHandleW(None)?.into();
        let class = WNDCLASSW {
            lpfnWndProc: Some(window_proc),
            hInstance: instance,
            lpszClassName: CLASS,
            ..Default::default()
        };
        RegisterClassW(&class);
        CreateWindowExW(
            WINDOW_EX_STYLE(0),
            CLASS,
            w!("Deej UI"),
            WS_OVERLAPPED,
            0,
            0,
            0,
            0,
            None,
            None,
            Some(instance),
            None,
        )
        .context("create the background window")
    }
}

fn send(event: Event) {
    if let Some(events) = EVENTS.get() {
        let _ = events.send(event);
    }
}

unsafe extern "system" fn window_proc(
    window: HWND,
    message: u32,
    wparam: WPARAM,
    lparam: LPARAM,
) -> LRESULT {
    match message {
        MSG_SHOW => send(Event::ShowWindow),
        MSG_TRAY => match (lparam.0 & 0xffff) as u32 {
            // NIN_SELECT | 1 is NIN_KEYSELECT: Enter or Space on the icon.
            event if event == NIN_SELECT || event == NIN_SELECT | 1 => send(Event::ShowWindow),
            WM_CONTEXTMENU => show_menu(window),
            _ => {}
        },
        MSG_TRAY_UPDATE => {
            let _ = unsafe { Shell_NotifyIconW(NIM_MODIFY, &tray_icon(window)) };
        }
        MSG_QUIT => {
            let _ = unsafe { DestroyWindow(window) };
        }
        WM_TIMER if wparam.0 == RETRY_TIMER => add_tray_icon(window),
        WM_DISPLAYCHANGE => send(Event::DisplaysChanged),
        WM_POWERBROADCAST => {
            if wparam.0 as u32 == PBT_APMRESUMEAUTOMATIC {
                send(Event::Resumed);
            }
            return LRESULT(1);
        }
        WM_DESTROY => unsafe {
            let _ = Shell_NotifyIconW(NIM_DELETE, &tray_icon(window));
            PostQuitMessage(0);
        },
        _ if Some(&message) == TASKBAR_CREATED.get() => add_tray_icon(window),
        _ => return unsafe { DefWindowProcW(window, message, wparam, lparam) },
    }
    LRESULT(0)
}

/// Explorer may not be there yet at login, so this keeps trying.
fn add_tray_icon(window: HWND) {
    let mut icon = tray_icon(window);
    unsafe {
        // After an Explorer restart the old icon is gone; otherwise this fails.
        let added = Shell_NotifyIconW(NIM_ADD, &icon).as_bool()
            || Shell_NotifyIconW(NIM_MODIFY, &icon).as_bool();
        if added {
            icon.Anonymous.uVersion = NOTIFYICON_VERSION_4;
            let _ = Shell_NotifyIconW(NIM_SETVERSION, &icon);
            let _ = KillTimer(Some(window), RETRY_TIMER);
        } else {
            SetTimer(Some(window), RETRY_TIMER, 2_000, None);
        }
    }
}

fn tray_icon(window: HWND) -> NOTIFYICONDATAW {
    let status = if LIVE.load(Ordering::Relaxed) {
        m::sidebar_live()
    } else {
        m::sidebar_offline()
    };
    let mut icon = NOTIFYICONDATAW {
        cbSize: size_of::<NOTIFYICONDATAW>() as u32,
        hWnd: window,
        uID: TRAY_ID,
        uFlags: NIF_ICON | NIF_MESSAGE | NIF_TIP | NIF_SHOWTIP,
        uCallbackMessage: MSG_TRAY,
        hIcon: small_icon(),
        ..Default::default()
    };
    let tip = format!("{} – {status}", m::app_title());
    for (slot, unit) in icon.szTip.iter_mut().take(127).zip(tip.encode_utf16()) {
        *slot = unit;
    }
    icon
}

fn small_icon() -> HICON {
    static ICON: OnceLock<isize> = OnceLock::new();
    let handle = *ICON.get_or_init(|| unsafe {
        let (width, height) = (GetSystemMetrics(SM_CXSMICON), GetSystemMetrics(SM_CYSMICON));
        let module = GetModuleHandleW(None).unwrap_or_default();
        LoadImageW(
            Some(module.into()),
            PCWSTR(std::ptr::without_provenance(1)),
            IMAGE_ICON,
            width,
            height,
            LR_DEFAULTCOLOR,
        )
        .map_or(0, |icon| icon.0 as isize)
    });
    HICON(handle as *mut _)
}

fn show_menu(window: HWND) {
    unsafe {
        let Ok(menu) = CreatePopupMenu() else { return };
        let _ = AppendMenuW(menu, MF_STRING, MENU_OPEN, &HSTRING::from(m::tray_open()));
        let _ = AppendMenuW(menu, MF_STRING, MENU_QUIT, &HSTRING::from(m::tray_quit()));

        let mut cursor = POINT::default();
        let _ = GetCursorPos(&mut cursor);
        // Without focus the menu would stay open after a click elsewhere.
        let _ = SetForegroundWindow(window);
        let flags = TPM_RIGHTBUTTON | TPM_RETURNCMD | TPM_NONOTIFY;
        let choice = TrackPopupMenuEx(menu, flags.0, cursor.x, cursor.y, window, None);
        let _ = PostMessageW(Some(window), WM_NULL, WPARAM(0), LPARAM(0));
        let _ = DestroyMenu(menu);

        match choice.0 as usize {
            MENU_OPEN => send(Event::ShowWindow),
            MENU_QUIT => {
                let _ = DestroyWindow(window);
            }
            _ => {}
        }
    }
}
