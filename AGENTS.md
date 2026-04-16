# Agent Rules

- When modifying dependencies in `src-tauri`, always run `cargo update` or `cargo build` locally and commit the updated `src-tauri/Cargo.lock` together with the dependency changes.
- All user-facing text must go through Paraglide i18n message keys. Do not hardcode UI copy, placeholders, aria labels, tooltips, status labels, or button text in components.
- When adding or changing i18n keys, update every supported locale immediately. Read the supported locale list from `project.inlang/settings.json` and the catalogs in `messages/*.json`; do not treat this file as the source of truth for locales.
- After changing `messages/*.json`, run `npm run i18n:compile` and commit the regenerated `src/paraglide` output together with the message catalog changes.
- Keep i18n changes small and reviewable: separate dependency/config setup, UI wiring, catalog updates, tests, and documentation into focused commits when practical.
