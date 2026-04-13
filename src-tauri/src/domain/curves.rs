pub fn raw_to_normalized(value: f32) -> f32 {
    if value > 0.0 && value < 1.0 {
        value.clamp(0.0, 1.0)
    } else {
        (value / 1023.0).clamp(0.0, 1.0)
    }
}

pub fn maybe_invert(value: f32, invert: bool) -> f32 {
    if invert {
        1.0 - value.clamp(0.0, 1.0)
    } else {
        value.clamp(0.0, 1.0)
    }
}

pub fn maybe_exponential(value: f32, enabled: bool, factor: f32) -> f32 {
    let x = value.clamp(0.0, 1.0);
    if !enabled {
        return x;
    }

    let safe_factor = factor.max(1.0);
    x.powf(safe_factor)
}

pub fn smooth_step(previous: f32, next: f32, smoothing_factor: f32) -> f32 {
    let alpha = smoothing_factor.clamp(0.0, 1.0);
    (previous + alpha * (next - previous)).clamp(0.0, 1.0)
}

#[cfg(test)]
mod tests {
    use super::{maybe_exponential, maybe_invert, raw_to_normalized, smooth_step};

    #[test]
    fn raw_to_normalized_supports_raw_and_normalized_ranges() {
        assert!((raw_to_normalized(512.0) - 0.5005).abs() < 0.001);
        assert!((raw_to_normalized(0.25) - 0.25).abs() < f32::EPSILON);
        assert!((raw_to_normalized(1.0) - (1.0 / 1023.0)).abs() < f32::EPSILON);
        assert_eq!(raw_to_normalized(-10.0), 0.0);
        assert_eq!(raw_to_normalized(2_048.0), 1.0);
    }

    #[test]
    fn invert_respects_flag() {
        assert_eq!(maybe_invert(0.2, false), 0.2);
        assert!((maybe_invert(0.2, true) - 0.8).abs() < f32::EPSILON);
    }

    #[test]
    fn exponential_curve_applies_only_when_enabled() {
        assert!((maybe_exponential(0.5, false, 2.0) - 0.5).abs() < f32::EPSILON);
        assert!((maybe_exponential(0.5, true, 2.0) - 0.25).abs() < 0.0001);
        assert!((maybe_exponential(0.5, true, 0.1) - 0.5).abs() < f32::EPSILON);
    }

    #[test]
    fn smoothing_moves_towards_target() {
        assert_eq!(smooth_step(0.2, 0.8, 0.0), 0.2);
        assert_eq!(smooth_step(0.2, 0.8, 1.0), 0.8);
        assert!((smooth_step(0.2, 0.8, 0.5) - 0.5).abs() < f32::EPSILON);
    }
}
