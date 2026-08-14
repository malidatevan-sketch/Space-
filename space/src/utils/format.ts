export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mm = Math.floor(s / 60);
  const ss = s % 60;
  return `${mm}:${ss.toString().padStart(2, '0')}`;
}

export function formatSoundDuration(seconds: number | null): string {
  if (seconds == null) return '—';
  return formatDuration(seconds);
}
