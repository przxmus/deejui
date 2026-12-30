//! The "Configuration" page.

use gpui::{Context, FontWeight, IntoElement, div, prelude::*, px};

use super::{
    app::{DeejUi, page_title},
    menu::MenuId,
    theme,
    widgets::{Icon, clickable, icon, icon_button, switch},
};
use crate::{
    domain::settings::{Settings, process_key},
    i18n::{self, m},
};

fn section(title: &'static str) -> gpui::Div {
    div()
        .flex()
        .flex_col()
        .gap_5()
        .p_5()
        .rounded_2xl()
        .border_1()
        .border_color(theme::border())
        .bg(theme::surface())
        .child(div().font_weight(FontWeight::SEMIBOLD).child(title))
}

fn field(label: &'static str, control: impl IntoElement) -> impl IntoElement {
    div()
        .flex()
        .flex_col()
        .gap_2()
        .child(div().text_sm().text_color(theme::text_muted()).child(label))
        .child(control)
}

impl DeejUi {
    pub fn render_settings(&mut self, cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .gap_6()
            .child(page_title(m::settings_title(), m::settings_description()))
            .child(
                div()
                    .flex()
                    .items_start()
                    .gap_6()
                    .child(
                        div()
                            .flex()
                            .flex_col()
                            .flex_1()
                            .min_w_0()
                            .gap_6()
                            .child(self.render_behavior(cx))
                            .child(section(m::settings_language_section()).child(self.select(
                                MenuId::Language,
                                m::settings_language_label(),
                                i18n::language_name(i18n::locale()),
                                false,
                                None,
                                cx,
                            ))),
                    )
                    .child(
                        div()
                            .flex()
                            .flex_col()
                            .flex_1()
                            .min_w_0()
                            .gap_6()
                            .child(self.render_hardware(cx))
                            .child(self.render_exclusions(cx)),
                    ),
            )
    }

    fn render_behavior(&self, cx: &mut Context<Self>) -> impl IntoElement + use<> {
        let settings = &self.settings;
        section(m::settings_system_behavior())
            .child(toggle(
                m::settings_launch_on_boot_label(),
                m::settings_launch_on_boot_desc(),
                settings.start_on_boot,
                true,
                |settings, on| {
                    settings.start_on_boot = on;
                    settings.start_hidden_on_boot &= on;
                },
                cx,
            ))
            .child(toggle(
                m::settings_launch_minimized_label(),
                m::settings_launch_minimized_desc(),
                settings.start_hidden_on_boot,
                settings.start_on_boot,
                |settings, on| settings.start_hidden_on_boot = on,
                cx,
            ))
            .child(toggle(
                m::settings_invert_sliders_label(),
                m::settings_invert_sliders_desc(),
                settings.invert_sliders,
                true,
                |settings, on| settings.invert_sliders = on,
                cx,
            ))
            .child(toggle(
                m::settings_exponential_volume_label(),
                m::settings_exponential_volume_desc(),
                settings.use_exponential_volume,
                true,
                |settings, on| settings.use_exponential_volume = on,
                cx,
            ))
    }

    fn render_hardware(&self, cx: &mut Context<Self>) -> impl IntoElement + use<> {
        let serial = &self.settings.serial;
        let port = serial.com_port.clone();
        let port_label = port
            .clone()
            .unwrap_or_else(|| m::settings_select_port().to_owned());
        section(m::settings_hardware_interface())
            .child(field(
                m::settings_communication_port(),
                self.select(
                    MenuId::Port,
                    m::settings_communication_port(),
                    port_label,
                    port.is_none(),
                    None,
                    cx,
                ),
            ))
            .child(field(
                m::settings_baud_rate(),
                self.select(
                    MenuId::BaudRate,
                    m::settings_baud_rate(),
                    serial.baud_rate.to_string(),
                    false,
                    None,
                    cx,
                ),
            ))
            .child(toggle(
                m::settings_auto_reconnect_label(),
                m::settings_auto_reconnect_desc(),
                serial.reconnect,
                true,
                |settings, on| settings.serial.reconnect = on,
                cx,
            ))
    }

    fn render_exclusions(&self, cx: &mut Context<Self>) -> impl IntoElement + use<> {
        let programs = self.settings.excluded_from_unmapped.iter().enumerate();
        let chips = programs.map(|(index, name)| {
            div()
                .flex()
                .items_center()
                .gap_1()
                .pl_3()
                .pr_1()
                .py(px(3.))
                .rounded_full()
                .border_1()
                .border_color(theme::border_strong())
                .bg(theme::control())
                .text_xs()
                .text_color(theme::text_secondary())
                .child(name.clone())
                .child(
                    clickable(
                        ("exclusion", index),
                        div()
                            .p(px(3.))
                            .rounded_full()
                            .border_1()
                            .border_color(gpui::transparent_black())
                            .child(icon(Icon::Close, 12., theme::text_faint())),
                    )
                    .hover(|style| style.bg(theme::control_hover()))
                    .aria_label(m::target_remove_named(name))
                    .on_click(cx.listener(move |this, _, _, cx| {
                        this.edit(cx, |settings| {
                            settings.excluded_from_unmapped.remove(index);
                        });
                    })),
                )
        });
        section(m::settings_unmapped_exclusions())
            .child(div().flex().flex_wrap().gap_2().children(chips))
            .child(
                div()
                    .flex()
                    .gap_2()
                    .child(
                        div()
                            .flex()
                            .flex_1()
                            .min_w_0()
                            .items_center()
                            .h(theme::control_height())
                            .px_3()
                            .rounded_lg()
                            .border_1()
                            .border_color(theme::border_strong())
                            .bg(theme::control())
                            .text_sm()
                            .child(self.exclusion_input.clone()),
                    )
                    .child(
                        icon_button("add-exclusion", Icon::Plus, m::exclusion_add(), 36.)
                            .on_click(cx.listener(|this, _, _, cx| this.add_exclusion(cx))),
                    ),
            )
    }

    pub fn add_exclusion(&mut self, cx: &mut Context<Self>) {
        let name = self.exclusion_input.read(cx).text().trim().to_owned();
        let key = process_key(&name);
        self.exclusion_input
            .update(cx, |input, cx| input.set_text("", cx));
        let excluded = &self.settings.excluded_from_unmapped;
        if !key.is_empty() && !excluded.iter().any(|other| process_key(other) == key) {
            self.edit(cx, |settings| settings.excluded_from_unmapped.push(name));
        }
    }
}

fn toggle(
    label: &'static str,
    description: &'static str,
    on: bool,
    enabled: bool,
    set: fn(&mut Settings, bool),
    cx: &mut Context<DeejUi>,
) -> impl IntoElement + use<> {
    let color = if enabled {
        theme::text()
    } else {
        theme::text_faint()
    };
    div()
        .flex()
        .items_center()
        .justify_between()
        .gap_4()
        .child(
            div()
                .flex()
                .flex_col()
                .min_w_0()
                .child(
                    div()
                        .text_sm()
                        .font_weight(FontWeight::MEDIUM)
                        .text_color(color)
                        .child(label),
                )
                .child(
                    div()
                        .text_xs()
                        .text_color(theme::text_faint())
                        .child(description),
                ),
        )
        .child(switch(label, label, on, enabled).when(enabled, |switch| {
            switch.on_click(cx.listener(move |this, _, _, cx| {
                this.edit(cx, |settings| set(settings, !on));
            }))
        }))
}
