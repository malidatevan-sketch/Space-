import { audioEngine, type VoiceId } from './AudioEngine';
import type { Layer, PerformanceStatus, Scene, Sound } from '../types/models';

export type SoundLookup = (soundId: string) => Sound | undefined;

export interface SessionUpdate {
  status: PerformanceStatus;
  activeSceneId: string | null;
  nextSceneId: string | null;
}

export type SessionListener = (update: SessionUpdate) => void;
export type SessionErrorHandler = (error: { title: string; message: string }) => void;

function effectiveVolume(layer: Layer, allLayers: Layer[], masterVolume: number): number {
  if (!layer.enabled) return 0;
  const anySolo = allLayers.some((l) => l.enabled && l.solo);
  if (anySolo && !layer.solo) return 0;
  if (layer.mute) return 0;
  return Math.max(0, Math.min(1, layer.volume)) * masterVolume;
}

/**
 * Orchestrates scenes, layering, fades and crossfades on top of the raw
 * AudioEngine. This is the only layer that understands Scene/Layer shape;
 * the engine below it only knows about voices and gain.
 */
export class AudioSessionManager {
  private activeScene: Scene | null = null;
  private activeVoices = new Map<string, VoiceId>(); // layerId -> voiceId
  private nextScene: Scene | null = null;
  private nextVoices = new Map<string, VoiceId>();
  private masterVolume = 1;
  private status: PerformanceStatus = 'idle';
  private listeners = new Set<SessionListener>();
  private errorHandler: SessionErrorHandler | null = null;

  setErrorHandler(handler: SessionErrorHandler) {
    this.errorHandler = handler;
    audioEngine.setErrorHandler(handler);
  }

  subscribe(listener: SessionListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit() {
    const update: SessionUpdate = {
      status: this.status,
      activeSceneId: this.activeScene?.id ?? null,
      nextSceneId: this.nextScene?.id ?? null,
    };
    for (const l of this.listeners) l(update);
  }

  private setStatus(status: PerformanceStatus) {
    this.status = status;
    this.emit();
  }

  getStatus() {
    return this.status;
  }

  getActiveSceneId() {
    return this.activeScene?.id ?? null;
  }

  isBusy() {
    return this.status === 'fading-in' || this.status === 'fading-out' || this.status === 'crossfading';
  }

  private buildVoices(scene: Scene, lookup: SoundLookup, target: Map<string, VoiceId>) {
    for (const layer of scene.layers) {
      const sound = lookup(layer.soundId);
      if (!sound) {
        this.errorHandler?.({
          title: 'Missing audio file',
          message: `A sound used in "${scene.name}" could not be found. It may have been deleted or its file removed.`,
        });
        continue;
      }
      const voiceId = audioEngine.createVoice(sound, sound.loopable);
      if (!voiceId) continue;
      target.set(layer.id, voiceId);
    }
  }

  async playScene(scene: Scene, lookup: SoundLookup, fadeInSecondsOverride?: number) {
    await audioEngine.ensureAudioMode();
    if (this.isBusy()) return;
    this.activeVoices.forEach((voiceId) => audioEngine.destroyVoice(voiceId));
    this.activeVoices.clear();

    this.activeScene = scene;
    this.masterVolume = scene.masterVolume;
    const fadeIn = fadeInSecondsOverride ?? scene.fadeIn;
    this.buildVoices(scene, lookup, this.activeVoices);

    this.setStatus(fadeIn > 0 ? 'fading-in' : 'playing');
    let remaining = this.activeVoices.size;
    if (remaining === 0) {
      this.setStatus('idle');
      this.activeScene = null;
      return;
    }
    for (const layer of scene.layers) {
      const voiceId = this.activeVoices.get(layer.id);
      if (!voiceId) continue;
      audioEngine.play(voiceId);
      const target = effectiveVolume(layer, scene.layers, this.masterVolume);
      audioEngine.fadeVolume(voiceId, target, fadeIn * 1000, () => {
        remaining -= 1;
        if (remaining <= 0 && this.status === 'fading-in') this.setStatus('playing');
      });
    }
  }

  async stop(fadeOutSecondsOverride?: number) {
    if (this.status === 'idle' || this.isBusy()) return;
    const fadeOut = fadeOutSecondsOverride ?? this.activeScene?.fadeOut ?? 2;
    this.setStatus(fadeOut > 0 ? 'fading-out' : 'idle');
    const voices = Array.from(this.activeVoices.values());
    this.activeVoices.clear();
    const scene = this.activeScene;
    this.activeScene = null;
    if (voices.length === 0) {
      this.setStatus('idle');
      return;
    }
    let remaining = voices.length;
    for (const voiceId of voices) {
      audioEngine.fadeVolume(voiceId, 0, fadeOut * 1000, () => {
        audioEngine.destroyVoice(voiceId);
        remaining -= 1;
        if (remaining <= 0) this.setStatus('idle');
      });
    }
    void scene;
  }

  async crossfadeTo(scene: Scene, lookup: SoundLookup, durationSecondsOverride?: number) {
    await audioEngine.ensureAudioMode();
    if (this.isBusy()) return;
    if (!this.activeScene) {
      await this.playScene(scene, lookup, durationSecondsOverride);
      return;
    }
    const duration = durationSecondsOverride ?? scene.crossfade ?? this.activeScene.crossfade ?? 4;
    const outgoingVoices = this.activeVoices;
    const outgoingScene = this.activeScene;
    this.activeVoices = new Map();
    this.nextScene = scene;
    this.nextVoices = new Map();
    this.masterVolume = scene.masterVolume;
    this.buildVoices(scene, lookup, this.nextVoices);

    this.setStatus('crossfading');
    let pending = outgoingVoices.size + this.nextVoices.size;
    const settle = () => {
      pending -= 1;
      if (pending <= 0) {
        this.activeScene = this.nextScene;
        this.activeVoices = this.nextVoices;
        this.nextScene = null;
        this.nextVoices = new Map();
        this.setStatus('playing');
      }
    };

    if (pending === 0) {
      this.activeScene = scene;
      this.activeVoices = new Map();
      this.nextScene = null;
      this.setStatus('playing');
      return;
    }

    for (const voiceId of outgoingVoices.values()) {
      audioEngine.fadeVolume(voiceId, 0, duration * 1000, () => {
        audioEngine.destroyVoice(voiceId);
        settle();
      });
    }
    for (const layer of scene.layers) {
      const voiceId = this.nextVoices.get(layer.id);
      if (!voiceId) continue;
      audioEngine.play(voiceId);
      const target = effectiveVolume(layer, scene.layers, this.masterVolume);
      audioEngine.fadeVolume(voiceId, target, duration * 1000, settle);
    }
    void outgoingScene;
  }

  setMasterVolume(volume: number) {
    this.masterVolume = Math.max(0, Math.min(1, volume));
    if (this.activeScene) {
      for (const layer of this.activeScene.layers) {
        const voiceId = this.activeVoices.get(layer.id);
        if (!voiceId) continue;
        audioEngine.setVolume(voiceId, effectiveVolume(layer, this.activeScene.layers, this.masterVolume));
      }
    }
    if (this.nextScene) {
      for (const layer of this.nextScene.layers) {
        const voiceId = this.nextVoices.get(layer.id);
        if (!voiceId) continue;
        audioEngine.setVolume(voiceId, effectiveVolume(layer, this.nextScene.layers, this.masterVolume));
      }
    }
  }

  /** Live, immediate layer gain update (used while dragging a layer fader). */
  setLayerVolume(scene: Scene, layerId: string) {
    const voiceId = this.activeVoices.get(layerId) ?? this.nextVoices.get(layerId);
    if (!voiceId) return;
    const layer = scene.layers.find((l) => l.id === layerId);
    if (!layer) return;
    audioEngine.setVolume(voiceId, effectiveVolume(layer, scene.layers, this.masterVolume));
  }

  /** Discrete mute/solo change — applies with a short smoothing fade to avoid clicks. */
  refreshLayerStates(scene: Scene) {
    for (const layer of scene.layers) {
      const voiceId = this.activeVoices.get(layer.id) ?? this.nextVoices.get(layer.id);
      if (!voiceId) continue;
      audioEngine.fadeVolume(voiceId, effectiveVolume(layer, scene.layers, this.masterVolume), 120);
    }
  }

  isLayerLoaded(layerId: string): boolean {
    const voiceId = this.activeVoices.get(layerId) ?? this.nextVoices.get(layerId);
    return voiceId ? audioEngine.isLoaded(voiceId) : false;
  }

  teardown() {
    this.activeVoices.forEach((v) => audioEngine.destroyVoice(v));
    this.nextVoices.forEach((v) => audioEngine.destroyVoice(v));
    this.activeVoices.clear();
    this.nextVoices.clear();
    this.activeScene = null;
    this.nextScene = null;
    this.setStatus('idle');
  }
}

export const audioSessionManager = new AudioSessionManager();
