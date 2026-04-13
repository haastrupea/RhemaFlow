# RhemaFlow

RhemaFlow is a local-first desktop app for sermon audio transcription and review. It is built with Vue 3 on the frontend and Tauri + Rust on the backend, with Whisper running locally inside the desktop app.

## Current Scope

The current implementation covers:

- WAV audio intake
- local transcription through `whisper-rs`
- transcript timeline review
- segment inspection and text editing
- transcript copy and export
- English and Spanish UI text through a lightweight i18n layer

The app is intentionally structured for later additions such as waveform extraction, semantic issue analysis, export pipelines, and theology-aware review tools.

## Stack

- Vue 3
- Vite
- Tauri v2
- Rust
- `whisper-rs`
- `symphonia`

## Development

Install dependencies:

```bash
pnpm install
```

Run the frontend only:

```bash
pnpm dev
```

Run the desktop app:

```bash
pnpm tauri dev
```

Build the frontend:

```bash
pnpm build
```

Check the Rust backend:

```bash
cd src-tauri
cargo check --offline
```

## Bundled Whisper Model

The app no longer asks end users for a model path. It expects a bundled Whisper model resource at:

```text
src-tauri/resources/models/ggml-base.en.bin
```

At runtime, the Rust backend resolves this as a Tauri resource under:

```text
models/ggml-base.en.bin
```

If that file is missing, transcription will fail with a bundled-model error.

## Project Layout

```text
src/
  app/                App shell and top-level composition
  components/         Shared layout and UI primitives
  features/           Feature-specific UI and logic
  i18n/               Translation provider and message catalog
  lib/                Small frontend utilities
  styles/             Design tokens and global styles

src-tauri/
  src/                Rust commands and backend helpers
  resources/          Bundled desktop resources, including Whisper model
  vendor/             Patched local vendor copy of whisper-rs-sys
```

## Frontend Notes

- Use `@src/...` imports for files under `src/`
- Keep feature logic in composables and services, not in view templates
- Keep Tauri `invoke(...)` calls inside service modules
- Keep static UI copy in `src/i18n/messages.js`

## Backend Notes

- `src-tauri/src/ipc.rs` contains the transcription command and audio decode pipeline
- audio is decoded with Symphonia, mixed to mono, and resampled to 16 kHz before Whisper
- the frontend passes raw audio bytes to Rust through Tauri IPC

## Architecture

See [architecture.md](./architecture.md) for the codebase structure, runtime flow, and extension points.
