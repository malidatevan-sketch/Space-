# Space

Space is a dedicated instrument for creating and performing atmosphere — a
mobile app for browsing, layering, and transitioning between cinematic
soundscapes during live performance. Choose the atmosphere, press play, stay
in the moment.

## Stack & scope decisions

Space is a **React Native (Expo) app for iOS and Android**, built as a
functional MVP:

- **Audio**: [`expo-audio`](https://docs.expo.dev/versions/latest/sdk/audio/)
  powers a custom two-layer engine (`src/audio/AudioEngine.ts` for raw
  playback/gain automation, `src/audio/AudioSessionManager.ts` for
  scene/layer/crossfade orchestration) — real playback, real fades, real
  crossfades, not simulated UI state.
- **State**: [zustand](https://github.com/pmndrs/zustand) stores per domain
  (library, scenes, setlists, performance, preferences), persisted to
  `AsyncStorage`. No accounts, no cloud sync — everything lives on-device.
- **MIDI**: not included in V1 (most phones have no MIDI input without an
  adapter). The input layer is isolated so controller support can be added
  later without touching the audio engine.
- **Keyboard shortcuts**: available when Space runs as a web build
  (`Space` = play/stop, `←`/`→` = previous/next scene) — native iOS/Android
  don't expose global hardware key events without a custom native module.
- **Musical key**: sounds and scenes can be tagged with a key for
  organization and matching compatible layers. Space does **not**
  pitch-shift audio — the underlying engine can't do this reliably, so we
  don't pretend it can.
- **Audio output device selection**: Space plays through the OS's current
  output. There's no in-app device picker on mobile; switch outputs via
  Control Center / Android's Bluetooth settings, as documented in Settings.
- **Demo content**: the built-in library is 12 originally synthesized,
  seamlessly-loopable ambient/cinematic sounds (`scripts/generate-demo-audio.js`,
  pure sine/noise synthesis — no samples, nothing copyrighted).

## Getting started

```bash
npm install
npm run start      # then press i / a / w, or scan the QR code in Expo Go
```

Other useful scripts:

```bash
npm run typecheck        # tsc --noEmit
npm run gen:demo-audio   # regenerate the demo sound library
```

## Project structure

```
app/                  expo-router screens (file-based routing)
  (tabs)/              Perform, Browse, Scenes, Setlist, Settings
  scene/[id].tsx        scene editor (also handles "new")
  import.tsx            audio import flow
src/
  audio/                AudioEngine + AudioSessionManager (UI-agnostic)
  state/                zustand stores (one per domain) + persistence
  data/                 repository layer, demo library/scenes/setlists
  components/           design system: Button, Slider, Sheet, LayerRow, ...
  theme/                design tokens (color, type, spacing, motion)
  types/                Sound / Layer / Scene / Setlist / Preferences models
  utils/                taxonomy, formatting, id generation
assets/audio/demo/     generated demo WAV files + waveform manifest
scripts/               demo audio generator
```

## Definition of done

A user can: browse the library, preview and favorite sounds, select a key,
start an atmosphere and stop it with a smooth fade, layer multiple sounds
with independent volume/mute/solo, build and save scenes, build a setlist
and move through it (with automatic crossfade) during a live performance,
import their own audio with metadata, and recover gracefully from missing
files, bad imports, or unavailable storage — all fully offline.
