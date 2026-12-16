# Secretinho

Local password manager for Windows and Linux. Tauri 2, Rust, React, TypeScript.

## Commands

- `npm run tauri dev`: run the app
- `npm run build`: type-check and build the frontend
- `npm run cli -- build`: build the executable for the current OS
- `npm run cli -- release <x.y.z>`: bump, tag and push; GitHub Actions publishes the release
- `cargo test --manifest-path src-tauri/Cargo.toml`: Rust tests

## Rules

- No comments in code.
- All code in English: files, identifiers, types. User-facing text is in Brazilian Portuguese.
- Keep files small and focused. No over-engineering.

## Frontend (Atomic Design)

- `src/components/atoms`: single elements (Button, Input, Glyph)
- `src/components/molecules`: small combinations of atoms (Field, ChipGroup, NavItem)
- `src/components/organisms`: full sections (Sidebar, CredentialDrawer)
- `src/components/templates`: page layouts
- `src/components/pages`: screens wired to state
- A component only imports from levels below it, or siblings.
- One CSS module per component. Colors and radii come from `src/styles/tokens.css`.
- Reuse an existing atom or molecule before creating a new one.
- `src/api` holds every `invoke` call. `src/domain` holds pure logic and constants.

## Backend

- `commands`: Tauri entry points only, no business rules
- `services`: business rules, one responsibility per file
- `models`: data structures
- `crypto.rs`, `storage.rs`, `session.rs`, `clipboard.rs`: infrastructure

## Security

- Vault is one file encrypted with AES-256-GCM. Key derived with Argon2id.
- Never log or persist plaintext secrets or the master password.
- Every vault command must go through an unlocked session.
