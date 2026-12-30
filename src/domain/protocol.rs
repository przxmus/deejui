//! The deej wire format: one line per frame, values separated by `|`.

use crate::domain::curves::raw_to_normalized;

pub const MAX_CHANNELS: usize = 32;
/// Boards report a muted slider as 9998–10000 in place of its value.
const MUTED: std::ops::RangeInclusive<f32> = 9_998.0..=10_000.0;
/// Longest line worth buffering; anything longer is not a deej board.
const MAX_LINE: usize = 512;

#[derive(Debug, Clone, Copy, PartialEq)]
pub enum Reading {
    /// Slider position, `0.0..=1.0`, before calibration.
    Level(f32),
    Muted,
}

/// One reading per slider. Fixed size, so frames never allocate.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Frame {
    readings: [Reading; MAX_CHANNELS],
    len: usize,
}

impl Frame {
    pub fn readings(&self) -> &[Reading] {
        &self.readings[..self.len]
    }

    fn parse(line: &[u8]) -> Option<Self> {
        let line = std::str::from_utf8(line).ok()?.trim();
        let mut frame = Self {
            readings: [Reading::Muted; MAX_CHANNELS],
            len: 0,
        };
        for token in line.split('|') {
            let value = token
                .trim()
                .parse::<f32>()
                .ok()
                .filter(|value| value.is_finite())?;
            *frame.readings.get_mut(frame.len)? = if MUTED.contains(&value) {
                Reading::Muted
            } else {
                Reading::Level(raw_to_normalized(value))
            };
            frame.len += 1;
        }
        Some(frame)
    }
}

/// Reassembles frames from a raw byte stream and drops the ones that cannot
/// be trusted.
///
/// A port is usually opened in the middle of a line, and boards reset when it
/// opens, so `1008|419|434|85|0` can arrive as `34|85|0`. Taking that at face
/// value would put volumes on the wrong channels for a moment. A frame only
/// counts once another one with the same number of sliders confirms it.
#[derive(Debug, Default)]
pub struct FrameReader {
    line: Vec<u8>,
    synced: bool,
    channels: usize,
    candidate: usize,
    streak: u8,
}

impl FrameReader {
    /// Matching frames needed to accept the first slider count.
    const CONFIRM_FIRST: u8 = 2;
    /// Matching frames needed to accept a different count later on.
    const CONFIRM_CHANGE: u8 = 5;

    /// Feeds bytes in and calls `on_frame` for every valid frame they complete.
    pub fn push(&mut self, bytes: &[u8], mut on_frame: impl FnMut(Frame)) {
        for &byte in bytes {
            if byte != b'\n' {
                if self.line.len() < MAX_LINE {
                    self.line.push(byte);
                } else {
                    self.synced = false;
                }
                continue;
            }
            // Whatever came before the first newline may be half a line.
            let complete = std::mem::replace(&mut self.synced, true);
            let frame = complete.then(|| Frame::parse(&self.line)).flatten();
            self.line.clear();
            if let Some(frame) = frame.filter(|frame| self.confirm(frame.len)) {
                on_frame(frame);
            }
        }
    }

    fn confirm(&mut self, len: usize) -> bool {
        if len == self.channels {
            self.streak = 0;
            return true;
        }
        self.streak = if len == self.candidate {
            self.streak + 1
        } else {
            1
        };
        self.candidate = len;
        let needed = if self.channels == 0 {
            Self::CONFIRM_FIRST
        } else {
            Self::CONFIRM_CHANGE
        };
        if self.streak < needed {
            return false;
        }
        self.channels = len;
        self.streak = 0;
        true
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn read(reader: &mut FrameReader, text: &str) -> Vec<Vec<Reading>> {
        let mut frames = Vec::new();
        reader.push(text.as_bytes(), |frame| {
            frames.push(frame.readings().to_vec())
        });
        frames
    }

    #[test]
    fn parses_levels_and_inline_mute() {
        let frame = Frame::parse(b"0|9999|1023\r").unwrap();
        assert_eq!(
            frame.readings(),
            [Reading::Level(0.0), Reading::Muted, Reading::Level(1.0)]
        );
    }

    #[test]
    fn rejects_garbage() {
        for line in ["", "512|abc|100", "0|0|?1008|1", "1||2", "1|NaN", "1|inf"] {
            assert_eq!(Frame::parse(line.as_bytes()), None, "{line}");
        }
        assert_eq!(Frame::parse(&[b'1', 0xff, 0xfe]), None);
        assert_eq!(
            Frame::parse("1|".repeat(40).trim_end_matches('|').as_bytes()),
            None
        );
    }

    #[test]
    fn ignores_the_cut_off_line_after_opening() {
        let mut reader = FrameReader::default();
        // Captured from a real CH340 board.
        let frames = read(
            &mut reader,
            "34|548|84|0|0|0\r\n1007|419|434|549|84|0|0|0\r\n",
        );
        assert!(frames.is_empty());
        let frames = read(&mut reader, "1008|419|434|549|85|0|0|0\r\n");
        assert_eq!(frames.len(), 1);
        assert_eq!(frames[0].len(), 8);
    }

    #[test]
    fn ignores_lines_mangled_by_a_board_reset() {
        let mut reader = FrameReader::default();
        read(&mut reader, "\n1|2|3|4\n1|2|3|4\n");
        assert!(read(&mut reader, "1|2|3\n").is_empty());
        assert!(read(&mut reader, "3|4?1|2|3|4\n").is_empty());
        assert_eq!(read(&mut reader, "1|2|3|4\n").len(), 1);
    }

    #[test]
    fn follows_a_lasting_change_of_slider_count() {
        let mut reader = FrameReader::default();
        read(&mut reader, "\n1|2|3|4\n1|2|3|4\n");
        assert_eq!(read(&mut reader, &"5|6\n".repeat(6)).len(), 2);
    }

    #[test]
    fn survives_endless_lines() {
        let mut reader = FrameReader::default();
        read(&mut reader, "\n");
        read(&mut reader, &"9".repeat(100_000));
        assert!(reader.line.len() <= MAX_LINE);
        assert_eq!(read(&mut reader, "\n1|2\n1|2\n").len(), 1);
    }

    #[test]
    fn reassembles_split_chunks() {
        let mut reader = FrameReader::default();
        assert!(read(&mut reader, "\n1|2\n1").is_empty());
        assert_eq!(read(&mut reader, "|2\n").len(), 1);
    }
}
