//! The "Channels" page: one card per slider.

use gpui::{
    Context, FontWeight, IntoElement, PathPromptOptions, SharedString, Window, div, prelude::*, px,
};

use super::{
    app::{DeejUi, page_title},
    menu::{MenuId, Picture},
    theme,
    widgets::{Icon, Tone, button, clickable, icon, icon_button, progress, tooltip},
};
use crate::{
    domain::settings::{Target, TargetKind},
    i18n::m,
};

/// Targets shown before the list is folded.
const FOLDED_TARGETS: usize = 5;
const MIN_CARD_WIDTH: f32 = 400.;

pub fn kind_label(kind: TargetKind) -> &'static str {
    match kind {
        TargetKind::Process => m::target_kind_process(),
        TargetKind::Master => m::target_kind_master(),
        TargetKind::System => m::target_kind_system(),
        TargetKind::Current => m::target_kind_current(),
        TargetKind::Unmapped => m::target_kind_unmapped(),
        TargetKind::InputDevice => m::target_kind_input_device(),
        TargetKind::OutputDevice => m::target_kind_output_device(),
        TargetKind::Monitor => m::target_kind_monitor(),
        TargetKind::Microphone => m::target_kind_microphone(),
    }
}

pub fn kind_icon(kind: TargetKind) -> Icon {
    match kind {
        TargetKind::Process | TargetKind::Current => Icon::App,
        TargetKind::Master => Icon::Volume,
        TargetKind::System | TargetKind::Monitor => Icon::Monitor,
        TargetKind::Unmapped => Icon::List,
        TargetKind::InputDevice | TargetKind::Microphone => Icon::Mic,
        TargetKind::OutputDevice => Icon::Speaker,
    }
}

fn section_label(text: &'static str) -> gpui::Div {
    div()
        .text_xs()
        .font_weight(FontWeight::MEDIUM)
        .text_color(theme::text_faint())
        .child(text)
}

impl DeejUi {
    pub fn render_channels(
        &mut self,
        window: &mut Window,
        cx: &mut Context<Self>,
    ) -> impl IntoElement {
        let width = f32::from(window.viewport_size().width) - 248. - 64.;
        let columns = ((width / MIN_CARD_WIDTH) as u16).clamp(1, 4);
        let can_calibrate = self.link.is_live();
        div()
            .flex()
            .flex_col()
            .gap_6()
            .child(
                div()
                    .flex()
                    .items_center()
                    .justify_between()
                    .gap_4()
                    .child(page_title(m::channels_title(), m::channels_description()))
                    .child(
                        button(
                            "calibrate",
                            Tone::Neutral,
                            can_calibrate,
                            div()
                                .flex()
                                .items_center()
                                .gap_2()
                                .child(icon(Icon::Gauge, 16., theme::text()))
                                .child(m::channels_calibrate()),
                        )
                        .flex_none()
                        .when(can_calibrate, |button| {
                            button.on_click(
                                cx.listener(|this, _, _, cx| this.start_calibration(None, cx)),
                            )
                        }),
                    ),
            )
            .child(
                div().grid().grid_cols(columns).gap_6().children(
                    (0..self.channel_count()).map(|index| self.render_channel(index, cx)),
                ),
            )
    }

    fn render_channel(&self, index: usize, cx: &mut Context<Self>) -> impl IntoElement + use<> {
        div()
            .group("card")
            .flex()
            .flex_col()
            .min_w_0()
            .rounded_2xl()
            .border_1()
            .border_color(theme::border())
            .bg(theme::surface())
            .child(self.render_channel_header(index, cx))
            .child(
                div()
                    .flex()
                    .flex_col()
                    .flex_1()
                    .gap_5()
                    .p_5()
                    .child(self.render_level(index))
                    .child(self.render_targets(index, cx)),
            )
            .child(self.render_add_row(index, cx))
    }

    fn render_channel_header(
        &self,
        index: usize,
        cx: &mut Context<Self>,
    ) -> impl IntoElement + use<> {
        let calibrated = self.settings.calibration(index).is_some();
        let label = if calibrated {
            m::channel_recalibrate()
        } else {
            m::channel_calibrate()
        };
        div()
            .flex()
            .items_center()
            .gap_3()
            .px_5()
            .py_4()
            .rounded_t_2xl()
            .border_b_1()
            .border_color(theme::border())
            .bg(theme::surface_raised())
            .child(
                div()
                    .flex()
                    .flex_col()
                    .flex_1()
                    .min_w_0()
                    .child(
                        div()
                            .font_weight(FontWeight::SEMIBOLD)
                            .line_height(px(24.))
                            .child(self.channels[index].name_input.clone()),
                    )
                    .child(
                        div()
                            .text_xs()
                            .text_color(theme::text_faint())
                            .child(m::channel_fallback_name(index + 1)),
                    ),
            )
            .when(!calibrated, |header| {
                header.child(
                    div()
                        .id(("uncalibrated", index))
                        .p_1()
                        .child(div().size(px(8.)).rounded_full().bg(theme::warning()))
                        .tooltip(tooltip(m::channel_needs_calibration())),
                )
            })
            .when(self.link.is_live(), |header| {
                header.child(
                    icon_button(("recalibrate", index), Icon::Gauge, label, 30.)
                        .opacity(0.)
                        .group_hover("card", |style| style.opacity(1.))
                        .focus_visible(|style| style.opacity(1.).border_color(theme::accent_text()))
                        .on_click(cx.listener(move |this, _, _, cx| {
                            this.start_calibration(Some(index), cx);
                        })),
                )
            })
    }

    fn render_level(&self, index: usize) -> impl IntoElement + use<> {
        let level = self.levels.get(index).copied().unwrap_or_default();
        let color = if level.muted {
            theme::bad()
        } else {
            theme::accent()
        };
        let percent = format!("{}%", (level.level * 100.).round());
        div()
            .flex()
            .flex_col()
            .gap_2()
            .child(
                div()
                    .flex()
                    .items_center()
                    .justify_between()
                    .child(section_label(m::channel_output_level()))
                    .child(
                        div()
                            .font_family(theme::MONO)
                            .text_xs()
                            .text_color(if level.muted {
                                color
                            } else {
                                theme::accent_text()
                            })
                            .child(percent),
                    ),
            )
            .child(progress(level.level, color))
    }

    fn render_targets(&self, index: usize, cx: &mut Context<Self>) -> impl IntoElement + use<> {
        let targets = self.settings.targets(index);
        let show_all = self.channels[index].show_all;
        let shown = if show_all {
            targets.len()
        } else {
            FOLDED_TARGETS
        };
        // Newest first.
        let rows = targets.iter().enumerate().rev().take(shown);
        div()
            .flex()
            .flex_col()
            .gap_2()
            .child(section_label(m::channel_assigned_targets()))
            .children(
                rows.map(|(position, target)| self.render_target(index, position, target, cx)),
            )
            .when(targets.is_empty(), |list| {
                list.child(
                    div()
                        .flex()
                        .items_center()
                        .justify_center()
                        .h(px(50.))
                        .rounded_xl()
                        .border_1()
                        .border_dashed()
                        .border_color(theme::border_strong())
                        .text_xs()
                        .text_color(theme::text_faint())
                        .child(m::channel_unassigned()),
                )
            })
            .when(targets.len() > FOLDED_TARGETS, |list| {
                let label: SharedString = if show_all {
                    m::target_show_less().into()
                } else {
                    m::target_show_all_count(targets.len()).into()
                };
                list.child(
                    clickable(
                        ("fold", index),
                        div()
                            .flex()
                            .justify_center()
                            .py(px(5.))
                            .rounded_xl()
                            .border_1()
                            .border_color(theme::border())
                            .text_xs()
                            .text_color(theme::text_muted())
                            .child(label),
                    )
                    .hover(|style| style.bg(theme::control()))
                    .on_click(cx.listener(move |this, _, _, cx| {
                        let draft = &mut this.channels[index];
                        draft.show_all = !draft.show_all;
                        cx.notify();
                    })),
                )
            })
    }

    fn render_target(
        &self,
        channel: usize,
        position: usize,
        target: &Target,
        cx: &mut Context<Self>,
    ) -> impl IntoElement + use<> {
        let label = self.target_label(target);
        let picture = match target.kind {
            TargetKind::Process => self
                .catalog
                .program(&target.name)
                .and_then(|program| program.icon.clone()),
            _ => None,
        };
        let picture = picture.map_or(Picture::Icon(kind_icon(target.kind)), Picture::Image);
        let group = SharedString::from(format!("target-{channel}-{position}"));
        div()
            .group(group.clone())
            .flex()
            .items_center()
            .gap_3()
            .p_2()
            .rounded_xl()
            .border_1()
            .border_color(theme::border())
            .bg(theme::background())
            .child(
                div()
                    .flex()
                    .flex_none()
                    .items_center()
                    .justify_center()
                    .size(px(32.))
                    .rounded_lg()
                    .border_1()
                    .border_color(theme::border())
                    .bg(theme::control())
                    .child(picture.render()),
            )
            .child(
                div()
                    .flex_1()
                    .min_w_0()
                    .truncate()
                    .text_sm()
                    .font_weight(FontWeight::MEDIUM)
                    .text_color(theme::text_secondary())
                    .child(label.clone()),
            )
            .child(
                clickable(
                    ("remove", channel * 10_000 + position),
                    div()
                        .p(px(6.))
                        .rounded_md()
                        .border_1()
                        .border_color(gpui::transparent_black())
                        .child(icon(Icon::Trash, 16., theme::bad())),
                )
                .opacity(0.)
                .group_hover(group, |style| style.opacity(1.))
                .focus_visible(|style| style.opacity(1.).border_color(theme::accent_text()))
                .hover(|style| style.bg(theme::tint(theme::bad(), 0.12)))
                .aria_label(m::target_remove_named(label))
                .tooltip(tooltip(m::target_remove()))
                .on_click(cx.listener(move |this, _, _, cx| {
                    this.edit(cx, |settings| {
                        settings.targets_mut(channel).remove(position);
                    });
                })),
            )
    }

    fn target_label(&self, target: &Target) -> SharedString {
        match target.kind {
            TargetKind::Monitor => self
                .catalog
                .displays
                .iter()
                .find(|display| display.id == target.name)
                .map_or_else(
                    || m::target_display().into(),
                    |display| display.name.clone().into(),
                ),
            kind if kind.is_named() => target.name.clone().into(),
            kind => kind_label(kind).into(),
        }
    }

    fn render_add_row(&self, index: usize, cx: &mut Context<Self>) -> impl IntoElement + use<> {
        let draft = &self.channels[index];
        let kind = draft.kind;
        let complete = if kind.is_named() {
            !draft.target_name.is_empty()
        } else {
            !self.has_target(index, kind, "")
        };
        div()
            .flex()
            .items_center()
            .gap_2()
            .p_4()
            .rounded_b_2xl()
            .border_t_1()
            .border_color(theme::border())
            .bg(theme::surface_raised())
            .child(
                self.select(
                    MenuId::TargetKind(index),
                    m::channel_assigned_targets(),
                    kind_label(kind),
                    false,
                    None,
                    cx,
                )
                .map(|select| {
                    if kind.is_named() {
                        select.w(px(140.)).flex_none()
                    } else {
                        select.flex_1()
                    }
                }),
            )
            .when(kind.is_named(), |row| {
                row.child(self.render_name_select(index, cx).flex_1().min_w_0())
            })
            .when(kind == TargetKind::Process, |row| {
                row.child(
                    icon_button(("browse", index), Icon::Upload, m::target_browse_exe(), 36.)
                        .on_click(cx.listener(move |this, _, _, cx| this.browse(index, cx))),
                )
            })
            .child(
                button(
                    ("add", index),
                    Tone::Primary,
                    complete,
                    icon(Icon::Plus, 16., theme::text()),
                )
                .flex_none()
                .size(theme::control_height())
                .px_0()
                .aria_label(m::target_add())
                .tooltip(tooltip(m::target_add()))
                .when(complete, |button| {
                    button.on_click(cx.listener(move |this, _, _, cx| this.add_target(index, cx)))
                }),
            )
    }

    fn render_name_select(
        &self,
        index: usize,
        cx: &mut Context<Self>,
    ) -> gpui::Stateful<gpui::Div> {
        let draft = &self.channels[index];
        let hint = match draft.kind {
            TargetKind::Process => m::target_select_process(),
            TargetKind::Monitor => m::target_select_display(),
            _ => m::target_select_device(),
        };
        let name = draft.target_name.as_str();
        let program = (draft.kind == TargetKind::Process)
            .then(|| self.catalog.program(name))
            .flatten();
        let label: SharedString = if name.is_empty() {
            hint.into()
        } else if let Some(program) = program {
            program.title.clone().into()
        } else {
            self.target_label(&Target {
                kind: draft.kind,
                name: name.to_owned(),
            })
        };
        let picture = program
            .and_then(|program| program.icon.clone())
            .map(Picture::Image);
        self.select(
            MenuId::TargetName(index),
            hint,
            label,
            name.is_empty(),
            picture,
            cx,
        )
    }

    pub fn has_target(&self, channel: usize, kind: TargetKind, name: &str) -> bool {
        let wanted = Target {
            kind,
            name: name.to_owned(),
        };
        self.settings
            .targets(channel)
            .iter()
            .any(|target| target.is_same(&wanted))
    }

    fn add_target(&mut self, channel: usize, cx: &mut Context<Self>) {
        let draft = &mut self.channels[channel];
        let kind = draft.kind;
        let name = std::mem::take(&mut draft.target_name);
        let name = if kind.is_named() {
            name
        } else {
            kind.placeholder_name().to_owned()
        };
        if !self.has_target(channel, kind, &name) {
            self.edit(cx, |settings| {
                settings.targets_mut(channel).push(Target { kind, name })
            });
        }
        cx.notify();
    }

    /// Picks a program that is not running from disk.
    fn browse(&mut self, channel: usize, cx: &mut Context<Self>) {
        let picked = cx.prompt_for_paths(PathPromptOptions {
            files: true,
            directories: false,
            multiple: false,
            prompt: Some(m::target_browse_executable().into()),
        });
        cx.spawn(async move |this, cx| {
            let Ok(Ok(Some(paths))) = picked.await else {
                return;
            };
            let name = paths.first().and_then(|path| path.file_name());
            let Some(name) = name.map(|name| name.to_string_lossy().into_owned()) else {
                return;
            };
            let _ = this.update(cx, |this, cx| {
                this.channels[channel].target_name = name;
                cx.notify();
            });
        })
        .detach();
    }
}
