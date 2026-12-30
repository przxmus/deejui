//! Colors and sizes. One dark theme.

use gpui::{Hsla, Rgba, px, rgb, rgba};

pub const FONT: &str = "Segoe UI";
pub const MONO: &str = "Consolas";

pub fn background() -> Rgba {
    rgb(0x0a0a0c)
}
pub fn sidebar() -> Rgba {
    rgb(0x09090b)
}
/// Card body.
pub fn surface() -> Rgba {
    rgb(0x111114)
}
/// Card header and footer.
pub fn surface_raised() -> Rgba {
    rgb(0x151518)
}
/// Buttons, inputs and menus.
pub fn control() -> Rgba {
    rgb(0x18181b)
}
pub fn control_hover() -> Rgba {
    rgb(0x27272a)
}
pub fn border() -> Rgba {
    rgb(0x1f1f23)
}
pub fn border_strong() -> Rgba {
    rgb(0x2e2e33)
}

pub fn text() -> Rgba {
    rgb(0xf4f4f5)
}
pub fn text_secondary() -> Rgba {
    rgb(0xd4d4d8)
}
pub fn text_muted() -> Rgba {
    rgb(0xa1a1aa)
}
pub fn text_faint() -> Rgba {
    rgb(0x7c7c86)
}

pub fn accent() -> Rgba {
    rgb(0x6366f1)
}
pub fn accent_hover() -> Rgba {
    rgb(0x7c83f7)
}
pub fn accent_text() -> Rgba {
    rgb(0x818cf8)
}
pub fn good() -> Rgba {
    rgb(0x34d399)
}
pub fn warning() -> Rgba {
    rgb(0xf59e0b)
}
pub fn bad() -> Rgba {
    rgb(0xfb7185)
}
pub fn backdrop() -> Rgba {
    rgba(0x09090bd9)
}

/// The same color, mostly see-through, for tinted backgrounds.
pub fn tint(color: Rgba, opacity: f32) -> Hsla {
    Hsla::from(color).opacity(opacity)
}

pub fn control_height() -> gpui::Pixels {
    px(36.)
}
