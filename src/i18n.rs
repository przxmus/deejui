//! User-facing text. `messages/*.json` are the source; `build.rs` turns every
//! key into a function in [`m`].

use std::sync::atomic::{AtomicUsize, Ordering};

use windows::Win32::Globalization::GetUserDefaultUILanguage;

include!(concat!(env!("OUT_DIR"), "/messages.rs"));

static LOCALE: AtomicUsize = AtomicUsize::new(0);

fn locale_index() -> usize {
    LOCALE.load(Ordering::Relaxed)
}

pub fn locale() -> &'static str {
    LOCALES[locale_index()]
}

/// Switches to `language`, or to the Windows display language if it is `None`
/// or unknown.
pub fn set_locale(language: Option<&str>) {
    let find = |wanted: &str| LOCALES.iter().position(|locale| *locale == wanted);
    let index = language
        .and_then(find)
        .or_else(|| find(system_language()))
        .unwrap_or(0);
    LOCALE.store(index, Ordering::Relaxed);
}

fn system_language() -> &'static str {
    const LANG_POLISH: u16 = 0x15;
    // The low 10 bits of a LANGID are the primary language.
    match unsafe { GetUserDefaultUILanguage() } & 0x3ff {
        LANG_POLISH => "pl",
        _ => "en",
    }
}

/// A locale's own name, as shown in the language picker.
pub fn language_name(locale: &str) -> &'static str {
    match locale {
        "pl" => m::settings_language_polish(),
        _ => m::settings_language_english(),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn switches_language_and_fills_placeholders() {
        set_locale(Some("pl"));
        assert_eq!(locale(), "pl");
        assert_eq!(m::nav_channels(), "Kanały");
        assert_eq!(m::channel_fallback_name(3), "Kanał 3");
        set_locale(Some("en"));
        assert_eq!(m::channel_fallback_name(3), "Channel 3");
    }
}
