use tauri::{command, path::BaseDirectory, AppHandle, Manager};

#[command]
pub async fn greet(name: String) -> String {
    format!("Hello, {}! This is Rust backend via IPC.", name)
}

use serde::Serialize;
use std::io::Cursor;
use symphonia::core::audio::SampleBuffer;
use symphonia::core::codecs::{DecoderOptions, CODEC_TYPE_NULL};
use symphonia::core::errors::Error as SymphoniaError;
use symphonia::core::formats::FormatOptions;
use symphonia::core::io::MediaSourceStream;
use symphonia::core::meta::MetadataOptions;
use symphonia::core::probe::Hint;
use whisper_rs::{FullParams, SamplingStrategy, WhisperContext};

#[derive(Serialize)]
pub struct TranscriptSegment {
    pub start: f32,
    pub end: f32,
    pub text: String,
}

#[command]
pub async fn transcribe_audio(
    app: AppHandle,
    audio_bytes: Vec<u8>,
    audio_name: String,
) -> Result<Vec<TranscriptSegment>, String> {
    let model_path = resolve_bundled_model_path(&app)?;
    let ctx = WhisperContext::new(&model_path).map_err(|e| format!("Failed to load model: {e}"))?;
    let mut state = ctx.create_state().map_err(|e| format!("Failed to create state: {e}"))?;
    let samples = decode_audio_to_mono_16khz(&audio_bytes, &audio_name)?;

    let mut params = FullParams::new(SamplingStrategy::Greedy { best_of: 1 });
    params.set_print_special(false);
    params.set_print_progress(false);
    params.set_print_realtime(false);
    params.set_print_timestamps(false);
    params.set_translate(false);

    state.full(params, &samples[..]).map_err(|e| format!("Transcription failed: {e}"))?;

    let mut segments = Vec::new();
    let n_segments = state.full_n_segments().map_err(|e| format!("Whisper error: {e}"))?;
    for i in 0..n_segments {
        let start = state.full_get_segment_t0(i).map_err(|e| format!("Whisper error: {e}"))? as f32 * 0.01;
        let end = state.full_get_segment_t1(i).map_err(|e| format!("Whisper error: {e}"))? as f32 * 0.01;
        let text = state.full_get_segment_text(i).map_err(|e| format!("Whisper error: {e}"))?;
        segments.push(TranscriptSegment { start, end, text });
    }
    Ok(segments)
}

fn resolve_bundled_model_path(app: &AppHandle) -> Result<String, String> {
    let model_path = app
        .path()
        .resolve("models/ggml-base.en.bin", BaseDirectory::Resource)
        .map_err(|error| format!("Failed to resolve bundled transcription model: {error}"))?;

    if !model_path.is_file() {
        return Err(format!(
            "Bundled transcription model is missing from this build. Expected resource at {}",
            model_path.display()
        ));
    }

    model_path
        .to_str()
        .map(str::to_owned)
        .ok_or_else(|| "Bundled transcription model path contains invalid UTF-8.".to_string())
}

fn decode_audio_to_mono_16khz(audio_bytes: &[u8], audio_name: &str) -> Result<Vec<f32>, String> {
    if audio_bytes.is_empty() {
        return Err("Audio file is empty.".to_string());
    }

    let cursor = Cursor::new(audio_bytes.to_vec());
    let mss = MediaSourceStream::new(Box::new(cursor), Default::default());

    let mut hint = Hint::new();
    if let Some(extension) = audio_name.rsplit('.').next().filter(|ext| *ext != audio_name) {
        hint.with_extension(extension);
    }

    let mut format = symphonia::default::get_probe()
        .format(&hint, mss, &FormatOptions::default(), &MetadataOptions::default())
        .map_err(|e| format!("Unsupported audio format: {e}"))?
        .format;

    let track = format
        .default_track()
        .filter(|track| track.codec_params.codec != CODEC_TYPE_NULL)
        .ok_or_else(|| "No supported audio track found.".to_string())?;

    let source_sample_rate = track
        .codec_params
        .sample_rate
        .ok_or_else(|| "Audio track is missing a sample rate.".to_string())?;

    let mut decoder = symphonia::default::get_codecs()
        .make(&track.codec_params, &DecoderOptions::default())
        .map_err(|e| format!("Unsupported audio codec: {e}"))?;

    let track_id = track.id;
    let mut sample_buf: Option<SampleBuffer<f32>> = None;
    let mut mono_samples = Vec::new();

    loop {
        let packet = match format.next_packet() {
            Ok(packet) => packet,
            Err(SymphoniaError::ResetRequired) => {
                return Err("Audio stream changed during decode and is not supported.".to_string());
            }
            Err(SymphoniaError::IoError(_)) => break,
            Err(err) => return Err(format!("Failed to read audio packet: {err}")),
        };

        if packet.track_id() != track_id {
            continue;
        }

        let decoded = match decoder.decode(&packet) {
            Ok(decoded) => decoded,
            Err(SymphoniaError::DecodeError(_)) => continue,
            Err(SymphoniaError::IoError(_)) => continue,
            Err(err) => return Err(format!("Failed to decode audio packet: {err}")),
        };

        if sample_buf.is_none() {
            sample_buf = Some(SampleBuffer::<f32>::new(decoded.capacity() as u64, *decoded.spec()));
        }

        if let Some(buf) = &mut sample_buf {
            let channels = decoded.spec().channels.count();
            buf.copy_interleaved_ref(decoded);
            if channels == 0 {
                return Err("Decoded audio reported zero channels.".to_string());
            }

            for frame in buf.samples().chunks(channels) {
                let sum: f32 = frame.iter().copied().sum();
                mono_samples.push(sum / channels as f32);
            }
        }
    }

    if mono_samples.is_empty() {
        return Err("No audio samples were decoded from the selected file.".to_string());
    }

    Ok(resample_to_16khz(&mono_samples, source_sample_rate))
}

fn resample_to_16khz(samples: &[f32], source_sample_rate: u32) -> Vec<f32> {
    const TARGET_SAMPLE_RATE: u32 = 16_000;

    if source_sample_rate == TARGET_SAMPLE_RATE {
        return samples.to_vec();
    }

    let ratio = source_sample_rate as f64 / TARGET_SAMPLE_RATE as f64;
    let target_len = ((samples.len() as f64) / ratio).ceil() as usize;
    let mut resampled = Vec::with_capacity(target_len);

    for i in 0..target_len {
        let src_pos = i as f64 * ratio;
        let left = src_pos.floor() as usize;
        let right = (left + 1).min(samples.len().saturating_sub(1));
        let frac = (src_pos - left as f64) as f32;
        let left_sample = samples[left];
        let right_sample = samples[right];
        resampled.push(left_sample + (right_sample - left_sample) * frac);
    }

    resampled
}
