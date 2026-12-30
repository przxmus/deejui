//! Small building blocks shared by the pages.

use std::borrow::Cow;

use gpui::{
    AnyElement, AnyView, App, AssetSource, Context, Div, ElementId, IntoElement, Render, Rgba,
    ScrollHandle, SharedString, Stateful, Svg, Window, canvas, div, fill, point, prelude::*, px,
    relative, size, svg,
};

use super::theme;

macro_rules! icons {
    ($($name:ident = $file:literal),+ $(,)?) => {
        #[derive(Debug, Clone, Copy, PartialEq, Eq)]
        pub enum Icon { $($name),+ }

        impl Icon {
            const fn path(self) -> &'static str {
                match self { $(Self::$name => $file),+ }
            }
        }

        /// Serves the icons compiled into the executable.
        pub struct Assets;

        impl AssetSource for Assets {
            fn load(&self, path: &str) -> gpui::Result<Option<Cow<'static, [u8]>>> {
                Ok(match path {
                    $($file => Some(Cow::Borrowed(
                        include_bytes!(concat!("../../assets/", $file)).as_slice(),
                    )),)+
                    _ => None,
                })
            }

            fn list(&self, _: &str) -> gpui::Result<Vec<SharedString>> {
                Ok(vec![$($file.into()),+])
            }
        }
    };
}

icons! {
    Logo = "logo.svg",
    Alert = "icons/circle-alert.svg",
    App = "icons/app-window.svg",
    Check = "icons/check.svg",
    Chevron = "icons/chevron-down.svg",
    Close = "icons/x.svg",
    Gauge = "icons/gauge.svg",
    List = "icons/list-music.svg",
    Mic = "icons/mic.svg",
    Monitor = "icons/monitor.svg",
    Plus = "icons/plus.svg",
    Power = "icons/power.svg",
    Settings = "icons/settings.svg",
    Sliders = "icons/sliders-vertical.svg",
    Speaker = "icons/speaker.svg",
    Trash = "icons/trash-2.svg",
    Upload = "icons/upload.svg",
    Volume = "icons/volume-2.svg",
}

pub fn icon(icon: Icon, size: f32, color: Rgba) -> Svg {
    svg()
        .path(icon.path())
        .size(px(size))
        .flex_none()
        .text_color(color)
}

/// Makes an element behave like a button: focusable, with a visible focus
/// ring, activated by click, Enter or Space.
pub fn clickable(id: impl Into<ElementId>, element: Div) -> Stateful<Div> {
    element
        .id(id)
        .role(gpui::Role::Button)
        .tab_index(0)
        .cursor_pointer()
        .focus_visible(|style| style.border_color(theme::accent_text()))
}

#[derive(Clone, Copy, PartialEq, Eq)]
pub enum Tone {
    Neutral,
    Primary,
    Good,
    Bad,
}

pub fn button(
    id: impl Into<ElementId>,
    tone: Tone,
    enabled: bool,
    label: impl IntoElement,
) -> Stateful<Div> {
    let (background, hover, border, text) = match tone {
        Tone::Neutral => (
            theme::control_hover().into(),
            theme::tint(theme::text(), 0.18),
            theme::border_strong().into(),
            theme::text(),
        ),
        Tone::Primary => (
            theme::accent().into(),
            theme::accent_hover().into(),
            theme::accent().into(),
            theme::text(),
        ),
        Tone::Good | Tone::Bad => {
            let color = if tone == Tone::Good {
                theme::good()
            } else {
                theme::bad()
            };
            let tint = |opacity| theme::tint(color, opacity);
            (tint(0.10), tint(0.20), tint(0.22), color)
        }
    };
    let base = div()
        .flex()
        .items_center()
        .justify_center()
        .gap_2()
        .h(theme::control_height())
        .px_4()
        .rounded_lg()
        .border_1()
        .border_color(border)
        .bg(background)
        .text_sm()
        .font_weight(gpui::FontWeight::MEDIUM)
        .text_color(text)
        .child(label);
    if enabled {
        clickable(id, base).hover(move |style| style.bg(hover))
    } else {
        base.id(id).opacity(0.45)
    }
}

/// A square button with just an icon. `label` is its tooltip and accessible name.
pub fn icon_button(
    id: impl Into<ElementId>,
    symbol: Icon,
    label: impl Into<SharedString>,
    size: f32,
) -> Stateful<Div> {
    let label = label.into();
    clickable(
        id,
        div()
            .flex()
            .flex_none()
            .items_center()
            .justify_center()
            .size(px(size))
            .rounded_lg()
            .border_1()
            .border_color(theme::border_strong())
            .bg(theme::control())
            .child(icon(symbol, 16., theme::text_muted())),
    )
    .hover(|style| style.bg(theme::control_hover()))
    .aria_label(label.clone())
    .tooltip(tooltip(label))
}

pub fn switch(
    id: impl Into<ElementId>,
    label: impl Into<SharedString>,
    on: bool,
    enabled: bool,
) -> Stateful<Div> {
    let track = div()
        .flex()
        .flex_none()
        .items_center()
        .w(px(38.))
        .h(px(22.))
        .p(px(2.))
        .rounded_full()
        .border_1()
        .border_color(theme::border_strong())
        .bg(if on {
            theme::accent()
        } else {
            theme::control_hover()
        })
        .when(on, |track| track.justify_end())
        .child(div().size(px(16.)).rounded_full().bg(if enabled {
            theme::text()
        } else {
            theme::text_faint()
        }));
    let switch = if enabled {
        clickable(id, track)
    } else {
        track.id(id).opacity(0.5)
    };
    switch
        .role(gpui::Role::Switch)
        .aria_label(label)
        .aria_toggled(on.into())
}

/// A filled bar; `fraction` is `0.0..=1.0`.
pub fn progress(fraction: f32, color: Rgba) -> Div {
    div()
        .h(px(8.))
        .w_full()
        .rounded_full()
        .overflow_hidden()
        .bg(gpui::black())
        .child(
            div()
                .h_full()
                .rounded_full()
                .bg(color)
                .w(relative(fraction.clamp(0., 1.))),
        )
}

struct Tooltip(SharedString);

impl Render for Tooltip {
    fn render(&mut self, _: &mut Window, _: &mut Context<Self>) -> impl IntoElement {
        div()
            .px_2()
            .py_1()
            .rounded_md()
            .border_1()
            .border_color(theme::border_strong())
            .bg(theme::control())
            .font_family(theme::FONT)
            .text_xs()
            .text_color(theme::text())
            .child(self.0.clone())
    }
}

pub fn tooltip(text: impl Into<SharedString>) -> impl Fn(&mut Window, &mut App) -> AnyView {
    let text = text.into();
    move |_, cx| cx.new(|_| Tooltip(text.clone())).into()
}

/// A scrolling column with a position indicator at its right edge.
pub fn scroll_area(
    id: impl Into<ElementId>,
    handle: &ScrollHandle,
    content: impl IntoElement,
) -> Div {
    div()
        .relative()
        .flex()
        .flex_col()
        .min_h_0()
        .child(
            div()
                .id(id)
                .flex_1()
                .min_h_0()
                .overflow_y_scroll()
                .track_scroll(handle)
                .child(content),
        )
        .child(scrollbar(handle.clone()))
}

/// Shows how far `handle` is scrolled. Place it in the scroll area's parent.
pub fn scrollbar(handle: ScrollHandle) -> AnyElement {
    canvas(
        |_, _, _| (),
        move |bounds, (), window, _| {
            let hidden = handle.max_offset().y;
            if hidden <= px(1.) {
                return;
            }
            let height = bounds.size.height;
            let thumb = (height * (height / (height + hidden))).max(px(24.));
            let top = (height - thumb) * (-handle.offset().y / hidden).clamp(0., 1.);
            let thumb = gpui::Bounds::new(
                bounds.origin + point(px(0.), top),
                size(bounds.size.width, thumb),
            );
            window.paint_quad(fill(thumb, theme::border_strong()).corner_radii(px(3.)));
        },
    )
    .absolute()
    .top_0()
    .bottom_0()
    .right(px(2.))
    .w(px(6.))
    .into_any_element()
}
