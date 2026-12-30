//! A small file logger. Repeated messages are written once.

use std::{
    fs::{self, File, OpenOptions},
    io::Write as _,
    sync::Mutex,
    time::{SystemTime, UNIX_EPOCH},
};

use log::{Level, LevelFilter, Log, Metadata, Record};

const MAX_SIZE: u64 = 256 * 1024;

struct Logger {
    state: Mutex<State>,
}

struct State {
    file: File,
    last: String,
}

/// Starts logging to `<name>.log`. The app works without a log, so failing to
/// open the file is not an error.
pub fn init(name: &str) {
    let dir = crate::store::log_dir();
    let path = dir.join(format!("{name}.log"));
    let _ = fs::create_dir_all(&dir);
    if fs::metadata(&path).is_ok_and(|meta| meta.len() > MAX_SIZE) {
        let _ = fs::rename(&path, dir.join(format!("{name}.old.log")));
    }
    let Ok(file) = OpenOptions::new().create(true).append(true).open(path) else {
        return;
    };

    let state = Mutex::new(State {
        file,
        last: String::new(),
    });
    if log::set_boxed_logger(Box::new(Logger { state })).is_ok() {
        log::set_max_level(LevelFilter::Info);
    }
    std::panic::set_hook(Box::new(|info| log::error!("{info}")));
}

impl Log for Logger {
    fn enabled(&self, metadata: &Metadata) -> bool {
        metadata.level() <= Level::Warn || metadata.target().starts_with("DeejUI")
    }

    fn log(&self, record: &Record) {
        if !self.enabled(record.metadata()) {
            return;
        }
        let message = format!("{} {}: {}", record.level(), record.target(), record.args());
        let Ok(mut state) = self.state.lock() else {
            return;
        };
        if state.last == message {
            return;
        }
        let seconds = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap_or_default()
            .as_secs();
        let _ = writeln!(state.file, "{} {message}", utc(seconds));
        state.last = message;
    }

    fn flush(&self) {}
}

/// Formats Unix seconds as `YYYY-MM-DD HH:MM:SSZ`.
fn utc(seconds: u64) -> String {
    // Howard Hinnant's `civil_from_days`, for dates after 1970.
    let days = seconds / 86_400 + 719_468;
    let era = days / 146_097;
    let day_of_era = days % 146_097;
    let year_of_era =
        (day_of_era - day_of_era / 1_460 + day_of_era / 36_524 - day_of_era / 146_096) / 365;
    let day_of_year = day_of_era - (365 * year_of_era + year_of_era / 4 - year_of_era / 100);
    let shifted_month = (5 * day_of_year + 2) / 153;
    let day = day_of_year - (153 * shifted_month + 2) / 5 + 1;
    let month = if shifted_month < 10 {
        shifted_month + 3
    } else {
        shifted_month - 9
    };
    let year = year_of_era + era * 400 + u64::from(month <= 2);
    let (hour, minute, second) = (seconds / 3_600 % 24, seconds / 60 % 60, seconds % 60);
    format!("{year:04}-{month:02}-{day:02} {hour:02}:{minute:02}:{second:02}Z")
}

#[cfg(test)]
mod tests {
    #[test]
    fn formats_dates() {
        assert_eq!(super::utc(0), "1970-01-01 00:00:00Z");
        assert_eq!(super::utc(951_782_400), "2000-02-29 00:00:00Z");
        assert_eq!(super::utc(1_798_588_799), "2026-12-29 23:59:59Z");
    }
}
