//! Turns slider frames into the levels each target should have.

use crate::domain::{
    calibration::CalibrationProfile,
    curves::shape,
    protocol::{Frame, Reading},
    settings::{Settings, Target, TargetKind, process_key},
};

/// Changes smaller than this are inaudible and not worth a system call.
const STEP: f32 = 0.004;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Volume {
    pub level: f32,
    pub muted: bool,
}

impl Volume {
    /// Whether a target last set to `applied` needs to be set again.
    pub fn differs_from(self, applied: Option<Self>) -> bool {
        applied.is_none_or(|applied| {
            let at_end = self.level == 0.0 || self.level == 1.0;
            self.muted != applied.muted
                || (self.level - applied.level).abs() >= STEP
                || (at_end && self.level != applied.level)
        })
    }

    /// The bottom of the slider means silence, not "very quiet".
    pub fn is_silent(self) -> bool {
        self.muted || self.level < 0.01
    }
}

#[derive(Debug, Clone, Default)]
pub struct Channel {
    calibration: Option<CalibrationProfile>,
    raw: Option<f32>,
    position: f32,
    pub level: f32,
    pub muted: bool,
}

/// A distinct target and the channels that drive it.
#[derive(Debug)]
pub struct Output {
    pub target: Target,
    /// [`process_key`] of the name, for process targets.
    process: String,
    channels: Vec<usize>,
}

#[derive(Debug, Default)]
pub struct Mixer {
    channels: Vec<Channel>,
    outputs: Vec<Output>,
    excluded: Vec<String>,
    invert: bool,
    exponent: Option<f32>,
}

impl Mixer {
    /// Takes over new settings, keeping the current slider positions.
    pub fn configure(&mut self, settings: &Settings) {
        self.invert = settings.invert_sliders;
        self.exponent = settings
            .use_exponential_volume
            .then_some(settings.exponential_volume_factor);
        self.excluded = settings
            .excluded_from_unmapped
            .iter()
            .map(|n| process_key(n))
            .collect();

        self.outputs.clear();
        for (index, targets) in settings.slider_targets.iter().enumerate() {
            for target in targets {
                match self
                    .outputs
                    .iter_mut()
                    .find(|output| output.target.is_same(target))
                {
                    Some(output) if output.channels.contains(&index) => {}
                    Some(output) => output.channels.push(index),
                    None => self.outputs.push(Output {
                        process: process_key(&target.name),
                        target: target.clone(),
                        channels: vec![index],
                    }),
                }
            }
        }

        for (index, channel) in self.channels.iter_mut().enumerate() {
            channel.calibration = settings.calibration(index).copied();
            if let Some(raw) = channel.raw {
                channel.position = match channel.calibration {
                    // Nothing to hold on to: the old position came from other settings.
                    Some(profile) => profile.map(raw, f32::NAN),
                    None => raw,
                };
                channel.level = shape(channel.position, self.invert, self.exponent);
            }
        }
        // Channels show up with the first frame; keep their calibration ready.
        for index in self.channels.len()..settings.serial.mixer_calibration.len() {
            self.channels.push(Channel {
                calibration: settings.calibration(index).copied(),
                ..Channel::default()
            });
        }
    }

    /// Returns whether any channel changed.
    pub fn frame(&mut self, frame: &Frame) -> bool {
        let readings = frame.readings();
        if self.channels.len() < readings.len() {
            self.channels.resize_with(readings.len(), Channel::default);
        }
        let mut changed = false;
        for (channel, reading) in self.channels.iter_mut().zip(readings) {
            let muted = match *reading {
                Reading::Muted => true,
                Reading::Level(raw) => {
                    let first = channel.raw.replace(raw).is_none();
                    let previous = if first { f32::NAN } else { channel.position };
                    channel.position = channel
                        .calibration
                        .map_or(raw, |profile| profile.map(raw, previous));
                    let level = shape(channel.position, self.invert, self.exponent);
                    changed |= first || level != channel.level;
                    channel.level = level;
                    false
                }
            };
            changed |= muted != channel.muted;
            channel.muted = muted;
        }
        changed
    }

    /// Channels the board has reported so far.
    pub fn channels(&self) -> impl Iterator<Item = &Channel> {
        self.channels
            .iter()
            .take_while(|channel| channel.raw.is_some() || channel.muted)
    }

    pub fn outputs(&self) -> &[Output] {
        &self.outputs
    }

    /// What an output should be set to; `None` until its sliders report in.
    /// With several sliders on one target, the highest one that is not muted wins.
    pub fn volume(&self, output: usize) -> Option<Volume> {
        let mut volume: Option<Volume> = None;
        for channel in &self.outputs.get(output)?.channels {
            let Some(channel) = self.channels.get(*channel) else {
                continue;
            };
            let level = match (channel.raw, channel.muted) {
                (_, true) => None,
                (Some(_), false) => Some(channel.level),
                (None, false) => continue,
            };
            let best = volume.get_or_insert(Volume {
                level: 0.0,
                muted: true,
            });
            if let Some(level) = level {
                best.level = best.level.max(level);
                best.muted = false;
            }
        }
        volume
    }

    /// The output that controls a program's audio session.
    pub fn route(&self, process: &str) -> Option<usize> {
        let by_name = self.outputs.iter().position(|output| {
            output.target.kind == TargetKind::Process && output.process == process
        });
        by_name.or_else(|| {
            let excluded = self.excluded.iter().any(|name| name == process);
            if excluded {
                None
            } else {
                self.find(TargetKind::Unmapped)
            }
        })
    }

    pub fn find(&self, kind: TargetKind) -> Option<usize> {
        self.outputs
            .iter()
            .position(|output| output.target.kind == kind)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::domain::protocol::FrameReader;

    fn target(kind: TargetKind, name: &str) -> Target {
        Target {
            kind,
            name: name.into(),
        }
    }

    fn settings(channels: &[&[(TargetKind, &str)]]) -> Settings {
        Settings {
            slider_targets: channels
                .iter()
                .map(|targets| {
                    targets
                        .iter()
                        .map(|(kind, name)| target(*kind, name))
                        .collect()
                })
                .collect(),
            ..Settings::default()
        }
    }

    fn mixer(settings: &Settings, line: &str) -> Mixer {
        let mut mixer = Mixer::default();
        mixer.configure(settings);
        feed(&mut mixer, line);
        mixer
    }

    fn feed(mixer: &mut Mixer, line: &str) -> bool {
        let mut changed = false;
        FrameReader::default().push(format!("\n{line}\n{line}\n").as_bytes(), |frame| {
            changed = mixer.frame(&frame)
        });
        changed
    }

    use TargetKind::{Master, Process, Unmapped};

    #[test]
    fn nothing_is_set_before_the_first_frame() {
        let mut mixer = Mixer::default();
        mixer.configure(&settings(&[&[(Master, "master")]]));
        assert_eq!(mixer.volume(0), None);
        assert_eq!(mixer.channels().count(), 0);
    }

    #[test]
    fn programs_match_by_exact_name() {
        let mixer = mixer(
            &settings(&[&[(Process, "Steam.exe")], &[(Unmapped, "unmapped")]]),
            "0|1023",
        );
        assert_eq!(mixer.route("steam"), Some(0));
        assert_eq!(mixer.route("steamwebhelper"), Some(1));
        assert_eq!(mixer.route("explorer"), None, "excluded from unmapped");
    }

    #[test]
    fn highest_unmuted_slider_wins_a_shared_target() {
        let shared = settings(&[&[(Process, "a.exe")], &[(Process, "A")]]);
        assert_eq!(
            mixer(&shared, "0|1023").volume(0),
            Some(Volume {
                level: 1.0,
                muted: false
            })
        );
        assert_eq!(
            mixer(&shared, "0|9999").volume(0),
            Some(Volume {
                level: 0.0,
                muted: false
            })
        );
        assert_eq!(
            mixer(&shared, "9999|9999").volume(0),
            Some(Volume {
                level: 0.0,
                muted: true
            })
        );
    }

    #[test]
    fn missing_sliders_leave_their_target_alone() {
        let mixer = mixer(
            &settings(&[&[(Master, "")], &[], &[(Process, "a")]]),
            "1023|0",
        );
        assert!(mixer.volume(0).is_some());
        assert_eq!(mixer.volume(1), None);
    }

    #[test]
    fn unchanged_frames_report_no_change() {
        let mut mixer = mixer(&settings(&[&[(Master, "")]]), "500|10");
        assert!(!feed(&mut mixer, "500|10"));
        assert!(feed(&mut mixer, "600|10"));
    }

    #[test]
    fn new_settings_apply_to_the_current_position() {
        let mut settings = settings(&[&[(Master, "")]]);
        let mut mixer = mixer(&settings, "0");
        settings.invert_sliders = true;
        mixer.configure(&settings);
        assert_eq!(mixer.volume(0).unwrap().level, 1.0);
    }

    #[test]
    fn tiny_changes_are_skipped_except_at_the_ends() {
        let at = |level| Volume {
            level,
            muted: false,
        };
        assert!(at(0.5).differs_from(None));
        assert!(!at(0.502).differs_from(Some(at(0.5))));
        assert!(at(0.51).differs_from(Some(at(0.5))));
        assert!(at(1.0).differs_from(Some(at(0.998))));
        assert!(
            Volume {
                level: 0.5,
                muted: true
            }
            .differs_from(Some(at(0.5)))
        );
    }
}
