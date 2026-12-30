//! Drop-down lists. At most one is open; it is drawn above everything else.

use std::{cell::RefCell, collections::HashMap, rc::Rc, sync::Arc};

use gpui::{
    Anchor, Bounds, Context, ElementId, IntoElement, Pixels, RenderImage, ScrollHandle,
    SharedString, Stateful, Window, anchored, canvas, deferred, div, img, point, prelude::*, px,
};

use super::{
    app::DeejUi,
    theme,
    widgets::{Icon, clickable, icon, scrollbar},
};
use crate::{
    domain::settings::TargetKind,
    i18n::{self, m},
};

const ROW: Pixels = px(34.);
const MAX_ROWS: usize = 9;
const BAUD_RATES: [u32; 8] = [
    9_600, 19_200, 38_400, 57_600, 74_880, 115_200, 230_400, 250_000,
];

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum MenuId {
    TargetKind(usize),
    TargetName(usize),
    Language,
    Port,
    BaudRate,
}

/// Where each closed drop-down was last painted.
pub type Anchors = Rc<RefCell<HashMap<MenuId, Bounds<Pixels>>>>;

pub struct Menu {
    id: MenuId,
    highlighted: usize,
    scroll: ScrollHandle,
}

#[derive(Clone)]
enum Choice {
    TargetKind(usize, TargetKind),
    TargetName(usize, String),
    Language(&'static str),
    Port(String),
    BaudRate(u32),
}

/// The picture in front of an entry.
#[derive(Clone)]
pub enum Picture {
    Icon(Icon),
    Image(Arc<RenderImage>),
}

impl Picture {
    pub fn render(self) -> gpui::AnyElement {
        match self {
            Self::Icon(symbol) => icon(symbol, 16., theme::text_muted()).into_any_element(),
            Self::Image(image) => img(image).size(px(16.)).flex_none().into_any_element(),
        }
    }
}

struct Item {
    label: SharedString,
    picture: Option<Picture>,
    selected: bool,
    choice: Choice,
}

impl DeejUi {
    /// A closed drop-down showing the current value.
    pub fn select(
        &self,
        id: MenuId,
        name: &'static str,
        value: impl Into<SharedString>,
        placeholder: bool,
        picture: Option<Picture>,
        cx: &mut Context<Self>,
    ) -> Stateful<gpui::Div> {
        let anchors = Rc::clone(&self.menu_anchors);
        let value = value.into();
        let color = if placeholder {
            theme::text_faint()
        } else {
            theme::text_secondary()
        };
        let element_id: ElementId = match id {
            MenuId::TargetKind(channel) => ("kind", channel).into(),
            MenuId::TargetName(channel) => ("name", channel).into(),
            MenuId::Language | MenuId::Port | MenuId::BaudRate => name.into(),
        };
        clickable(
            element_id,
            div()
                .relative()
                .flex()
                .items_center()
                .gap_2()
                .h(theme::control_height())
                .px_3()
                .rounded_lg()
                .border_1()
                .border_color(theme::border_strong())
                .bg(theme::control())
                .text_xs()
                .text_color(color)
                .children(picture.map(Picture::render))
                .child(div().flex_1().min_w_0().truncate().child(value.clone()))
                .child(icon(Icon::Chevron, 14., theme::text_faint()))
                .child(
                    canvas(
                        move |bounds, _, _| {
                            anchors.borrow_mut().insert(id, bounds);
                        },
                        |_, (), _, _| (),
                    )
                    .absolute()
                    .inset_0(),
                ),
        )
        .role(gpui::Role::ComboBox)
        .aria_label(name)
        .aria_value(value)
        .aria_expanded(self.menu.as_ref().is_some_and(|menu| menu.id == id))
        .hover(|style| style.bg(theme::control_hover()))
        .on_click(cx.listener(move |this, _, _, cx| {
            let highlighted = this.menu_items(id).iter().position(|item| item.selected);
            let highlighted = highlighted.unwrap_or(0);
            let scroll = ScrollHandle::new();
            scroll.scroll_to_item(highlighted);
            this.menu = Some(Menu {
                id,
                highlighted,
                scroll,
            });
            this.refresh_catalog(cx);
            cx.notify();
        }))
    }

    fn menu_items(&self, id: MenuId) -> Vec<Item> {
        let item = |label: SharedString, selected, choice| Item {
            label,
            picture: None,
            selected,
            choice,
        };
        match id {
            MenuId::TargetKind(channel) => TargetKind::ALL
                .into_iter()
                .map(|kind| Item {
                    picture: Some(Picture::Icon(super::mixer_page::kind_icon(kind))),
                    ..item(
                        super::mixer_page::kind_label(kind).into(),
                        self.channels[channel].kind == kind,
                        Choice::TargetKind(channel, kind),
                    )
                })
                .collect(),
            MenuId::TargetName(channel) => self.target_items(channel),
            MenuId::Language => i18n::LOCALES
                .iter()
                .map(|locale| {
                    let selected = *locale == i18n::locale();
                    item(
                        i18n::language_name(locale).into(),
                        selected,
                        Choice::Language(locale),
                    )
                })
                .collect(),
            MenuId::Port => {
                let current = self.settings.serial.com_port.as_ref();
                let missing = current.filter(|port| !self.ports.contains(port));
                self.ports
                    .iter()
                    .chain(missing)
                    .map(|port| {
                        item(
                            port.clone().into(),
                            Some(port) == current,
                            Choice::Port(port.clone()),
                        )
                    })
                    .collect()
            }
            MenuId::BaudRate => {
                let current = self.settings.serial.baud_rate;
                let custom = (!BAUD_RATES.contains(&current)).then_some(current);
                BAUD_RATES
                    .into_iter()
                    .chain(custom)
                    .map(|rate| {
                        item(
                            rate.to_string().into(),
                            rate == current,
                            Choice::BaudRate(rate),
                        )
                    })
                    .collect()
            }
        }
    }

    /// Things of the chosen kind that this channel does not control yet.
    fn target_items(&self, channel: usize) -> Vec<Item> {
        let draft = &self.channels[channel];
        let kind = draft.kind;
        let picture = Picture::Icon(super::mixer_page::kind_icon(kind));
        let entries: Vec<(String, String, Picture)> = match kind {
            TargetKind::Process => self
                .catalog
                .programs
                .iter()
                .map(|program| {
                    let icon = program.icon.clone().map_or(picture.clone(), Picture::Image);
                    (program.name.clone(), program.title.clone(), icon)
                })
                .collect(),
            TargetKind::Monitor => self
                .catalog
                .displays
                .iter()
                .map(|display| (display.id.clone(), display.name.clone(), picture.clone()))
                .collect(),
            TargetKind::InputDevice => with_picture(&self.catalog.inputs, &picture),
            TargetKind::OutputDevice => with_picture(&self.catalog.outputs, &picture),
            _ => Vec::new(),
        };
        entries
            .into_iter()
            .filter(|(name, ..)| !self.has_target(channel, kind, name))
            .map(|(name, label, picture)| Item {
                label: label.into(),
                picture: Some(picture),
                selected: draft.target_name == name,
                choice: Choice::TargetName(channel, name),
            })
            .collect()
    }

    fn choose(&mut self, choice: Choice, window: &mut Window, cx: &mut Context<Self>) {
        self.menu = None;
        match choice {
            Choice::TargetKind(channel, kind) => {
                let draft = &mut self.channels[channel];
                if draft.kind != kind {
                    draft.kind = kind;
                    draft.target_name.clear();
                }
                self.refresh_catalog(cx);
            }
            Choice::TargetName(channel, name) => self.channels[channel].target_name = name,
            Choice::Language(locale) => {
                self.edit(cx, |settings| settings.language = Some(locale.to_owned()));
                self.language_changed(window, cx);
            }
            Choice::Port(port) => {
                self.edit(cx, |settings| settings.serial.com_port = Some(port));
            }
            Choice::BaudRate(rate) => {
                self.edit(cx, |settings| settings.serial.baud_rate = rate);
            }
        }
        cx.notify();
    }

    fn close_menu(&mut self, cx: &mut Context<Self>) {
        self.menu = None;
        cx.notify();
    }

    /// Keyboard control of the open menu.
    pub fn menu_key(&mut self, key: &str, window: &mut Window, cx: &mut Context<Self>) {
        let Some(id) = self.menu.as_ref().map(|menu| menu.id) else {
            return;
        };
        let mut items = self.menu_items(id);
        let Some(menu) = &mut self.menu else { return };
        let last = items.len().saturating_sub(1);
        let current = menu.highlighted.min(last);
        match key {
            "escape" | "tab" => return self.close_menu(cx),
            "enter" | "space" if !items.is_empty() => {
                let choice = items.swap_remove(current).choice;
                return self.choose(choice, window, cx);
            }
            "down" => menu.highlighted = if current == last { 0 } else { current + 1 },
            "up" => menu.highlighted = current.checked_sub(1).unwrap_or(last),
            "home" => menu.highlighted = 0,
            "end" => menu.highlighted = last,
            _ => return,
        }
        menu.scroll.scroll_to_item(menu.highlighted);
        cx.notify();
    }

    pub fn render_menu(
        &self,
        window: &Window,
        cx: &mut Context<Self>,
    ) -> Option<impl IntoElement + use<>> {
        let menu = self.menu.as_ref()?;
        let button = *self.menu_anchors.borrow().get(&menu.id)?;
        let items = self.menu_items(menu.id);

        let height = ROW * items.len().clamp(1, MAX_ROWS) + px(10.);
        let viewport = window.viewport_size();
        let below = button.bottom() + px(4.) + height <= viewport.height;
        let (anchor, y) = if below {
            (Anchor::TopLeft, button.bottom() + px(4.))
        } else {
            (Anchor::BottomLeft, button.top() - px(4.))
        };

        let empty = items.is_empty().then(|| {
            let text = if self.catalog_loaded {
                m::target_no_results()
            } else {
                m::target_loading()
            };
            div()
                .flex()
                .items_center()
                .h(ROW)
                .px_2()
                .text_color(theme::text_faint())
                .child(text)
        });
        let highlighted = menu.highlighted;
        let rows = items.into_iter().enumerate().map(|(index, item)| {
            let choice = item.choice;
            div()
                .id(index)
                .role(gpui::Role::ListBoxOption)
                .aria_label(item.label.clone())
                .aria_selected(item.selected)
                .flex()
                .items_center()
                .gap_2()
                .h(ROW)
                .px_2()
                .rounded_md()
                .cursor_pointer()
                .when(index == highlighted, |row| row.bg(theme::control_hover()))
                .hover(|style| style.bg(theme::control_hover()))
                .children(item.picture.map(Picture::render))
                .child(div().flex_1().min_w_0().truncate().child(item.label))
                .when(item.selected, |row| {
                    row.child(icon(Icon::Check, 14., theme::accent_text()))
                })
                .on_click(cx.listener(move |this, _, window, cx| {
                    this.choose(choice.clone(), window, cx);
                }))
        });
        // The rows are direct children of the scrolling element, so the scroll
        // handle can address them by index.
        let list = div()
            .relative()
            .w(button.size.width.max(px(230.)))
            .rounded_lg()
            .border_1()
            .border_color(theme::border_strong())
            .bg(theme::control())
            .shadow_lg()
            .text_xs()
            .text_color(theme::text_secondary())
            .occlude()
            .child(
                div()
                    .id("menu")
                    .role(gpui::Role::ListBox)
                    .p_1()
                    .max_h(height)
                    .overflow_y_scroll()
                    .track_scroll(&menu.scroll)
                    .children(empty)
                    .children(rows),
            )
            .child(scrollbar(menu.scroll.clone()));

        // Covers the window, so a click outside only closes the menu.
        let shield = div()
            .w(viewport.width)
            .h(viewport.height)
            .occlude()
            .on_any_mouse_down(cx.listener(|this, _, _, cx| this.close_menu(cx)));
        Some(
            deferred(
                div()
                    .absolute()
                    .child(anchored().position(point(px(0.), px(0.))).child(shield))
                    .child(
                        anchored()
                            .anchor(anchor)
                            .position(point(button.left(), y))
                            .snap_to_window_with_margin(px(8.))
                            .child(list),
                    ),
            )
            .with_priority(1),
        )
    }
}

fn with_picture(names: &[String], picture: &Picture) -> Vec<(String, String, Picture)> {
    names
        .iter()
        .map(|name| (name.clone(), name.clone(), picture.clone()))
        .collect()
}
