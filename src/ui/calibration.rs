//! Learns the range of each slider: hold it at the bottom, then at the top.

use std::time::{Duration, Instant};

use gpui::{Context, FontWeight, IntoElement, Task, div, prelude::*, px};

use super::{
    app::DeejUi,
    theme,
    widgets::{Icon, Tone, button, icon, progress},
};
use crate::{
    domain::calibration::{CalibrationError, CalibrationProfile},
    i18n::m,
    ipc::ToHost,
};

const CAPTURE_TIME: Duration = Duration::from_secs(5);
/// Keeps a stray double click from skipping a step.
const CONFIRM_LOCK: Duration = Duration::from_secs(3);
const TICK: Duration = Duration::from_millis(100);

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum Step {
    AwaitMin,
    CaptureMin,
    AwaitMax,
    CaptureMax,
    /// Whether some sliders kept their old calibration.
    Done {
        partial: bool,
    },
}

impl Step {
    fn is_capturing(self) -> bool {
        matches!(self, Self::CaptureMin | Self::CaptureMax)
    }

    fn is_waiting(self) -> bool {
        matches!(self, Self::AwaitMin | Self::AwaitMax)
    }
}

pub struct Calibration {
    /// `None` calibrates every slider at once.
    channel: Option<usize>,
    step: Step,
    step_started: Instant,
    /// Readings at the bottom and at the top, per channel.
    samples: Vec<[Vec<f32>; 2]>,
    error: Option<&'static str>,
    _timer: Task<()>,
}

struct Outcome {
    profiles: Vec<(usize, CalibrationProfile)>,
    /// Some sliders did not move and were left out.
    partial: bool,
}

impl Calibration {
    fn enter(&mut self, step: Step) {
        self.step = step;
        self.step_started = Instant::now();
    }

    /// Goes back to the start. Samples from a failed try are worthless.
    fn restart(&mut self, error: &'static str) {
        self.samples.clear();
        self.error = Some(error);
        self.enter(Step::AwaitMin);
    }

    fn left(&self, total: Duration) -> Duration {
        total.saturating_sub(self.step_started.elapsed())
    }

    fn record(&mut self, readings: &[Option<f32>]) {
        let end = match self.step {
            Step::CaptureMin => 0,
            Step::CaptureMax => 1,
            _ => return,
        };
        if self.samples.len() < readings.len() {
            self.samples.resize_with(readings.len(), Default::default);
        }
        for (samples, reading) in self.samples.iter_mut().zip(readings) {
            samples[end].extend(reading);
        }
    }

    fn finish(&self) -> Result<Outcome, &'static str> {
        let mut profiles = Vec::new();
        let mut partial = false;
        for (index, [min, max]) in self.samples.iter().enumerate() {
            if self.channel.is_some_and(|channel| channel != index) {
                continue;
            }
            match CalibrationProfile::from_samples(min, max) {
                Ok(profile) => profiles.push((index, profile)),
                Err(CalibrationError::NotMoved) => partial = true,
                Err(CalibrationError::NotEnoughSamples) => {
                    return Err(m::calibration_not_enough());
                }
            }
        }
        match (profiles.is_empty(), partial) {
            (true, true) => Err(m::calibration_not_moved()),
            (true, false) => Err(m::calibration_not_enough()),
            (false, _) => Ok(Outcome { profiles, partial }),
        }
    }
}

impl DeejUi {
    pub fn start_calibration(&mut self, channel: Option<usize>, cx: &mut Context<Self>) {
        let timer = cx.spawn(async move |this, cx| {
            loop {
                cx.background_executor().timer(TICK).await;
                if this.update(cx, Self::calibration_tick).is_err() {
                    return;
                }
            }
        });
        self.menu = None;
        self.calibration = Some(Calibration {
            channel,
            step: Step::AwaitMin,
            step_started: Instant::now(),
            samples: Vec::new(),
            error: None,
            _timer: timer,
        });
        self.send(&ToHost::Sample(true));
        cx.notify();
    }

    pub fn calibration_samples(&mut self, readings: &[Option<f32>]) {
        if let Some(calibration) = &mut self.calibration {
            calibration.record(readings);
        }
    }

    pub fn calibration_link_changed(&mut self) {
        if !self.link.is_live()
            && let Some(calibration) = &mut self.calibration
            && !matches!(calibration.step, Step::Done { .. })
        {
            calibration.restart(m::calibration_disconnected());
        }
    }

    fn calibration_tick(&mut self, cx: &mut Context<Self>) {
        let Some(calibration) = &mut self.calibration else {
            return;
        };
        if calibration.step.is_capturing() && calibration.left(CAPTURE_TIME).is_zero() {
            if calibration.step == Step::CaptureMin {
                calibration.enter(Step::AwaitMax);
            } else {
                match calibration.finish() {
                    Ok(Outcome { profiles, partial }) => {
                        calibration.enter(Step::Done { partial });
                        self.send(&ToHost::Sample(false));
                        self.edit(cx, |settings| {
                            for (channel, profile) in profiles {
                                settings.set_calibration(channel, profile);
                            }
                        });
                        self.save_now();
                    }
                    Err(error) => calibration.restart(error),
                }
            }
            cx.notify();
        } else if calibration.step.is_capturing()
            || (calibration.step.is_waiting() && !calibration.left(CONFIRM_LOCK + TICK).is_zero())
        {
            cx.notify();
        }
    }

    fn confirm_calibration_step(&mut self, cx: &mut Context<Self>) {
        if let Some(calibration) = &mut self.calibration {
            calibration.error = None;
            match calibration.step {
                Step::AwaitMin => calibration.enter(Step::CaptureMin),
                Step::AwaitMax => calibration.enter(Step::CaptureMax),
                _ => {}
            }
            cx.notify();
        }
    }

    pub fn cancel_calibration(&mut self, cx: &mut Context<Self>) {
        if self.calibration.take().is_some() {
            self.send(&ToHost::Sample(false));
            cx.notify();
        }
    }

    pub fn render_calibration(&self, cx: &mut Context<Self>) -> Option<impl IntoElement + use<>> {
        let calibration = self.calibration.as_ref()?;
        let step = calibration.step;
        let subject = calibration.channel.map_or_else(
            || m::calibration_all_channels().to_owned(),
            |channel| self.channel_label(channel),
        );
        let instruction = match step {
            Step::AwaitMin => m::calibration_await_min(),
            Step::CaptureMin => m::calibration_capture_min(),
            Step::AwaitMax => m::calibration_await_max(),
            Step::CaptureMax => m::calibration_capture_max(),
            Step::Done { partial: false } => m::calibration_profile_saved(),
            Step::Done { partial: true } => m::calibration_partial(),
        };
        let captured = match step {
            Step::Done { .. } => 1.,
            _ if step.is_capturing() => {
                1. - calibration.left(CAPTURE_TIME).as_secs_f32() / CAPTURE_TIME.as_secs_f32()
            }
            _ => 0.,
        };
        let done = matches!(step, Step::Done { .. });
        let color = if done { theme::good() } else { theme::accent() };

        let locked = calibration.left(CONFIRM_LOCK);
        let ready = locked.is_zero() && self.link.is_live();
        let confirm = step.is_waiting().then(|| {
            let label = if locked.is_zero() {
                m::calibration_confirm_position().to_owned()
            } else {
                m::calibration_wait_seconds(locked.as_secs_f32().ceil())
            };
            button("confirm", Tone::Primary, ready, label)
                .min_w(px(150.))
                .when(ready, |button| {
                    button.on_click(cx.listener(|this, _, _, cx| this.confirm_calibration_step(cx)))
                })
        });
        let close = if done {
            m::common_close()
        } else {
            m::common_cancel()
        };

        let header = div()
            .flex()
            .items_center()
            .gap_4()
            .child(
                div()
                    .flex()
                    .items_center()
                    .justify_center()
                    .size(px(44.))
                    .rounded_xl()
                    .bg(theme::tint(theme::accent(), 0.12))
                    .child(icon(Icon::Gauge, 22., theme::accent_text())),
            )
            .child(
                div()
                    .flex()
                    .flex_col()
                    .child(
                        div()
                            .text_lg()
                            .line_height(px(26.))
                            .font_weight(FontWeight::SEMIBOLD)
                            .child(m::calibration_title()),
                    )
                    .child(
                        div()
                            .text_sm()
                            .text_color(theme::text_muted())
                            .child(subject),
                    ),
            );
        let dialog = div()
            .flex()
            .flex_col()
            .gap_5()
            .w(px(520.))
            .p_6()
            .rounded_2xl()
            .border_1()
            .border_color(theme::border_strong())
            .bg(theme::surface())
            .shadow_lg()
            .child(header)
            .child(
                div()
                    .flex()
                    .flex_col()
                    .gap_3()
                    .p_4()
                    .rounded_xl()
                    .border_1()
                    .border_color(theme::border())
                    .bg(theme::background())
                    .child(div().text_sm().child(instruction))
                    .child(progress(captured, color)),
            )
            .children(
                calibration
                    .error
                    .map(|error| div().text_sm().text_color(theme::bad()).child(error)),
            )
            .child(
                div()
                    .flex()
                    .justify_end()
                    .gap_3()
                    .child(
                        button("close", Tone::Neutral, true, close)
                            .on_click(cx.listener(|this, _, _, cx| this.cancel_calibration(cx))),
                    )
                    .children(confirm),
            );
        Some(
            div()
                .absolute()
                .inset_0()
                .flex()
                .items_center()
                .justify_center()
                .bg(theme::backdrop())
                .occlude()
                .child(dialog),
        )
    }
}
