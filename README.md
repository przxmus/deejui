# deejui

Lekka aplikacja `Tauri + React + shadcn` inspirowana `deej` i funkcjonalnie mapowana względem `DeejNG`, z backendem runtime w Ruście.

## Najważniejsze funkcje

- Sterowanie audio kanałami przez:
  - `Serial` (Arduino / klasyczny `deej`)
  - `WebSocket` (OledDeej)
- Obsługa protokołów przycisków:
  - `10000/10001`
  - `0/1` (legacy)
- Obsługa `9999` jako inline mute dla kanału.
- Profile ustawień (create/switch/rename/delete).
- Mapowanie targetów kanału (`master/system/process/current/unmapped/input/output/microphone`).
- Tray-first lifecycle:
  - zamknięcie okna niszczy webview (frontend ubity),
  - proces zostaje w tray,
  - kliknięcie tray odtwarza okno.
- Autostart systemowy (domyślnie `on`), start ukryty przy autostarcie (domyślnie `off`).
- UI oparte o `shadcn` (mixer, profile, przyciski, ustawienia, preview overlay).

## Uruchamianie

```bash
npm install
npm run tauri dev
```

Build release:

```bash
npm run tauri build
```

## Testy automatyczne

Frontend:

```bash
npm test
npm run build
```

Backend (Rust):

```bash
cd src-tauri
cargo test --lib
cargo check
```

## Pokrycie funkcji

Szczegółowa macierz pokrycia względem DeejNG:  
`docs/FEATURE_PARITY.md`

## Testy manualne

Checklistę testów manualnych (sprzęt/audio/tray/autostart) znajdziesz na końcu:  
`docs/FEATURE_PARITY.md`
