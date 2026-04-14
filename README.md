# deejui

Lekka aplikacja `Tauri + React + shadcn` inspirowana `deej` i funkcjonalnie mapowana względem `DeejNG`, z backendem runtime w Ruście.

## Najważniejsze funkcje

- Sterowanie audio kanałami przez:
  - `Serial` (Arduino / klasyczny `deej`)
- Obsługa protokołów przycisków:
  - `10000/10001`
  - `0/1` (legacy)
- Obsługa `9999` jako inline mute dla kanału.
- Mapowanie targetów kanału (`master/system/process/current/unmapped/input/output/microphone`).
- Tray-first lifecycle:
  - zamknięcie okna niszczy webview (frontend ubity),
  - proces zostaje w tray,
  - kliknięcie tray odtwarza okno.
- Autostart systemowy (domyślnie `on`), start ukryty przy autostarcie (domyślnie `off`).
- UI oparte o domyślny dark `shadcn/ui` (mixer, przyciski, ustawienia).

## Uruchamianie

```bash
npm install
npm run tauri dev
```

## Instalator

Projekt ma już włączone bundlowanie Tauri, więc instalator można zbudować bez dodatkowej konfiguracji.

Na Windows najprościej:

```powershell
npm run build:installer:windows
```

To:

1. buduje frontend,
2. buduje backend Tauri,
3. generuje instalator w `src-tauri/target/release/bundle/`.

Jeśli chcesz uruchomić sam bundler bez skryptu pomocniczego:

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
