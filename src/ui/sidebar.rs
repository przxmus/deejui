use gpui::{Context, FontWeight, IntoElement, SharedString, div, prelude::*, px};

use super::{
    app::{DeejUi, Page},
    theme,
    widgets::{Icon, Tone, button, clickable, icon},
};
use crate::{i18n::m, ipc::ToHost, link::LinkState};

impl DeejUi {
    pub fn render_sidebar(&mut self, cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .flex_none()
            .w(px(248.))
            .h_full()
            .border_r_1()
            .border_color(theme::border())
            .bg(theme::sidebar())
            .child(
                div()
                    .flex()
                    .items_center()
                    .gap_3()
                    .h(px(64.))
                    .px_6()
                    .border_b_1()
                    .border_color(theme::border())
                    .child(icon(Icon::Logo, 20., theme::accent()))
                    .child(
                        div()
                            .text_lg()
                            .font_weight(FontWeight::SEMIBOLD)
                            .child(m::app_title()),
                    ),
            )
            .child(
                div()
                    .flex()
                    .flex_col()
                    .flex_1()
                    .gap_1()
                    .p_4()
                    .child(self.nav_item(Page::Channels, Icon::Sliders, m::nav_channels(), cx))
                    .child(self.nav_item(
                        Page::Settings,
                        Icon::Settings,
                        m::nav_configuration(),
                        cx,
                    )),
            )
            .child(
                div()
                    .flex()
                    .flex_col()
                    .gap_4()
                    .p_4()
                    .border_t_1()
                    .border_color(theme::border())
                    .child(self.render_status())
                    .children(
                        self.updater
                            .update(cx, |updater, cx| updater.render_panel(cx)),
                    )
                    .child(self.render_connect_button(cx)),
            )
    }

    fn nav_item(
        &self,
        page: Page,
        symbol: Icon,
        label: &'static str,
        cx: &mut Context<Self>,
    ) -> impl IntoElement {
        let active = self.page == page;
        let color = if active {
            theme::accent_text()
        } else {
            theme::text_muted()
        };
        clickable(
            label,
            div()
                .flex()
                .items_center()
                .gap_3()
                .px_3()
                .py(px(9.))
                .rounded_lg()
                .border_1()
                .border_color(gpui::transparent_black())
                .text_sm()
                .font_weight(FontWeight::MEDIUM)
                .text_color(color)
                .child(icon(symbol, 16., color))
                .child(label),
        )
        .aria_selected(active)
        .map(|item| {
            if active {
                item.bg(theme::tint(theme::accent(), 0.12))
            } else {
                item.hover(|style| style.bg(theme::control()))
            }
        })
        .on_click(cx.listener(move |this, _, _, cx| {
            this.page = page;
            cx.notify();
        }))
    }

    fn render_status(&self) -> impl IntoElement {
        let (color, status) = match &self.link {
            LinkState::Live => (theme::good(), m::sidebar_live()),
            LinkState::Connecting => (theme::warning(), m::sidebar_connecting()),
            LinkState::Retrying(_) => (theme::warning(), m::sidebar_waiting()),
            LinkState::Off | LinkState::Failed(_) => (theme::bad(), m::sidebar_offline()),
        };
        let port = self.settings.serial.com_port.clone();
        let version = concat!("v", env!("CARGO_PKG_VERSION"));
        div()
            .flex()
            .flex_col()
            .gap_3()
            .text_xs()
            .child(
                div()
                    .flex()
                    .items_center()
                    .gap(px(6.))
                    .child(
                        div()
                            .flex_1()
                            .text_color(theme::text_faint())
                            .child(m::sidebar_status()),
                    )
                    .child(div().size(px(6.)).rounded_full().bg(color))
                    .child(
                        div()
                            .font_weight(FontWeight::MEDIUM)
                            .text_color(color)
                            .child(status),
                    ),
            )
            .child(status_row(
                m::sidebar_port(),
                port.map_or_else(|| m::sidebar_unset().into(), Into::into),
            ))
            .child(status_row(
                m::sidebar_channels(),
                m::sidebar_active_count(self.channel_count()).into(),
            ))
            .child(status_row(m::sidebar_version(), version.into()))
    }

    fn render_connect_button(&self, cx: &mut Context<Self>) -> impl IntoElement {
        let idle = matches!(self.link, LinkState::Off | LinkState::Failed(_));
        let (tone, label, message) = match &self.link {
            _ if idle => (Tone::Good, m::device_connect(), ToHost::Connect),
            LinkState::Live => (Tone::Bad, m::device_disconnect(), ToHost::Disconnect),
            _ => (Tone::Neutral, m::device_cancel(), ToHost::Disconnect),
        };
        let color = match tone {
            Tone::Good => theme::good(),
            Tone::Bad => theme::bad(),
            _ => theme::text(),
        };
        let enabled = !idle || self.settings.serial.com_port.is_some();
        button("connect", tone, enabled, label)
            .w_full()
            .flex_row_reverse()
            .child(icon(Icon::Power, 16., color))
            .when(enabled, |button| {
                button.on_click(cx.listener(move |this, _, _, _| {
                    this.save_now();
                    this.send(&message);
                }))
            })
    }
}

fn status_row(label: &'static str, value: SharedString) -> impl IntoElement {
    div()
        .flex()
        .justify_between()
        .child(div().text_color(theme::text_faint()).child(label))
        .child(
            div()
                .font_weight(FontWeight::MEDIUM)
                .text_color(theme::text_secondary())
                .child(value),
        )
}
