# Deej UI

<p align="center">
  <img src="assets/logo.svg" alt="Deej UI logo" width="96" height="96" />
</p>

<p align="center">
  <strong>A fast Windows controller for deej-style hardware sliders: audio and more.</strong>
</p>

<p align="center">
  <a href="https://github.com/przxmus/deejui/actions/workflows/checks.yml"><img alt="Checks" src="https://github.com/przxmus/deejui/actions/workflows/checks.yml/badge.svg" /></a>
  <a href="https://github.com/przxmus/deejui/releases"><img alt="Latest release" src="https://img.shields.io/github/v/release/przxmus/deejui?include_prereleases&label=release" /></a>
  <img alt="Platform" src="https://img.shields.io/badge/platform-Windows-0078d4" />
  <img alt="License" src="https://img.shields.io/badge/license-Non--commercial-blue" />
</p>

Deej UI turns a physical slider board into an easy Windows control surface. It keeps your setup in one place, stays out of the way in the tray, and responds quickly. It is written entirely in Rust, with a [GPUI](https://www.gpui.rs) interface. In the tray it takes about 3 MB of memory.

## Preview

![Deej UI screenshot](docs/images/deejui-screenshot.png)

## What You Get

- Control master volume, apps, devices, and microphone levels from hardware sliders.
- Assign channels to display brightness targets, not only audio.
- Keep separate channel names, mappings, calibration, and mute state for a cleaner setup.
- Use tray-first behavior so the app does not get in your way during daily use.
- Forget about reconnecting: the link comes back by itself after boot, sleep or a loose cable.
- Pay for the window only while it is open. Closed to the tray, just a tiny background process remains.
- Receive updates through GitHub Releases without manual reinstall steps.

## Who It's For

Anyone who is pissed off by the buggy original deej software but doesn’t want to use DeejNG because it’s heavy and has a bad UI (imo).

## Getting Started

1. Download the latest release.
2. Connect your controller.
3. Pick the serial port and map your sliders.
4. Calibrate the channels if needed.
5. Optional: set up launch on boot, hidden or with the window.

## Build Your Own

If you want to build your own deej mixer hardware, start here:

- [Build your own deej mixer](https://github.com/omriharel/deej?tab=readme-ov-file#build-your-own)

## For Developers

You need Windows and the current stable [Rust](https://rustup.rs) with the MSVC toolchain.

```powershell
$env:DEEJUI_DATA_DIR = "$PWD\target\data"  # optional: separate settings
cargo run
cargo test --workspace
cargo xtask installer                      # needs NSIS
```

How the code is laid out: [AGENTS.md](AGENTS.md)

## License

Non-commercial use only. See [LICENSE](LICENSE) for details.
