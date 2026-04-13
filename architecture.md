# Architecture

## Overview

RhemaFlow is a desktop application with a Vue frontend and a Rust backend running through Tauri. The main runtime flow is:

1. The user selects a WAV file in the Vue UI.
2. The frontend reads the file into memory and sends raw bytes to Rust through Tauri IPC.
3. Rust decodes the audio, mixes it to mono, resamples it to 16 kHz, and runs Whisper locally.
4. Rust returns timestamped transcript segments to the frontend.
5. The frontend renders the transcript, playback state, segment editor, and export actions.

## High-Level Layers

### Frontend

The frontend lives under `src/` and is split into four main layers:

- `app/`
  - top-level composition and shell layout
- `components/`
  - reusable layout pieces and UI primitives
- `features/`
  - feature-specific UI, state, and service code
- `lib/`
  - lightweight shared utilities such as transcript formatting and export helpers

### Backend

The backend lives under `src-tauri/src/` and is responsible for:

- exposing Tauri commands
- locating bundled resources
- decoding audio input
- running Whisper locally
- returning structured transcript data to the frontend

## Frontend Structure

### Entry

- `src/main.js`
  - creates the Vue app
  - provides the custom i18n instance
- `src/App.vue`
  - thin root component
- `src/app/AppShell.vue`
  - composes the application frame
  - wires the sidebar, topbar, and main editor workspace together

### Shared UI

`src/components/ui/` contains generic primitives:

- buttons
- cards
- form fields
- inputs
- textareas
- badges
- empty states
- spinner

These should remain feature-agnostic.

`src/components/layout/` contains reusable structural components:

- `Topbar.vue`
- `Sidebar.vue`

### Feature Modules

The main implemented feature is `transcription/`.

`src/features/transcription/components/` contains:

- audio upload
- audio player
- transcription status
- transcription toolbar
- transcript list and rows
- transcript stats
- transcript inspector
- export panel

`src/features/transcription/composables/useTranscription.js` is the main state owner for the transcription workspace. It handles:

- selected audio file
- object URL lifecycle
- transcription requests
- transcript state
- search and filtering
- selected segment state
- draft editing
- copy/export helpers
- playback state used by the UI

`src/features/transcription/services/transcriptionApi.js` is the frontend IPC boundary. It should remain the only place in this feature that calls Tauri `invoke(...)`.

The workspace composition lives in:

- `src/features/workspace/components/MainEditorLayout.vue`

This is the central editing surface that assembles:

- player
- waveform placeholder lane
- transcript timeline
- inspector and export tools
- session insights rail

## i18n

The app uses a small custom provider instead of a larger i18n framework.

- `src/i18n/index.js`
  - creates and provides the i18n state
  - exposes `useI18n()`
- `src/i18n/messages.js`
  - stores the translation catalog

Static UI copy should live in `messages.js`. Feature logic can use `useI18n()` when it needs user-facing status messages.

## Styling

Styles are organized under `src/styles/`:

- `tokens.css`
  - colors, spacing, radii, and shared design variables
- `base.css`
  - reset and base element styling
- `utilities.css`
  - small shared utility classes

Component-local styling should stay near the component when necessary, but design-system-level values belong in the token layer.

## Backend Structure

### Command Surface

- `src-tauri/src/lib.rs`
  - creates the Tauri app
  - registers IPC commands
- `src-tauri/src/ipc.rs`
  - contains the main transcription command and transcript response types

### Audio Pipeline

The current transcription command accepts:

- `audio_bytes`
- `audio_name`

It then:

1. resolves the bundled Whisper model from Tauri resources
2. decodes audio with Symphonia
3. mixes multichannel audio to mono
4. resamples to 16 kHz
5. runs Whisper
6. returns `start`, `end`, and `text` for each segment

### Resources

Bundled resources live under:

- `src-tauri/resources/`

The Whisper model is expected at:

- `src-tauri/resources/models/ggml-base.en.bin`

The Tauri bundle config includes this directory so the app can resolve the model at runtime through the resource path API.

### Vendor Patch

`src-tauri/vendor/whisper-rs-sys/` contains the vendored build patch currently needed for this workspace. That path exists to keep the project buildable and should be treated as infrastructure, not product logic.

## Runtime Data Flow

### Transcription Flow

1. `AudioUploadCard.vue` receives a WAV file.
2. `useTranscription.js` stores the file and creates an object URL for playback.
3. `transcribeAudioFile(...)` reads the file into bytes and sends it to Rust.
4. `ipc::transcribe_audio(...)` performs decode + Whisper inference.
5. Transcript segments are returned to Vue.
6. `MainEditorLayout.vue` renders timeline, metrics, inspector, and export controls.

### Editing Flow

Transcript editing is currently frontend-local:

- selecting a transcript row sets the active segment
- edits are made against a draft value
- saving writes the modified text back into the in-memory transcript array

No persistence layer exists yet for edited transcript sessions.

## Architectural Rules

- Keep `App.vue` thin.
- Keep feature state in composables.
- Keep IPC calls inside service modules.
- Keep shared UI primitives generic.
- Keep static UI strings in the i18n catalog.
- Keep backend command contracts explicit and narrow.

## Known Gaps

These areas are still placeholders or early-stage:

- waveform extraction
- transcript/session persistence
- issue detection and semantic analysis
- export pipeline beyond transcript files
- settings and model/version management

The current structure is designed so those features can be added without collapsing back into a single large app component.
