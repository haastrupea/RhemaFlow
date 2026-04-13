Place the bundled Whisper model file here before packaging the app.

Expected filename:
- `ggml-base.en.bin`

At runtime the desktop app resolves this exact resource path:
- `models/ggml-base.en.bin`

If the file is missing, transcription will fail with a friendly bundled-model error.
