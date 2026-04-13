export function formatTimestamp(value) {
  const totalSeconds = Math.max(0, Math.floor(value ?? 0));
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export function formatTimestampRange(start, end) {
  return `${formatTimestamp(start)} - ${formatTimestamp(end)}`;
}
