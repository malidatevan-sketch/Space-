import { createAudioPlayer } from 'expo-audio';

/** Best-effort duration probe for a freshly imported file. Never throws. */
export function probeAudioDuration(uri: string, timeoutMs = 5000): Promise<number | null> {
  return new Promise((resolve) => {
    let settled = false;
    let player: ReturnType<typeof createAudioPlayer> | null = null;

    const finish = (value: number | null) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try {
        player?.pause();
        player?.remove();
      } catch {
        // ignore
      }
      resolve(value);
    };

    const timer = setTimeout(() => finish(null), timeoutMs);

    try {
      player = createAudioPlayer({ uri });
      player.addListener('playbackStatusUpdate', (status) => {
        if (status.isLoaded && status.duration > 0) finish(status.duration);
      });
    } catch {
      finish(null);
    }
  });
}
