use std::fmt::{Display, Formatter};

use crate::domain::curves::raw_to_normalized;
use crate::domain::models::ButtonValueMode;

const INLINE_MUTE_MIN: f32 = 9_998.0;
const INLINE_MUTE_MAX: f32 = 10_000.0;
const EXTENDED_BUTTON_MIN: f32 = 9_999.5;
const EXTENDED_BUTTON_ON: f32 = 10_000.5;

#[derive(Debug, Clone, PartialEq)]
pub enum SliderReading {
    Level { normalized: f32, raw: f32 },
    InlineMute,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ButtonReading {
    pub index: usize,
    pub pressed: bool,
}

#[derive(Debug, Clone, PartialEq)]
pub struct ParsedFrame {
    pub sliders: Vec<SliderReading>,
    pub buttons: Vec<ButtonReading>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct ParseOptions {
    pub enable_buttons: bool,
    pub button_mode: ButtonValueMode,
    pub expected_slider_count: Option<usize>,
}

impl Default for ParseOptions {
    fn default() -> Self {
        Self {
            enable_buttons: true,
            button_mode: ButtonValueMode::Auto,
            expected_slider_count: None,
        }
    }
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum ParseFrameError {
    EmptyFrame,
    NonNumericToken(String),
}

impl Display for ParseFrameError {
    fn fmt(&self, f: &mut Formatter<'_>) -> std::fmt::Result {
        match self {
            Self::EmptyFrame => write!(f, "frame is empty"),
            Self::NonNumericToken(token) => write!(f, "invalid numeric token: {token}"),
        }
    }
}

impl std::error::Error for ParseFrameError {}

pub fn parse_serial_frame(
    frame: &str,
    options: ParseOptions,
) -> Result<ParsedFrame, ParseFrameError> {
    let cleaned = frame.trim();
    if cleaned.is_empty() {
        return Err(ParseFrameError::EmptyFrame);
    }

    let mut values = Vec::new();
    for token in cleaned.split('|') {
        let normalized_token = token.trim();
        if normalized_token.is_empty() {
            continue;
        }
        let value = normalized_token
            .parse::<f32>()
            .map_err(|_| ParseFrameError::NonNumericToken(normalized_token.to_string()))?;
        values.push(value);
    }

    if values.is_empty() {
        return Err(ParseFrameError::EmptyFrame);
    }

    let layout = detect_layout(&values, options);
    Ok(build_frame(values, layout))
}

#[derive(Debug, Clone, PartialEq, Eq)]
struct Layout {
    slider_indices: Vec<usize>,
    button_indices: Vec<usize>,
}

fn detect_layout(values: &[f32], options: ParseOptions) -> Layout {
    if !options.enable_buttons {
        return Layout {
            slider_indices: (0..values.len()).collect(),
            button_indices: Vec::new(),
        };
    }

    if let Some(fixed_slider_count) = options.expected_slider_count.filter(|count| *count > 0) {
        return split_with_fixed_slider_count(values, fixed_slider_count, options.button_mode);
    }

    let extended_button_indices: Vec<usize> = values
        .iter()
        .enumerate()
        .filter_map(|(idx, value)| {
            if *value >= EXTENDED_BUTTON_MIN {
                Some(idx)
            } else {
                None
            }
        })
        .collect();

    if !extended_button_indices.is_empty() || options.button_mode == ButtonValueMode::Extended {
        return split_by_extended_buttons(values);
    }

    match options.button_mode {
        ButtonValueMode::LegacyBinary => {
            split_by_legacy_buttons(values, options.expected_slider_count)
        }
        ButtonValueMode::Auto => split_auto(values, options.expected_slider_count),
        ButtonValueMode::Extended => split_by_extended_buttons(values),
    }
}

fn split_with_fixed_slider_count(
    values: &[f32],
    slider_count: usize,
    button_mode: ButtonValueMode,
) -> Layout {
    let slider_end = slider_count.min(values.len());
    let mut slider_indices: Vec<usize> = (0..slider_end).collect();
    let remainder: Vec<usize> = (slider_end..values.len()).collect();

    if remainder.is_empty() {
        return Layout {
            slider_indices,
            button_indices: Vec::new(),
        };
    }

    match button_mode {
        ButtonValueMode::Extended => Layout {
            slider_indices,
            button_indices: remainder,
        },
        ButtonValueMode::LegacyBinary => Layout {
            slider_indices,
            button_indices: remainder,
        },
        ButtonValueMode::Auto => {
            let looks_like_button_segment = remainder.iter().all(|index| {
                let value = values[*index];
                is_binary(value) || value >= EXTENDED_BUTTON_MIN
            });

            if looks_like_button_segment {
                Layout {
                    slider_indices,
                    button_indices: remainder,
                }
            } else {
                slider_indices.extend(remainder);
                Layout {
                    slider_indices,
                    button_indices: Vec::new(),
                }
            }
        }
    }
}

fn split_by_extended_buttons(values: &[f32]) -> Layout {
    let mut slider_indices = Vec::new();
    let mut button_indices = Vec::new();

    for (idx, value) in values.iter().enumerate() {
        if *value >= EXTENDED_BUTTON_MIN {
            button_indices.push(idx);
        } else {
            slider_indices.push(idx);
        }
    }

    Layout {
        slider_indices,
        button_indices,
    }
}

fn split_by_legacy_buttons(values: &[f32], expected_slider_count: Option<usize>) -> Layout {
    let mut slider_indices = Vec::new();
    let mut button_indices = Vec::new();

    if let Some(count) = expected_slider_count {
        for idx in 0..values.len() {
            if idx >= count && is_binary(values[idx]) {
                button_indices.push(idx);
            } else {
                slider_indices.push(idx);
            }
        }
        return Layout {
            slider_indices,
            button_indices,
        };
    }

    let mut split_index = values.len();
    while split_index > 0 && is_binary(values[split_index - 1]) {
        split_index -= 1;
    }

    // Only treat a trailing binary run as buttons if there is at least one non-binary
    // value before it and at least two trailing values. A single trailing 0/1 is
    // often just a real slider edge case, not a button payload.
    let trailing_count = values.len().saturating_sub(split_index);
    if split_index < values.len() && split_index > 0 && trailing_count >= 2 {
        for idx in 0..values.len() {
            if idx < split_index {
                slider_indices.push(idx);
            } else {
                button_indices.push(idx);
            }
        }
    } else {
        slider_indices.extend(0..values.len());
    }

    Layout {
        slider_indices,
        button_indices,
    }
}

fn split_auto(values: &[f32], expected_slider_count: Option<usize>) -> Layout {
    let has_extended_values = values.iter().any(|value| *value >= EXTENDED_BUTTON_MIN);
    if has_extended_values {
        return split_by_extended_buttons(values);
    }

    split_by_legacy_buttons(values, expected_slider_count)
}

fn build_frame(values: Vec<f32>, layout: Layout) -> ParsedFrame {
    let sliders = layout
        .slider_indices
        .into_iter()
        .map(|idx| to_slider_reading(values[idx]))
        .collect::<Vec<_>>();

    let buttons = layout
        .button_indices
        .into_iter()
        .enumerate()
        .map(|(button_index, value_idx)| {
            let value = values[value_idx];
            ButtonReading {
                index: button_index,
                pressed: if value >= EXTENDED_BUTTON_MIN {
                    value >= EXTENDED_BUTTON_ON
                } else {
                    value >= 0.5
                },
            }
        })
        .collect::<Vec<_>>();

    ParsedFrame { sliders, buttons }
}

fn to_slider_reading(value: f32) -> SliderReading {
    if (INLINE_MUTE_MIN..=INLINE_MUTE_MAX).contains(&value) {
        SliderReading::InlineMute
    } else {
        SliderReading::Level {
            normalized: raw_to_normalized(value),
            raw: value,
        }
    }
}

fn is_binary(value: f32) -> bool {
    (value - 0.0).abs() < 0.1 || (value - 1.0).abs() < 0.1
}

#[cfg(test)]
mod tests {
    use crate::domain::models::ButtonValueMode;
    use crate::domain::protocol::{
        parse_serial_frame, ButtonReading, ParseFrameError, ParseOptions, SliderReading,
    };

    #[test]
    fn parses_raw_adc_values() {
        let parsed = parse_serial_frame("0|512|1023", ParseOptions::default()).expect("parses");
        assert_eq!(parsed.buttons.len(), 0);
        assert_eq!(parsed.sliders.len(), 3);
        assert_eq!(
            parsed.sliders[0],
            SliderReading::Level {
                normalized: 0.0,
                raw: 0.0
            }
        );
    }

    #[test]
    fn parses_inline_mute_value() {
        let parsed = parse_serial_frame("123|9999|800", ParseOptions::default()).expect("parses");
        assert_eq!(parsed.sliders[1], SliderReading::InlineMute);
    }

    #[test]
    fn parses_extended_button_protocol() {
        let parsed =
            parse_serial_frame("512|800|10000|10001", ParseOptions::default()).expect("parses");
        assert_eq!(parsed.sliders.len(), 2);
        assert_eq!(
            parsed.buttons,
            vec![
                ButtonReading {
                    index: 0,
                    pressed: false
                },
                ButtonReading {
                    index: 1,
                    pressed: true
                }
            ]
        );
    }

    #[test]
    fn parses_legacy_binary_buttons_with_expected_slider_count() {
        let parsed = parse_serial_frame(
            "0|512|1023|0|1|0",
            ParseOptions {
                enable_buttons: true,
                button_mode: ButtonValueMode::LegacyBinary,
                expected_slider_count: Some(3),
            },
        )
        .expect("parses");

        assert_eq!(parsed.sliders.len(), 3);
        assert_eq!(
            parsed.buttons,
            vec![
                ButtonReading {
                    index: 0,
                    pressed: false
                },
                ButtonReading {
                    index: 1,
                    pressed: true
                },
                ButtonReading {
                    index: 2,
                    pressed: false
                }
            ]
        );
    }

    #[test]
    fn auto_mode_keeps_all_sliders_when_no_trailing_binary_segment_exists() {
        let parsed =
            parse_serial_frame("0|1|0|1", ParseOptions::default()).expect("parses slider-only");
        assert_eq!(parsed.sliders.len(), 4);
        assert!(parsed.buttons.is_empty());
    }

    #[test]
    fn auto_mode_detects_trailing_legacy_buttons() {
        let parsed = parse_serial_frame("512|256|0|1", ParseOptions::default()).expect("parses");
        assert_eq!(parsed.sliders.len(), 2);
        assert_eq!(
            parsed.buttons,
            vec![
                ButtonReading {
                    index: 0,
                    pressed: false
                },
                ButtonReading {
                    index: 1,
                    pressed: true
                }
            ]
        );
    }

    #[test]
    fn fixed_slider_count_prevents_zero_values_from_being_reordered() {
        let parsed = parse_serial_frame(
            "0|1023|0|10|20",
            ParseOptions {
                enable_buttons: true,
                button_mode: ButtonValueMode::Auto,
                expected_slider_count: Some(5),
            },
        )
        .expect("parses");

        assert_eq!(parsed.sliders.len(), 5);
        assert!(parsed.buttons.is_empty());
        assert_eq!(
            parsed.sliders[0],
            SliderReading::Level {
                normalized: 0.0,
                raw: 0.0
            }
        );
    }

    #[test]
    fn fixed_slider_count_splits_appended_legacy_buttons() {
        let parsed = parse_serial_frame(
            "400|500|600|1|0",
            ParseOptions {
                enable_buttons: true,
                button_mode: ButtonValueMode::Auto,
                expected_slider_count: Some(3),
            },
        )
        .expect("parses");

        assert_eq!(parsed.sliders.len(), 3);
        assert_eq!(
            parsed.buttons,
            vec![
                ButtonReading {
                    index: 0,
                    pressed: true
                },
                ButtonReading {
                    index: 1,
                    pressed: false
                }
            ]
        );
    }

    #[test]
    fn rejects_non_numeric_token() {
        let err = parse_serial_frame("512|abc|100", ParseOptions::default())
            .expect_err("must reject bad token");
        assert_eq!(err, ParseFrameError::NonNumericToken("abc".to_string()));
    }

    #[test]
    fn rejects_empty_frame() {
        let err = parse_serial_frame("  ", ParseOptions::default()).expect_err("must fail");
        assert_eq!(err, ParseFrameError::EmptyFrame);
    }

    #[test]
    fn disabling_buttons_keeps_all_values_as_sliders() {
        let parsed = parse_serial_frame(
            "512|256|0|1",
            ParseOptions {
                enable_buttons: false,
                button_mode: ButtonValueMode::Auto,
                expected_slider_count: None,
            },
        )
        .expect("parses");
        assert_eq!(parsed.sliders.len(), 4);
        assert!(parsed.buttons.is_empty());
    }
}
