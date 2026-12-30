#![windows_subsystem = "windows"]

//! Deej UI drives volumes and display brightness from a slider board.
//!
//! It is one executable that runs as up to two processes. The background
//! process ([`host`], [`engine`]) is always there and does the work. The window
//! ([`ui`]) is started on demand and only shows and edits settings.

mod audio;
mod autostart;
mod brightness;
mod domain;
mod engine;
mod host;
mod i18n;
mod ipc;
mod link;
mod logger;
mod mixer;
mod store;
mod ui;
mod window_process;

fn main() {
    let has_flag = |flag: &str| std::env::args().skip(1).any(|arg| arg == flag);
    if has_flag(window_process::FLAG) {
        logger::init("window");
        return ui::run();
    }
    logger::init("deejui");
    if let Err(err) = host::run(has_flag(autostart::FLAG)) {
        log::error!("{err:#}");
        std::process::exit(1);
    }
}
