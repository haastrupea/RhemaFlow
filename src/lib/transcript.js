import { formatTimestampRange } from "./formatters.js";

export function buildTranscriptStats(transcript) {
  const safeTranscript = Array.isArray(transcript) ? transcript : [];
  const wordCount = safeTranscript.reduce((sum, segment) => {
    const words = (segment.text || "").trim().split(/\s+/).filter(Boolean).length;
    return sum + words;
  }, 0);
  const durationSeconds = safeTranscript.length
    ? Math.max(...safeTranscript.map((segment) => Number(segment.end || 0)))
    : 0;

  return {
    segmentCount: safeTranscript.length,
    wordCount,
    estimatedMinutes: wordCount ? Math.max(1, Math.round(wordCount / 150)) : 0,
    durationSeconds,
  };
}

export function transcriptToPlainText(transcript) {
  return transcript
    .map((segment) => `${formatTimestampRange(segment.start, segment.end)}  ${segment.text}`)
    .join("\n");
}

export function transcriptToJson(transcript) {
  return JSON.stringify(transcript, null, 2);
}

export function triggerDownload(filename, content, type = "text/plain;charset=utf-8") {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
