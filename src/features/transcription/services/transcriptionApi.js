import { invoke } from "@tauri-apps/api/core";

export async function transcribeAudioFile({ file }) {
  const arrayBuffer = await file.arrayBuffer();
  const audioBytes = Array.from(new Uint8Array(arrayBuffer));

  return invoke("transcribe_audio", {
    audioBytes,
    audioName: file.name,
  });
}
