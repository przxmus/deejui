# Feature Parity: DeejNG -> deejui

Status na dzień: `2026-04-12`

## Macierz pokrycia

| Obszar | Funkcja DeejNG | Status w deejui | Weryfikacja |
|---|---|---|---|
| Połączenie | Serial COM | Implemented | `cargo test --lib`, test manualny |
| Połączenie | WebSocket OledDeej (`/ws`) | Implemented | `cargo test --lib`, test manualny |
| Połączenie | Auto-reconnect | Implemented | `cargo test --lib`, test manualny |
| Protokół | Slidery `0-1023` i `0.0-1.0` | Implemented | testy parsera (Rust) |
| Protokół | Inline mute `9999` | Implemented | testy parsera (Rust) |
| Protokół | Przyciski `10000/10001` | Implemented | testy parsera (Rust) |
| Protokół | Przyciski `0/1` (legacy) | Implemented | testy parsera (Rust) |
| Audio targets | `master` | Implemented | testy service + manual |
| Audio targets | `system` | Implemented | testy service + manual |
| Audio targets | `process` | Implemented | testy service + manual |
| Audio targets | `current` | Implemented | testy service + manual |
| Audio targets | `unmapped` + exclusions | Implemented | testy service + manual |
| Audio targets | input/output devices | Implemented (lookup po device id/name fragment) | manual |
| Kanały | Dynamiczna liczba kanałów | Implemented | manual |
| Kanały | Per-channel mute | Implemented | manual + command tests |
| Przyciski | Media actions | Implemented | manual (OS media keys) |
| Przyciski | Mute channel / global mute | Implemented | manual |
| Profile | Create / switch / rename / delete | Implemented | testy profili (Rust) |
| Persistence | `settings.json` + `profiles.json` | Implemented | testy persistence (Rust) |
| UI | shadcn dashboard | Implemented | `npm run build` |
| UI | Kanały + target mapping + button mapping | Implemented | manual |
| UI | Preview overlay | Implemented (in-window overlay) | manual |
| UI | Theme presets | Implemented (CSS variable themes) | manual |
| Lifecycle | Close window -> tray + destroy webview | Implemented | manual |
| Lifecycle | Odtwarzanie okna z tray | Implemented | manual |
| Startup | Start on boot | Implemented | manual |
| Startup | Start hidden on boot (autostart) | Implemented | manual |

## Co jest automatycznie testowane

Rust (`cargo test --lib`):

- krzywe głośności: normalizacja/inwersja/exponential/smoothing,
- parser protokołu serial (raw/normalized/inline-mute/buttons),
- manager profili,
- persistence JSON (settings/profiles),
- dispatch audio service (mock backend),
- parser inbound WebSocket update.

Frontend (`npm test`):

- parser i serializacja target mapping,
- upsert button mappings.

## Checklist testów manualnych (nieautomatyzowalne)

1. **Tray lifecycle i ubijanie frontendu**
   - uruchom appkę normalnie,
   - zamknij okno `X`,
   - potwierdź, że proces nadal żyje w tray,
   - potwierdź spadek użycia RAM/CPU webview po zamknięciu okna,
   - kliknij tray i potwierdź odtworzenie okna.

2. **Autostart i start hidden**
   - ustaw `Start on boot = ON`, `Start hidden on boot = OFF`,
   - restart systemu: okno powinno się pokazać,
   - ustaw `Start hidden on boot = ON`,
   - restart systemu: app ma wejść do tray bez widocznego okna.

3. **Serial (Arduino/deej)**
   - podłącz Arduino, ustaw `COM` i `baud`,
   - sprawdź sterowanie kanałami dla ramek `0-1023`,
   - sprawdź `9999` inline mute,
   - sprawdź przyciski `10000/10001`,
   - ustaw `legacy_binary` i sprawdź przyciski `0/1`.

4. **WebSocket (OledDeej)**
   - połącz do `ws://<host>:<port>/ws`,
   - potwierdź odbiór update `vol/mute/bak/con`,
   - potwierdź wysyłkę `config/state/vu`.

5. **Audio targety**
   - przetestuj każdy target: `master`, `system`, app process, `current`,
     `unmapped`, input, output,
   - sprawdź exclusions dla `unmapped`.

6. **Buttons**
   - media: play/pause, next, previous, stop,
   - mute channel i global mute.

7. **UI/Theme/Overlay**
   - sprawdź wszystkie zakładki UI,
   - sprawdź zmianę presetów theme,
   - sprawdź overlay preview (opacity/timeout).
