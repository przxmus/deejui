# Feature Parity: DeejNG -> Deej UI

Status date: `2026-04-13`

## Coverage Matrix

| Area | DeejNG feature | Deej UI status | Verification |
|---|---|---|---|
| Connection | Serial COM | Implemented | `cargo test --lib`, manual test |
| Connection | Auto-reconnect | Implemented | `cargo test --lib`, manual test |
| Protocol | Sliders `0-1023` and `0.0-1.0` | Implemented | Rust parser tests |
| Protocol | Inline mute `9999` | Implemented | Rust parser tests |
| Protocol | Buttons `10000/10001` | Implemented | Rust parser tests |
| Protocol | Buttons `0/1` (legacy) | Implemented | Rust parser tests |
| Audio targets | `master` | Implemented | service tests and manual test |
| Audio targets | `system` | Implemented | service tests and manual test |
| Audio targets | `process` | Implemented | service tests and manual test |
| Audio targets | `current` | Implemented | service tests and manual test |
| Audio targets | `unmapped` with exclusions | Implemented | service tests and manual test |
| Audio targets | Input and output devices | Implemented (lookup by device id or name fragment) | manual test |
| Channels | Dynamic channel count | Implemented | manual test |
| Channels | Per-channel mute | Implemented | manual and command tests |
| Buttons | Media actions | Implemented | manual test with OS media keys |
| Buttons | Channel mute and global mute | Implemented | manual test |
| Persistence | `settings.json` and `profiles.json` | Implemented | Rust persistence tests |
| UI | shadcn dashboard | Implemented | `npm run build` |
| UI | Channels, target picker, process/device/file selection, button mapping | Implemented | manual test |
| UI | Default dark shadcn/ui look | Implemented | `npm run build`, manual test |
| Lifecycle | Close window -> tray and destroy webview | Implemented | manual test |
| Lifecycle | Restore window from tray | Implemented | manual test |
| Startup | Start on boot | Implemented | manual test |
| Startup | Start hidden on boot | Implemented | manual test |

## Automated Coverage

Rust (`cargo test --lib`):

- volume curves: normalization, inversion, exponential curve, smoothing,
- serial protocol parser: raw, normalized, inline mute, buttons,
- JSON persistence for settings and profiles,
- audio dispatch service using the mock backend.

Frontend (`npm test`):

- target mapping parsing and serialization,
- button mapping upsert behavior.

## Manual Test Checklist

1. **Tray lifecycle and webview shutdown**
   - start the app normally,
   - close the window with `X`,
   - confirm that the process is still alive in the system tray,
   - confirm that webview RAM/CPU usage drops after closing the window,
   - click the tray icon and confirm that the window is restored.

2. **Autostart and hidden startup**
   - set `Start on boot = ON` and `Start hidden on boot = OFF`,
   - restart Windows and confirm that the window appears,
   - set `Start hidden on boot = ON`,
   - restart Windows and confirm that the app starts in the tray without a visible window.

3. **Serial (Arduino/deej)**
   - connect an Arduino and set `COM` plus `baud`,
   - verify channel control for `0-1023` frames,
   - verify `9999` inline mute,
   - verify `10000/10001` buttons,
   - set `legacy_binary` and verify `0/1` buttons.

4. **Audio targets**
   - test every target type: `master`, `system`, app process, `current`, `unmapped`, input, and output,
   - verify exclusions for `unmapped`.

5. **Buttons**
   - test media actions: play/pause, next, previous, stop,
   - test channel mute and global mute.

6. **UI**
   - check every UI tab,
   - check the target picker, including running processes and `.exe` file selection.
