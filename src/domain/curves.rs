/// Maps a wire value to `0.0..=1.0`. Boards send either raw ADC counts
/// (0–1023) or fractions; `1` is a count.
pub fn raw_to_normalized(value: f32) -> f32 {
    if value > 0.0 && value < 1.0 {
        value
    } else {
        (value / 1023.0).clamp(0.0, 1.0)
    }
}

/// Applies the user's response curve to a calibrated slider position.
pub fn shape(position: f32, invert: bool, exponent: Option<f32>) -> f32 {
    let position = position.clamp(0.0, 1.0);
    let position = if invert { 1.0 - position } else { position };
    exponent.map_or(position, |factor| position.powf(factor.max(1.0)))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn raw_values_and_fractions_are_normalized() {
        assert!((raw_to_normalized(512.0) - 0.5005).abs() < 0.001);
        assert_eq!(raw_to_normalized(0.25), 0.25);
        assert_eq!(raw_to_normalized(1.0), 1.0 / 1023.0);
        assert_eq!(raw_to_normalized(-10.0), 0.0);
        assert_eq!(raw_to_normalized(2_048.0), 1.0);
    }

    #[test]
    fn shape_inverts_before_the_curve() {
        assert_eq!(shape(0.2, false, None), 0.2);
        assert!((shape(0.2, true, None) - 0.8).abs() < f32::EPSILON);
        assert!((shape(0.5, false, Some(2.0)) - 0.25).abs() < f32::EPSILON);
        assert!((shape(0.5, false, Some(0.1)) - 0.5).abs() < f32::EPSILON);
        assert_eq!(shape(1.0, true, Some(2.0)), 0.0);
    }
}
