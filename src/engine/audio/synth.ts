import type { SoundId } from '@/config/types';

export interface SynthParams {
  ctx: AudioContext;
  out: AudioNode;
  /** Start time in AudioContext seconds. */
  t: number;
  /** Pitch multiplier, used for tick variation. */
  rate: number;
}

const noiseCache = new WeakMap<BaseAudioContext, AudioBuffer>();

function noiseBuffer(ctx: BaseAudioContext) {
  let buffer = noiseCache.get(ctx);
  if (!buffer) {
    buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    noiseCache.set(ctx, buffer);
  }
  return buffer;
}

interface ToneOptions {
  type?: OscillatorType;
  freq: number;
  freqEnd?: number;
  at?: number;
  attack?: number;
  decay: number;
  peak: number;
  detune?: number;
}

/** Highest frequency this context can reproduce (half the sample rate). */
const nyquist = (ctx: BaseAudioContext) => ctx.sampleRate / 2;

function tone(p: SynthParams, o: ToneOptions) {
  const { ctx } = p;
  const limit = nyquist(ctx);
  // Partials above Nyquist cannot be reproduced at this sample rate, so they are not scheduled.
  if (o.freq >= limit) return;

  const start = p.t + (o.at ?? 0);
  const attack = o.attack ?? 0.003;
  const end = start + attack + o.decay;

  const osc = ctx.createOscillator();
  osc.type = o.type ?? 'sine';
  osc.frequency.setValueAtTime(o.freq, start);
  if (o.freqEnd) osc.frequency.exponentialRampToValueAtTime(Math.min(o.freqEnd, limit * 0.98), end);
  if (o.detune) osc.detune.value = o.detune;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(o.peak, start + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, end);

  osc.connect(gain).connect(p.out);
  osc.start(start);
  osc.stop(end + 0.05);
}

interface NoiseOptions {
  at?: number;
  attack?: number;
  decay: number;
  peak: number;
  filter: BiquadFilterType;
  freq: number;
  freqEnd?: number;
  q?: number;
}

function noise(p: SynthParams, o: NoiseOptions) {
  const { ctx } = p;
  const start = p.t + (o.at ?? 0);
  const attack = o.attack ?? 0.002;
  const end = start + attack + o.decay;

  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer(ctx);
  const offset = Math.random() * 1.5;

  const filter = ctx.createBiquadFilter();
  filter.type = o.filter;
  const limit = nyquist(ctx) * 0.98;
  filter.frequency.setValueAtTime(Math.min(o.freq, limit), start);
  if (o.freqEnd) filter.frequency.exponentialRampToValueAtTime(Math.min(o.freqEnd, limit), end);
  filter.Q.value = o.q ?? 1;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(o.peak, start + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, end);

  source.connect(filter).connect(gain).connect(p.out);
  source.start(start, offset);
  source.stop(end + 0.05);
}

/** Inharmonic bell: partial ratios of a struck metal bar/bell. */
function bell(p: SynthParams, freq: number, at: number, peak: number, decay = 1.4) {
  const partials: Array<[number, number, number]> = [
    [1, 1, 1],
    [2.76, 0.45, 0.55],
    [5.4, 0.22, 0.32],
    [8.93, 0.1, 0.2],
  ];
  for (const [ratio, amp, length] of partials) {
    tone(p, { freq: freq * ratio, at, attack: 0.002, decay: decay * length, peak: peak * amp });
  }
}

function sleighShake(p: SynthParams, at: number, peak: number) {
  noise(p, { at, attack: 0.004, decay: 0.09, peak, filter: 'highpass', freq: 6500, q: 0.7 });
  for (let i = 0; i < 3; i++) {
    const f = 2400 + Math.random() * 2200;
    tone(p, { freq: f, at: at + i * 0.012, decay: 0.18, peak: peak * 0.18 });
  }
}

const C5 = 523.25;
const E5 = 659.25;
const G5 = 783.99;
const C6 = 1046.5;
const E6 = 1318.51;
const G6 = 1567.98;

export const synths: Record<SoundId, (p: SynthParams) => void> = {
  tap(p) {
    tone(p, { freq: 880, freqEnd: 520, decay: 0.07, peak: 0.3 });
    noise(p, { decay: 0.018, peak: 0.12, filter: 'bandpass', freq: 4200, q: 1.2 });
  },

  tick(p) {
    noise(p, { decay: 0.016, peak: 0.55, filter: 'bandpass', freq: 3300 * p.rate, q: 5 });
    tone(p, { type: 'triangle', freq: 1850 * p.rate, decay: 0.028, peak: 0.1 });
    tone(p, { freq: 420 * p.rate, decay: 0.02, peak: 0.08 });
  },

  caseShake(p) {
    // Rattling latches that speed up and get louder, over a rising rumble.
    let at = 0;
    for (let i = 0; i < 11; i++) {
      const k = i / 10;
      noise(p, { at, decay: 0.028, peak: 0.12 + k * 0.35, filter: 'bandpass', freq: 1100 + k * 1600, q: 4 });
      tone(p, { type: 'square', freq: 140 + k * 60, at, decay: 0.03, peak: 0.03 + k * 0.04 });
      at += 0.1 - k * 0.05;
    }
    tone(p, { freq: 48, freqEnd: 92, attack: 0.35, decay: 0.55, peak: 0.28 });
    noise(p, { attack: 0.6, decay: 0.25, peak: 0.12, filter: 'lowpass', freq: 300, freqEnd: 2600, q: 0.8 });
  },

  caseOpen(p) {
    // Two latch clacks, heavy thump, pressurised whoosh.
    for (const at of [0, 0.055]) {
      noise(p, { at, decay: 0.022, peak: 0.85, filter: 'bandpass', freq: 2600, q: 6 });
      tone(p, { type: 'square', freq: 170, at, decay: 0.045, peak: 0.08 });
    }
    tone(p, { freq: 150, freqEnd: 42, at: 0.06, decay: 0.38, peak: 0.75 });
    noise(p, { at: 0.06, attack: 0.03, decay: 0.55, peak: 0.3, filter: 'bandpass', freq: 500, freqEnd: 5200, q: 0.9 });
    noise(p, { at: 0.1, attack: 0.02, decay: 0.4, peak: 0.1, filter: 'highpass', freq: 5000 });
  },

  spinStop(p) {
    tone(p, { freq: 230, freqEnd: 68, decay: 0.28, peak: 0.6 });
    noise(p, { decay: 0.03, peak: 0.5, filter: 'bandpass', freq: 2200, q: 3 });
    tone(p, { freq: E6, at: 0.06, decay: 0.7, peak: 0.08 });
    tone(p, { freq: G6, at: 0.1, decay: 0.6, peak: 0.05 });
  },

  reveal(p) {
    // Impact, rising arpeggio, warm pad and sparkles.
    tone(p, { freq: 95, freqEnd: 38, decay: 0.7, peak: 0.55 });
    noise(p, { attack: 0.01, decay: 0.6, peak: 0.22, filter: 'bandpass', freq: 900, freqEnd: 7000, q: 0.7 });
    [C5, E5, G5, C6, E6].forEach((f, i) => {
      tone(p, { type: 'triangle', freq: f, at: 0.04 + i * 0.075, decay: 1.1, peak: 0.16 });
    });
    for (const [f, d] of [[261.63, -6], [329.63, 5], [392, -3], [523.25, 4]] as const) {
      tone(p, { type: 'sawtooth', freq: f, attack: 0.35, decay: 1.8, peak: 0.025, detune: d });
    }
    for (let i = 0; i < 9; i++) {
      bell(p, 1800 + Math.random() * 2600, 0.35 + i * 0.09 + Math.random() * 0.04, 0.035, 0.8);
    }
  },

  line(p) {
    // Soft glassy chime for each info line; `rate` walks it up the scale.
    bell(p, G5 * p.rate, 0, 0.05, 0.9);
    tone(p, { type: 'triangle', freq: G6 * p.rate, at: 0.01, decay: 0.35, peak: 0.025 });
    noise(p, { decay: 0.12, peak: 0.03, filter: 'highpass', freq: 7000 });
  },

  bells(p) {
    // Sleigh bells rhythm with a small bell motif on top.
    [0, 0.16, 0.32, 0.56, 0.72, 0.88, 1.12].forEach((at, i) => sleighShake(p, at, i % 3 === 2 ? 0.3 : 0.2));
    [E6, E6, E6].forEach((f, i) => bell(p, f, 0.02 + i * 0.24, 0.07, 1.2));
  },

  complete(p) {
    // Festive cadence: bells climbing to a sustained major chord.
    const motif: Array<[number, number]> = [
      [G5, 0],
      [C6, 0.14],
      [E6, 0.28],
      [G6, 0.42],
    ];
    for (const [f, at] of motif) bell(p, f, at, 0.09, 1.6);
    for (const f of [C5, E5, G5, C6]) {
      tone(p, { type: 'triangle', freq: f, at: 0.55, attack: 0.06, decay: 1.9, peak: 0.07 });
    }
    [0.55, 0.7, 0.85, 1.0, 1.15].forEach((at) => sleighShake(p, at, 0.18));
  },
};
