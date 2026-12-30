//! The root view: all UI state, and the conversation with the background process.

use std::{io, rc::Rc, time::Duration};

use futures::{StreamExt as _, channel::mpsc::UnboundedReceiver};
use gpui::{
    Context, Entity, FocusHandle, FontWeight, IntoElement, KeyDownEvent, Render, ScrollHandle,
    Subscription, Task, Window, div, prelude::*, px,
};

use super::{
    FocusNext, FocusPrevious,
    calibration::Calibration,
    catalog::{self, Catalog, IconCache},
    menu::Menu,
    text_input::{TextInput, TextInputEvent},
    theme,
    updates::Updater,
    widgets::{Icon, icon, scroll_area},
};
use crate::{
    domain::{protocol::MAX_CHANNELS, settings::Settings, settings::TargetKind},
    i18n::m,
    ipc::{self, Level, ToHost, ToUi},
    link::{self, LinkError, LinkState},
};

/// Channels shown before the board has reported how many it has.
const MIN_CHANNELS: usize = 4;
/// Typing saves once it pauses for this long.
const SAVE_DELAY: Duration = Duration::from_millis(350);
/// How often an open picker looks for new programs, devices or ports.
const PICKER_REFRESH: Duration = Duration::from_millis(1_500);

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Page {
    Channels,
    Settings,
}

/// The "add a target" row of a channel, plus its other view-only state.
pub struct ChannelDraft {
    pub name_input: Entity<TextInput>,
    pub kind: TargetKind,
    pub target_name: String,
    pub show_all: bool,
    _subscription: Subscription,
}

pub struct DeejUi {
    pub settings: Settings,
    pub link: LinkState,
    pub levels: Vec<Level>,
    pub page: Page,
    pub channels: Vec<ChannelDraft>,
    pub exclusion_input: Entity<TextInput>,
    pub menu: Option<Menu>,
    pub menu_anchors: super::menu::Anchors,
    pub catalog: Catalog,
    pub catalog_loaded: bool,
    pub ports: Vec<String>,
    pub calibration: Option<Calibration>,
    pub updater: Entity<Updater>,
    pub focus: FocusHandle,
    icons: IconCache,
    page_scroll: ScrollHandle,
    unsaved: bool,
    save_task: Option<Task<()>>,
    refresh_task: Option<Task<()>>,
    _subscriptions: Vec<Subscription>,
}

impl DeejUi {
    pub fn new(
        settings: Settings,
        inbox: UnboundedReceiver<ToUi>,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) -> Self {
        listen(inbox, window, cx);

        let this = cx.weak_entity();
        window.on_window_should_close(cx, move |_, cx| {
            // Edits made right before closing would otherwise be lost.
            let _ = this.update(cx, |this, _| this.save_now());
            true
        });

        let exclusion_input = cx.new(|cx| TextInput::new("", cx));
        let updater = cx.new(Updater::new);
        let subscriptions = vec![
            cx.subscribe(&exclusion_input, |this, _, event, cx| {
                if matches!(event, TextInputEvent::Submitted) {
                    this.add_exclusion(cx);
                }
            }),
            cx.observe(&updater, |_, _, cx| cx.notify()),
            cx.observe_window_activation(window, |this, window, cx| {
                if window.is_window_active() {
                    this.refresh_catalog(cx);
                }
            }),
        ];

        let focus = cx.focus_handle();
        window.focus(&focus, cx);
        let mut this = Self {
            settings,
            link: LinkState::Off,
            levels: Vec::new(),
            page: Page::Channels,
            channels: Vec::new(),
            exclusion_input,
            menu: None,
            menu_anchors: Rc::default(),
            catalog: Catalog::default(),
            catalog_loaded: false,
            ports: Vec::new(),
            calibration: None,
            updater,
            focus,
            icons: IconCache::default(),
            page_scroll: ScrollHandle::new(),
            unsaved: false,
            save_task: None,
            refresh_task: None,
            _subscriptions: subscriptions,
        };
        this.fit_channels(cx);
        this.refresh_catalog(cx);
        this
    }

    fn receive(&mut self, message: ToUi, window: &mut Window, cx: &mut Context<Self>) {
        match message {
            ToUi::Settings(settings) => {
                if !self.unsaved {
                    self.settings = *settings;
                    self.fit_channels(cx);
                }
            }
            ToUi::Link(state) => {
                self.link = state;
                self.calibration_link_changed();
            }
            ToUi::Levels(levels) => {
                self.levels = levels;
                self.fit_channels(cx);
            }
            // Only stored; the calibration timer decides when to redraw.
            ToUi::Samples(samples) => return self.calibration_samples(&samples),
            ToUi::Focus => return window.activate_window(),
        }
        cx.notify();
    }

    pub fn channel_count(&self) -> usize {
        self.settings
            .slider_targets
            .len()
            .max(self.settings.channel_names.len())
            .max(self.levels.len())
            .clamp(MIN_CHANNELS, MAX_CHANNELS)
    }

    /// Creates the view state for channels that just appeared.
    fn fit_channels(&mut self, cx: &mut Context<Self>) {
        for index in self.channels.len()..self.channel_count() {
            let name = self
                .settings
                .channel_names
                .get(index)
                .cloned()
                .unwrap_or_default();
            let name_input = cx.new(|cx| TextInput::new(&name, cx));
            let subscription = cx.subscribe(&name_input, move |this, input, event, cx| {
                if matches!(event, TextInputEvent::Changed) {
                    let name = input.read(cx).text().to_owned();
                    this.edit(cx, |settings| settings.set_channel_name(index, name));
                }
            });
            self.channels.push(ChannelDraft {
                name_input,
                kind: TargetKind::Process,
                target_name: String::new(),
                show_all: false,
                _subscription: subscription,
            });
            self.label_inputs(cx);
        }
    }

    pub fn channel_label(&self, channel: usize) -> String {
        match self.settings.channel_name(channel) {
            "" => m::channel_fallback_name(channel + 1),
            name => name.to_owned(),
        }
    }

    /// Changes settings and saves them shortly after.
    pub fn edit(&mut self, cx: &mut Context<Self>, change: impl FnOnce(&mut Settings)) {
        change(&mut self.settings);
        self.unsaved = true;
        self.save_task = Some(cx.spawn(async move |this, cx| {
            cx.background_executor().timer(SAVE_DELAY).await;
            let _ = this.update(cx, |this, _| this.save_now());
        }));
        cx.notify();
    }

    pub fn save_now(&mut self) {
        if std::mem::take(&mut self.unsaved) {
            self.send(&ToHost::Save(Box::new(self.settings.clone())));
        }
    }

    #[allow(clippy::unused_self)]
    pub fn send(&self, message: &ToHost) {
        if let Err(err) = ipc::write(&mut io::stdout().lock(), message) {
            log::error!("cannot reach the background process: {err}");
        }
    }

    fn label_inputs(&self, cx: &mut Context<Self>) {
        for (index, channel) in self.channels.iter().enumerate() {
            channel.name_input.update(cx, |input, cx| {
                input.set_texts(
                    m::channel_name_placeholder(),
                    m::channel_name_aria(index + 1),
                    cx,
                );
            });
        }
        self.exclusion_input.update(cx, |input, cx| {
            input.set_texts(m::exclusion_placeholder(), m::exclusion_add(), cx);
        });
    }

    /// Relabels everything that keeps a copy of its text.
    pub fn language_changed(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        crate::i18n::set_locale(self.settings.language.as_deref());
        window.set_window_title(m::app_title());
        self.label_inputs(cx);
        cx.notify();
    }

    pub fn refresh_catalog(&mut self, cx: &mut Context<Self>) {
        let icons = self.icons.clone();
        let uses_displays = |kind| kind == TargetKind::Monitor;
        let with_displays = self
            .channels
            .iter()
            .any(|channel| uses_displays(channel.kind))
            || self
                .settings
                .slider_targets
                .iter()
                .flatten()
                .any(|t| uses_displays(t.kind));
        let read = cx.background_spawn(async move {
            (
                catalog::read(&icons, with_displays),
                link::available_ports(),
            )
        });
        self.refresh_task = Some(cx.spawn(async move |this, cx| {
            let (catalog, ports) = read.await;
            let _ = this.update(cx, |this, cx| {
                this.catalog = catalog;
                this.catalog_loaded = true;
                this.ports = ports;
                cx.notify();
                if this.menu.is_some() {
                    this.refresh_later(cx);
                }
            });
        }));
    }

    fn refresh_later(&mut self, cx: &mut Context<Self>) {
        cx.spawn(async move |this, cx| {
            cx.background_executor().timer(PICKER_REFRESH).await;
            let _ = this.update(cx, |this, cx| {
                if this.menu.is_some() {
                    this.refresh_catalog(cx);
                }
            });
        })
        .detach();
    }

    fn on_key_down(&mut self, event: &KeyDownEvent, window: &mut Window, cx: &mut Context<Self>) {
        if self.menu.is_some() {
            cx.stop_propagation();
            self.menu_key(event.keystroke.key.as_str(), window, cx);
        } else if event.keystroke.key == "escape" {
            self.cancel_calibration(cx);
        }
    }

    fn render_alert(&self) -> Option<impl IntoElement> {
        let (LinkState::Retrying(error) | LinkState::Failed(error)) = &self.link else {
            return None;
        };
        let (color, text) = match error {
            LinkError::PortMissing(port) => (theme::warning(), m::link_port_missing(port)),
            LinkError::PortBusy(port) => (theme::bad(), m::link_port_busy(port)),
            LinkError::Silent(port) => (theme::bad(), m::link_silent(port)),
            LinkError::Other(reason) => (theme::bad(), m::link_error(reason)),
        };
        Some(
            div()
                .flex()
                .items_center()
                .gap_3()
                .px_4()
                .py_3()
                .rounded_xl()
                .border_1()
                .border_color(theme::tint(color, 0.3))
                .bg(theme::tint(color, 0.08))
                .child(icon(Icon::Alert, 18., color))
                .child(
                    div()
                        .flex_1()
                        .min_w_0()
                        .text_sm()
                        .text_color(theme::text_secondary())
                        .child(text),
                ),
        )
    }
}

/// Handles messages until the background process goes away, then quits.
fn listen(mut inbox: UnboundedReceiver<ToUi>, window: &mut Window, cx: &mut Context<DeejUi>) {
    cx.spawn_in(window, async move |this, cx| {
        while let Some(message) = inbox.next().await {
            let handled = this.update_in(cx, |this, window, cx| this.receive(message, window, cx));
            if handled.is_err() {
                return;
            }
        }
        let _ = cx.update(|_, cx| cx.quit());
    })
    .detach();
}

/// Title and one-line description at the top of a page.
pub fn page_title(title: &'static str, description: &'static str) -> gpui::Div {
    div()
        .flex()
        .flex_col()
        .gap_1()
        .child(
            div()
                .text_2xl()
                .font_weight(FontWeight::SEMIBOLD)
                .text_color(theme::text())
                .child(title),
        )
        .child(
            div()
                .text_sm()
                .text_color(theme::text_muted())
                .child(description),
        )
}

impl Render for DeejUi {
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = match self.page {
            Page::Channels => self.render_channels(window, cx).into_any_element(),
            Page::Settings => self.render_settings(cx).into_any_element(),
        };
        let content = div()
            .flex()
            .flex_col()
            .gap_6()
            .p_8()
            .children(self.render_alert())
            .child(page);
        div()
            .track_focus(&self.focus)
            .on_action(cx.listener(|_, _: &FocusNext, window, cx| window.focus_next(cx)))
            .on_action(cx.listener(|_, _: &FocusPrevious, window, cx| window.focus_prev(cx)))
            .capture_key_down(cx.listener(Self::on_key_down))
            .flex()
            .size_full()
            .bg(theme::background())
            .font_family(theme::FONT)
            .text_color(theme::text())
            .line_height(px(20.))
            .child(self.render_sidebar(cx))
            .child(
                scroll_area("page", &self.page_scroll, content)
                    .flex_1()
                    .h_full()
                    .min_w_0(),
            )
            .children(self.render_menu(window, cx))
            .children(self.render_calibration(cx))
    }
}
