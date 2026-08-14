#!/usr/bin/env node
/**
 * Generates Space's demo/prototype sound library as small, original,
 * seamlessly-loopable WAV files. Pure synthesis (sine/noise/envelopes) —
 * no samples, no third-party audio, nothing copyrighted.
 *
 * Run: node scripts/generate-demo-audio.js
 */
const fs = require('fs');
const path = require('path');

const SAMPLE_RATE = 44100;
const OUT_DIR = path.join(__dirname, '..', 'assets', 'audio', 'demo');

// ---------- note helpers ----------
const NOTE_SEMITONES = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
function noteFreq(name, octave) {
  const semitone = NOTE_SEMITONES[name];
  const midi = (octave + 1) * 12 + semitone;
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// ---------- small deterministic PRNG so builds are reproducible ----------
function makeRng(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return function next() {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// ---------- synthesis primitives ----------
function renderBuffer(durationSeconds, fn) {
  const n = Math.round(durationSeconds * SAMPLE_RATE);
  const buf = new Float32Array(n);
  for (let i = 0; i < n; i++) buf[i] = fn(i / SAMPLE_RATE, i, n);
  return buf;
}

/** Leaky-integrator lowpass, used to darken white noise into wind/rain-like texture. */
function lowpass(input, cutoffHz) {
  const rc = 1 / (2 * Math.PI * cutoffHz);
  const dt = 1 / SAMPLE_RATE;
  const alpha = dt / (rc + dt);
  const out = new Float32Array(input.length);
  let prev = 0;
  for (let i = 0; i < input.length; i++) {
    prev = prev + alpha * (input[i] - prev);
    out[i] = prev;
  }
  return out;
}

function highpassFromLowpass(input, lowpassed) {
  const out = new Float32Array(input.length);
  for (let i = 0; i < input.length; i++) out[i] = input[i] - lowpassed[i];
  return out;
}

function whiteNoise(n, rng) {
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = rng() * 2 - 1;
  return out;
}

function normalize(buf, targetPeak = 0.9) {
  let peak = 0;
  for (let i = 0; i < buf.length; i++) peak = Math.max(peak, Math.abs(buf[i]));
  if (peak === 0) return buf;
  const g = targetPeak / peak;
  const out = new Float32Array(buf.length);
  for (let i = 0; i < buf.length; i++) out[i] = buf[i] * g;
  return out;
}

function mix(...buffers) {
  const len = Math.max(...buffers.map((b) => b.length));
  const out = new Float32Array(len);
  for (const b of buffers) for (let i = 0; i < b.length; i++) out[i] += b[i];
  return out;
}

function gain(buf, g) {
  const out = new Float32Array(buf.length);
  for (let i = 0; i < buf.length; i++) out[i] = buf[i] * g;
  return out;
}

/**
 * Renders `duration + tail` seconds and equal-power crossfades the tail back
 * onto the head, producing a buffer of exactly `duration` seconds that loops
 * seamlessly regardless of the source waveform (periodic or noise-based).
 */
function loopify(duration, tail, renderFn) {
  const raw = renderFn(duration + tail);
  const durSamples = Math.round(duration * SAMPLE_RATE);
  const tailSamples = Math.round(tail * SAMPLE_RATE);
  const out = new Float32Array(durSamples);
  for (let i = 0; i < durSamples; i++) out[i] = raw[i];
  for (let i = 0; i < tailSamples; i++) {
    const t = i / tailSamples;
    const fadeIn = Math.sin((t * Math.PI) / 2); // equal power
    const fadeOut = Math.cos((t * Math.PI) / 2);
    out[i] = out[i] * fadeIn + raw[durSamples + i] * fadeOut;
  }
  return out;
}

// ---------- instrument-ish generators ----------

/** Slow-moving additive pad: a few detuned harmonic voices with independent slow LFOs. */
function padVoice(freq, seconds, rng, { voices = 4, brightness = 0.35 } = {}) {
  const lfoRates = Array.from({ length: voices }, () => 0.04 + rng() * 0.09);
  const lfoPhases = Array.from({ length: voices }, () => rng() * Math.PI * 2);
  const detunes = Array.from({ length: voices }, () => (rng() - 0.5) * 0.6);
  return renderBuffer(seconds, (t) => {
    let s = 0;
    for (let v = 0; v < voices; v++) {
      const f = freq * (1 + detunes[v] / 1200);
      const lfo = 0.7 + 0.3 * Math.sin(2 * Math.PI * lfoRates[v] * t + lfoPhases[v]);
      s += Math.sin(2 * Math.PI * f * t) * lfo * (1 / voices);
      s += brightness * Math.sin(2 * Math.PI * f * 2 * t) * lfo * (1 / voices) * 0.3;
    }
    return s;
  });
}

/** Very low sustained drone with slow beating between two close fundamentals. */
function droneVoice(freq, seconds, rng, { shimmer = 0.12 } = {}) {
  const detuneHz = 0.6 + rng() * 0.5;
  const shimmerRate = 0.03 + rng() * 0.05;
  const shimmerPhase = rng() * Math.PI * 2;
  return renderBuffer(seconds, (t) => {
    const a = Math.sin(2 * Math.PI * freq * t);
    const b = Math.sin(2 * Math.PI * (freq + detuneHz) * t);
    const sub = Math.sin(2 * Math.PI * (freq / 2) * t) * 0.5;
    const shimmerLfo = 0.5 + 0.5 * Math.sin(2 * Math.PI * shimmerRate * t + shimmerPhase);
    const high = Math.sin(2 * Math.PI * freq * 3 * t) * shimmer * shimmerLfo;
    return (a + b) * 0.4 + sub * 0.3 + high;
  });
}

/** Filtered-noise texture with slow amplitude swells (wind/rain/air character). */
function noiseTexture(seconds, rng, { cutoff = 900, swellRate = 0.05, bright = 0.15 } = {}) {
  const n = Math.round(seconds * SAMPLE_RATE);
  const white = whiteNoise(n, rng);
  const dark = lowpass(white, cutoff);
  const shimmer = highpassFromLowpass(white, lowpass(white, cutoff * 4));
  const swellPhase = rng() * Math.PI * 2;
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const swell = 0.55 + 0.45 * Math.sin(2 * Math.PI * swellRate * t + swellPhase);
    out[i] = dark[i] * swell + shimmer[i] * bright * swell;
  }
  return out;
}

/** Choir-like stack: unison-detuned partials with gentle vibrato. */
function choirVoice(freq, seconds, rng) {
  const unisons = [0, -6, 6, -12].map((c) => freq * Math.pow(2, c / 1200));
  const vibratoRate = 4.5 + rng() * 1.5;
  const vibratoDepth = 0.003;
  return renderBuffer(seconds, (t) => {
    const vibrato = 1 + vibratoDepth * Math.sin(2 * Math.PI * vibratoRate * t);
    let s = 0;
    for (const f of unisons) s += Math.sin(2 * Math.PI * f * vibrato * t) / unisons.length;
    const swell = 0.6 + 0.4 * Math.sin(2 * Math.PI * 0.045 * t);
    return s * swell;
  });
}

/** Bowed-string-ish tone via additive sawtooth approximation with slow tremolo. */
function stringsVoice(freq, seconds, rng, harmonics = 6) {
  const tremoloRate = 0.15 + rng() * 0.1;
  return renderBuffer(seconds, (t) => {
    let s = 0;
    for (let h = 1; h <= harmonics; h++) s += Math.sin(2 * Math.PI * freq * h * t) / h;
    const tremolo = 0.75 + 0.25 * Math.sin(2 * Math.PI * tremoloRate * t);
    return s * 0.5 * tremolo;
  });
}

/** Soft inharmonic bell/piano-pad tone, sustained rather than plucked so it loops. */
function pianoPadVoice(freq, seconds, rng) {
  const ratios = [1, 2.01, 3.03, 4.2];
  const amps = [1, 0.5, 0.25, 0.12];
  const phase = rng() * Math.PI * 2;
  return renderBuffer(seconds, (t) => {
    let s = 0;
    for (let i = 0; i < ratios.length; i++) {
      s += Math.sin(2 * Math.PI * freq * ratios[i] * t) * amps[i];
    }
    const swell = 0.6 + 0.4 * Math.sin(2 * Math.PI * 0.06 * t + phase);
    return s * 0.3 * swell;
  });
}

// ---------- WAV encoding ----------
function encodeWavMono16(float32) {
  const n = float32.length;
  const buffer = Buffer.alloc(44 + n * 2);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + n * 2, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(1, 22); // mono
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) {
    const s = Math.max(-1, Math.min(1, float32[i]));
    buffer.writeInt16LE(s < 0 ? s * 0x8000 : s * 0x7fff, 44 + i * 2);
  }
  return buffer;
}

// ---------- library definition ----------
const LIBRARY = [
  {
    file: 'deep-drone',
    duration: 10,
    tail: 2,
    seed: 1,
    build: (sec, rng) => droneVoice(noteFreq('A', 1), sec, rng, { shimmer: 0.1 }),
  },
  {
    file: 'soft-pad',
    duration: 11,
    tail: 2.5,
    seed: 2,
    build: (sec, rng) => padVoice(noteFreq('D', 3), sec, rng, { voices: 5, brightness: 0.3 }),
  },
  {
    file: 'rain-texture',
    duration: 12,
    tail: 2,
    seed: 3,
    build: (sec, rng) => noiseTexture(sec, rng, { cutoff: 2200, swellRate: 0.08, bright: 0.35 }),
  },
  {
    file: 'glass-texture',
    duration: 12,
    tail: 2,
    seed: 4,
    build: (sec, rng) =>
      mix(gain(noiseTexture(sec, rng, { cutoff: 4200, swellRate: 0.05, bright: 0.5 }), 0.5), gain(padVoice(noteFreq('C', 5), sec, rng, { voices: 3, brightness: 0.6 }), 0.3)),
  },
  {
    file: 'cinematic-swell',
    duration: 14,
    tail: 3,
    seed: 5,
    build: (sec, rng) => mix(stringsVoice(noteFreq('E', 3), sec, rng, 7), gain(droneVoice(noteFreq('E', 2), sec, rng), 0.5)),
  },
  {
    file: 'warm-choir',
    duration: 12,
    tail: 2.5,
    seed: 6,
    build: (sec, rng) => choirVoice(noteFreq('G', 3), sec, rng),
  },
  {
    file: 'distant-strings',
    duration: 13,
    tail: 2.5,
    seed: 7,
    build: (sec, rng) => stringsVoice(noteFreq('C', 3), sec, rng, 5),
  },
  {
    file: 'night-piano',
    duration: 11,
    tail: 2,
    seed: 8,
    build: (sec, rng) => pianoPadVoice(noteFreq('F', 3), sec, rng),
  },
  {
    file: 'wind-drift',
    duration: 13,
    tail: 2.5,
    seed: 9,
    build: (sec, rng) => noiseTexture(sec, rng, { cutoff: 500, swellRate: 0.035, bright: 0.08 }),
  },
  {
    file: 'void',
    duration: 14,
    tail: 3,
    seed: 10,
    build: (sec, rng) => mix(droneVoice(noteFreq('C', 1), sec, rng, { shimmer: 0.05 }), gain(noiseTexture(sec, rng, { cutoff: 300, swellRate: 0.02, bright: 0.05 }), 0.4)),
  },
  {
    file: 'halo',
    duration: 12,
    tail: 2.5,
    seed: 11,
    build: (sec, rng) => mix(padVoice(noteFreq('B', 3), sec, rng, { voices: 5, brightness: 0.5 }), gain(noiseTexture(sec, rng, { cutoff: 5000, swellRate: 0.06, bright: 0.4 }), 0.2)),
  },
  {
    file: 'ash',
    duration: 13,
    tail: 2.5,
    seed: 12,
    build: (sec, rng) => mix(droneVoice(noteFreq('C', 2), sec, rng, { shimmer: 0.15 }), gain(noiseTexture(sec, rng, { cutoff: 700, swellRate: 0.04, bright: 0.2 }), 0.35)),
  },
];

function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  for (const item of LIBRARY) {
    const rng = makeRng(item.seed * 7919 + 13);
    const raw = loopify(item.duration, item.tail, (sec) => item.build(sec, rng));
    const norm = normalize(raw, 0.85);
    const wav = encodeWavMono16(norm);
    const outPath = path.join(OUT_DIR, `${item.file}.wav`);
    fs.writeFileSync(outPath, wav);
    console.log(`wrote ${outPath} (${(wav.length / 1024).toFixed(0)} KB, ${item.duration}s)`);
  }
  console.log(`\nGenerated ${LIBRARY.length} demo sounds into ${OUT_DIR}`);
}

main();
