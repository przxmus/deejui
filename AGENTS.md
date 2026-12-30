# Agent rules

## Layout

One Rust crate, one executable, up to two processes:

- The background process (`src/host.rs`, `src/engine.rs`) always runs. It owns the tray icon, the serial link, audio and `settings.json`. Keep it small: no GPUI, no polling, no timers while idle.
- The window (`src/ui/`) is a child process started with `--ui`. It exists only while it is open and talks to the background process over stdin/stdout (`src/ipc.rs`).

`src/domain/` and `src/mixer.rs` are pure logic and carry most of the tests. `xtask/` is the release tooling.

## Rules

- All user-facing text goes through message keys (`i18n::m::*`), including tooltips, accessible names, the tray menu and errors.
- Add or change a key in every `messages/*.json` at once. `build.rs` generates the functions and fails the build if locales differ in keys or placeholders. An unused key shows up as a dead code warning; remove it.
- `settings.json` has to stay readable across versions. Give new fields a default and leave unknown fields alone.
- Commit `Cargo.lock` together with dependency changes.
- `cargo fmt --all --check`, `cargo clippy --workspace --all-targets -- -D warnings` and `cargo test --workspace` have to pass.
- Installer locations, registry keys and switches, and the format of `latest.json`, are a contract with installed versions. Changing them breaks updates.

## Trying it out

Set `DEEJUI_DATA_DIR` to an empty directory to run with separate settings and logs. It also keeps the app from touching the launch-on-boot entry.
