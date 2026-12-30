//! The window process: shows live state and edits settings.

mod app;
mod calibration;
mod catalog;
mod menu;
mod mixer_page;
mod settings_page;
mod sidebar;
mod text_input;
mod theme;
mod updates;
mod widgets;

use std::io::{self, BufReader};

use futures::channel::mpsc;
use gpui::{
    App, Bounds, KeyBinding, TitlebarOptions, WindowAppearance, WindowBounds, WindowOptions,
    actions, prelude::*, px, size,
};

use crate::{
    i18n::{self, m},
    ipc::{self, ToUi},
};

actions!(deejui, [FocusNext, FocusPrevious]);

pub fn run() {
    // Settings come first: the window needs the language and the channels.
    let mut messages = ipc::read::<ToUi>(BufReader::new(io::stdin()));
    let Some(ToUi::Settings(settings)) = messages.next() else {
        return log::error!("the window has to be started by the background process");
    };
    i18n::set_locale(settings.language.as_deref());

    let (sender, inbox) = mpsc::unbounded();
    std::thread::spawn(move || {
        messages
            .map_while(|message| sender.unbounded_send(message).ok())
            .for_each(drop);
    });

    gpui_platform::application()
        .with_assets(widgets::Assets)
        .run(move |cx: &mut App| {
            text_input::bind_keys(cx);
            cx.bind_keys([
                KeyBinding::new("tab", FocusNext, None),
                KeyBinding::new("shift-tab", FocusPrevious, None),
            ]);
            cx.set_window_appearance(Some(WindowAppearance::Dark));

            let bounds = Bounds::centered(None, size(px(1280.), px(800.)), cx);
            let options = WindowOptions {
                window_bounds: Some(WindowBounds::Windowed(bounds)),
                window_min_size: Some(size(px(820.), px(560.))),
                titlebar: Some(TitlebarOptions {
                    title: Some(m::app_title().into()),
                    ..Default::default()
                }),
                ..Default::default()
            };
            cx.open_window(options, move |window, cx| {
                cx.new(|cx| app::DeejUi::new(*settings, inbox, window, cx))
            })
            .detach_and_log_err(cx);
            cx.activate(true);
        });
}
