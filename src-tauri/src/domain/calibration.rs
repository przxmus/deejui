use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MixerCalibrationProfile {
    pub min_input: f32,
    pub max_input: f32,
    pub noise_gate: f32,
    pub edge_snap: f32,
}

#[derive(Debug, Clone, Copy, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CalibrationQuality {
    pub min_jitter: f32,
    pub max_jitter: f32,
    pub effective_range: f32,
}

#[derive(Debug, Clone, Copy, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct MixerCalibrationResult {
    pub profile: MixerCalibrationProfile,
    pub quality: CalibrationQuality,
}

pub fn calibrate_mixer(min_samples: &[f32], max_samples: &[f32]) -> Option<MixerCalibrationResult> {
    if min_samples.len() < 20 || max_samples.len() < 20 {
        return None;
    }

    let min_p05 = percentile(min_samples, 0.05);
    let min_p95 = percentile(min_samples, 0.95);
    let max_p05 = percentile(max_samples, 0.05);
    let max_p95 = percentile(max_samples, 0.95);

    let min_jitter = (min_p95 - min_p05).max(0.0);
    let max_jitter = (max_p95 - max_p05).max(0.0);

    let min_anchor = percentile(min_samples, 0.90);
    let max_anchor = percentile(max_samples, 0.10);

    let raw_range = (max_anchor - min_anchor).clamp(0.02, 1.0);
    // Keep a stronger floor for calibrated noise gating so light potentiometer
    // jitter does not leak into volume updates right after calibration.
    let noise_gate = (min_jitter.max(max_jitter) * 1.2).clamp(0.004, 0.1);
    let edge_snap = (noise_gate * 2.4).clamp(0.015, 0.24);
    let min_input = (min_anchor - noise_gate * 0.6).clamp(0.0, 0.98);
    let max_input = (max_anchor + noise_gate * 0.6).clamp(min_input + 0.02, 1.0);

    Some(MixerCalibrationResult {
        profile: MixerCalibrationProfile {
            min_input,
            max_input,
            noise_gate,
            edge_snap,
        },
        quality: CalibrationQuality {
            min_jitter,
            max_jitter,
            effective_range: raw_range,
        },
    })
}

pub fn map_with_calibration(input: f32, profile: &MixerCalibrationProfile, previous: f32) -> f32 {
    let bounded = input.clamp(0.0, 1.0);
    let min_input = profile.min_input.clamp(0.0, 0.98);
    let max_input = profile.max_input.clamp(min_input + 0.02, 1.0);
    let denominator = (max_input - min_input).max(0.02);
    let mut normalized = ((bounded - min_input) / denominator).clamp(0.0, 1.0);

    if normalized <= profile.edge_snap {
        normalized = 0.0;
    } else if normalized >= 1.0 - profile.edge_snap {
        normalized = 1.0;
    }

    let edge_boost = if normalized <= 0.08 || normalized >= 0.92 {
        0.006
    } else {
        0.0
    };
    let stability_gate = (((profile.noise_gate / denominator) * 3.25).clamp(0.016, 0.09)
        + edge_boost)
        .clamp(0.016, 0.1);
    if (normalized - previous).abs() < stability_gate {
        previous.clamp(0.0, 1.0)
    } else {
        normalized
    }
}

fn percentile(values: &[f32], p: f32) -> f32 {
    if values.is_empty() {
        return 0.0;
    }

    let mut sorted = values
        .iter()
        .copied()
        .filter(|value| value.is_finite())
        .collect::<Vec<_>>();
    if sorted.is_empty() {
        return 0.0;
    }
    sorted.sort_by(|a, b| a.partial_cmp(b).unwrap_or(std::cmp::Ordering::Equal));

    let index = ((sorted.len() - 1) as f32 * p.clamp(0.0, 1.0)).round() as usize;
    sorted[index.min(sorted.len() - 1)]
}

#[cfg(test)]
mod tests {
    use super::{calibrate_mixer, map_with_calibration, MixerCalibrationProfile};

    #[test]
    fn calibrates_clipped_ranges_to_full_output() {
        let min_samples = vec![0.08; 50];
        let max_samples = vec![0.91; 50];
        let result = calibrate_mixer(&min_samples, &max_samples).expect("calibration should pass");

        let near_min = map_with_calibration(0.08, &result.profile, 0.0);
        let near_max = map_with_calibration(0.91, &result.profile, 0.0);
        assert!(near_min <= 0.01);
        assert!(near_max >= 0.99);
    }

    #[test]
    fn suppresses_micro_jitter_around_previous_value() {
        let profile = MixerCalibrationProfile {
            min_input: 0.05,
            max_input: 0.95,
            noise_gate: 0.03,
            edge_snap: 0.04,
        };

        let previous = 0.45;
        let output = map_with_calibration(0.458, &profile, previous);
        assert!((output - previous).abs() < f32::EPSILON);
    }

    #[test]
    fn suppresses_one_percent_mid_range_jitter_even_with_clean_edges() {
        let profile = MixerCalibrationProfile {
            min_input: 0.0,
            max_input: 1.0,
            noise_gate: 0.002,
            edge_snap: 0.01,
        };

        let output = map_with_calibration(0.76, &profile, 0.75);
        assert!((output - 0.75).abs() < f32::EPSILON);
    }

    #[test]
    fn still_allows_intentional_mid_range_moves() {
        let profile = MixerCalibrationProfile {
            min_input: 0.0,
            max_input: 1.0,
            noise_gate: 0.002,
            edge_snap: 0.01,
        };

        let output = map_with_calibration(0.78, &profile, 0.75);
        assert!((output - 0.78).abs() < f32::EPSILON);
    }

    #[test]
    fn suppresses_one_and_half_percent_mid_range_jitter() {
        let profile = MixerCalibrationProfile {
            min_input: 0.0,
            max_input: 1.0,
            noise_gate: 0.004,
            edge_snap: 0.015,
        };

        let output = map_with_calibration(0.765, &profile, 0.75);
        assert!((output - 0.75).abs() < f32::EPSILON);
    }

    #[test]
    fn calibration_requires_enough_samples() {
        let min_samples = vec![0.0; 5];
        let max_samples = vec![1.0; 5];
        assert!(calibrate_mixer(&min_samples, &max_samples).is_none());
    }
}
