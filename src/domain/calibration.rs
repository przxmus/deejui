use serde::{Deserialize, Serialize};

/// Samples needed at each end; about 0.7 s at the usual 30 frames per second.
pub const MIN_SAMPLES: usize = 20;
/// A slider that travels less than this was not moved between the two steps.
const MIN_TRAVEL: f32 = 0.1;

#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CalibrationProfile {
    pub min_input: f32,
    pub max_input: f32,
    pub noise_gate: f32,
    pub edge_snap: f32,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum CalibrationError {
    NotEnoughSamples,
    NotMoved,
}

impl CalibrationProfile {
    pub fn is_usable(&self) -> bool {
        self.max_input - self.min_input >= MIN_TRAVEL * 0.5
    }

    /// Builds a profile from samples taken with the slider held at each end.
    pub fn from_samples(min: &[f32], max: &[f32]) -> Result<Self, CalibrationError> {
        if min.len() < MIN_SAMPLES || max.len() < MIN_SAMPLES {
            return Err(CalibrationError::NotEnoughSamples);
        }
        let (min, max) = (sorted(min), sorted(max));
        let jitter = |samples: &[f32]| percentile(samples, 0.95) - percentile(samples, 0.05);

        let min_anchor = percentile(&min, 0.90);
        let max_anchor = percentile(&max, 0.10);
        if max_anchor - min_anchor < MIN_TRAVEL {
            return Err(CalibrationError::NotMoved);
        }

        // Keep a floor under the gate so light potentiometer jitter does not
        // leak into volume updates right after calibration.
        let noise_gate = (jitter(&min).max(jitter(&max)) * 1.2).clamp(0.004, 0.1);
        let min_input = (min_anchor - noise_gate * 0.6).clamp(0.0, 0.98);
        Ok(Self {
            min_input,
            max_input: (max_anchor + noise_gate * 0.6).clamp(min_input + 0.02, 1.0),
            noise_gate,
            edge_snap: (noise_gate * 2.4).clamp(0.015, 0.24),
        })
    }

    /// Maps a reading to a position, holding `previous` while the change is noise.
    pub fn map(&self, input: f32, previous: f32) -> f32 {
        let min_input = self.min_input.clamp(0.0, 0.98);
        let range = (self.max_input.clamp(min_input + 0.02, 1.0) - min_input).max(0.02);
        let position = ((input - min_input) / range).clamp(0.0, 1.0);

        // The ends always win over the noise gate. Otherwise a slider that
        // creeps to the bottom gets stuck at 1–2% and never goes silent.
        if position <= self.edge_snap {
            return 0.0;
        }
        if position >= 1.0 - self.edge_snap {
            return 1.0;
        }

        let near_edge = position <= 0.08 || position >= 0.92;
        let gate = ((self.noise_gate / range * 3.25).clamp(0.016, 0.09)
            + if near_edge { 0.006 } else { 0.0 })
        .clamp(0.016, 0.1);
        if (position - previous).abs() < gate {
            previous.clamp(0.0, 1.0)
        } else {
            position
        }
    }
}

fn sorted(samples: &[f32]) -> Vec<f32> {
    let mut sorted = samples.to_vec();
    sorted.sort_by(f32::total_cmp);
    sorted
}

fn percentile(sorted: &[f32], p: f32) -> f32 {
    sorted[((sorted.len() - 1) as f32 * p).round() as usize]
}

#[cfg(test)]
mod tests {
    use super::*;

    const CLEAN: CalibrationProfile = CalibrationProfile {
        min_input: 0.0,
        max_input: 1.0,
        noise_gate: 0.004,
        edge_snap: 0.015,
    };

    #[test]
    fn clipped_ranges_reach_both_ends() {
        let profile = CalibrationProfile::from_samples(&[0.08; 50], &[0.91; 50]).unwrap();
        assert_eq!(profile.map(0.08, 0.5), 0.0);
        assert_eq!(profile.map(0.91, 0.5), 1.0);
    }

    #[test]
    fn holds_the_value_through_jitter_but_follows_real_moves() {
        assert_eq!(CLEAN.map(0.765, 0.75), 0.75);
        assert_eq!(CLEAN.map(0.78, 0.75), 0.78);
    }

    #[test]
    fn slow_moves_reach_silence_and_full_volume() {
        let sweep = |values: &mut dyn Iterator<Item = i32>, start: f32| {
            values.fold(start, |previous, step| {
                CLEAN.map(step as f32 / 1000.0, previous)
            })
        };
        assert_eq!(sweep(&mut (0..=30).rev(), 0.03), 0.0);
        assert_eq!(sweep(&mut (970..=1000), 0.97), 1.0);
    }

    #[test]
    fn rejects_short_captures_and_unmoved_sliders() {
        assert_eq!(
            CalibrationProfile::from_samples(&[0.0; 5], &[1.0; 5]),
            Err(CalibrationError::NotEnoughSamples)
        );
        assert_eq!(
            CalibrationProfile::from_samples(&[0.0; 50], &[0.001; 50]),
            Err(CalibrationError::NotMoved)
        );
    }
}
