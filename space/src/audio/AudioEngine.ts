import { createAudioPlayer, setAudioModeAsync, setIsAudioActiveAsync, type AudioPlayer } from 'expo-audio';
import type { Sound } from '../types/models';

export type VoiceId = string;

interface Voice {
  id: VoiceId;
  player: AudioPlayer;
  soundId: string;
  currentVolume: number;
}

interface FadeJob {
  voiceId: VoiceId;
  from: number;
  to: number;
  startedAt: number;
  durationMs: number;
  onComplete?: () => void;
}

export type EngineErrorHandler = (error: { title: string; message: string }) => void;

/**
 * Lowest layer of the audio architecture: owns raw AudioPlayer instances
 * ("voices") and gain automation. Knows nothing about scenes, setlists, or UI.
 */
export class AudioEngine {
  private voices = new Map<VoiceId, Voice>();
  private fades = new Map<VoiceId, FadeJob>();
  private tickHandle: ReturnType<typeof setInterval> | null = null;
  private nextVoiceSeq = 0;
  private onError: EngineErrorHandler | null = null;
  private modeConfigured = false;

  setErrorHandler(handler: EngineErrorHandler) {
    this.onError = handler;
  }

  async ensureAudioMode() {
    if (this.modeConfigured) return;
    try {
      await setAudioModeAsync({
        playsInSilentMode: true,
        interruptionMode: 'duckOthers',
        shouldPlayInBackground: true,
      });
      await setIsAudioActiveAsync(true);
      this.modeConfigured = true;
    } catch (err) {
      this.onError?.({
        title: 'Audio device unavailable',
        message: "Space couldn't connect to your audio output. Check your device volume and try again.",
      });
    }
  }

  private source(sound: Sound) {
    return sound.file.kind === 'bundled' ? sound.file.module : { uri: sound.file.uri };
  }

  /** Creates a stopped, silent voice for a sound and returns its id. */
  createVoice(sound: Sound, loop: boolean): VoiceId | null {
    try {
      const player = createAudioPlayer(this.source(sound), { updateInterval: 500 });
      player.loop = loop;
      player.volume = 0;
      const id = `voice_${Date.now()}_${this.nextVoiceSeq++}`;
      this.voices.set(id, { id, player, soundId: sound.id, currentVolume: 0 });
      return id;
    } catch (err) {
      this.onError?.({
        title: 'Audio file cannot be loaded',
        message: `"${sound.name}" couldn't be loaded. It may be missing, corrupted, or in an unsupported format.`,
      });
      return null;
    }
  }

  play(voiceId: VoiceId) {
    this.voices.get(voiceId)?.player.play();
  }

  pause(voiceId: VoiceId) {
    this.voices.get(voiceId)?.player.pause();
  }

  isLoaded(voiceId: VoiceId): boolean {
    return !!this.voices.get(voiceId)?.player.isLoaded;
  }

  /** Immediately sets a voice's gain (0..1), bypassing any fade. */
  setVolume(voiceId: VoiceId, volume: number) {
    const voice = this.voices.get(voiceId);
    if (!voice) return;
    const clamped = Math.max(0, Math.min(1, volume));
    voice.currentVolume = clamped;
    try {
      voice.player.volume = clamped;
    } catch {
      // player may have been torn down concurrently; ignore
    }
  }

  getVolume(voiceId: VoiceId): number {
    return this.voices.get(voiceId)?.currentVolume ?? 0;
  }

  destroyVoice(voiceId: VoiceId) {
    this.cancelFade(voiceId);
    const voice = this.voices.get(voiceId);
    if (!voice) return;
    try {
      voice.player.pause();
      voice.player.remove();
    } catch {
      // already released
    }
    this.voices.delete(voiceId);
  }

  cancelFade(voiceId: VoiceId) {
    this.fades.delete(voiceId);
    this.maybeStopTicking();
  }

  /** Ramps a voice's gain from its current value to `to` over `durationMs`. */
  fadeVolume(voiceId: VoiceId, to: number, durationMs: number, onComplete?: () => void) {
    const voice = this.voices.get(voiceId);
    if (!voice) return;
    if (durationMs <= 0) {
      this.setVolume(voiceId, to);
      onComplete?.();
      return;
    }
    this.fades.set(voiceId, {
      voiceId,
      from: voice.currentVolume,
      to: Math.max(0, Math.min(1, to)),
      startedAt: Date.now(),
      durationMs,
      onComplete,
    });
    this.ensureTicking();
  }

  private ensureTicking() {
    if (this.tickHandle) return;
    this.tickHandle = setInterval(() => this.tick(), 33);
  }

  private maybeStopTicking() {
    if (this.fades.size === 0 && this.tickHandle) {
      clearInterval(this.tickHandle);
      this.tickHandle = null;
    }
  }

  private tick() {
    const now = Date.now();
    const finished: FadeJob[] = [];
    for (const job of this.fades.values()) {
      const elapsed = now - job.startedAt;
      const t = Math.min(1, elapsed / job.durationMs);
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; // ease-in-out
      const value = job.from + (job.to - job.from) * eased;
      this.setVolume(job.voiceId, value);
      if (t >= 1) finished.push(job);
    }
    for (const job of finished) {
      this.fades.delete(job.voiceId);
      job.onComplete?.();
    }
    this.maybeStopTicking();
  }

  destroyAll() {
    for (const id of Array.from(this.voices.keys())) this.destroyVoice(id);
  }
}

export const audioEngine = new AudioEngine();
