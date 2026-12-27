import { masterVolume, sounds, storageKeys, timings } from '@/config';
import type { SoundId } from '@/config/types';
import { resolveAsset } from '@/engine/assets';
import { readFlag, writeFlag } from '@/app/persistence';
import { synths } from './synth';

interface PlayOptions {
  /** Pitch multiplier (also speeds up file playback). */
  rate?: number;
}

type AudioContextCtor = typeof AudioContext;

const minIntervals: Partial<Record<SoundId, number>> = {
  tick: timings.spin.tickMinInterval,
};

/**
 * Plays every sound either from a decoded file (if `file` is set in the config)
 * or from its Web Audio synth. Handles Safari unlock, mute and background tabs.
 */
class AudioManager {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private buffers = new Map<SoundId, AudioBuffer>();
  /** Downloaded but not yet decoded: decoding needs an AudioContext, created on the first gesture. */
  private pending = new Map<SoundId, ArrayBuffer>();
  private lastPlayed = new Map<SoundId, number>();
  private listeners = new Set<() => void>();
  private muted = readFlag(storageKeys.muted);
  private unlocked = false;

  private init() {
    if (this.ctx) return this.ctx;
    const Ctor: AudioContextCtor | undefined =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: AudioContextCtor }).webkitAudioContext;
    if (!Ctor) return null;

    this.ctx = new Ctor();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : masterVolume;
    this.master.connect(this.ctx.destination);

    document.addEventListener('visibilitychange', () => {
      if (!this.ctx || !this.unlocked) return;
      if (document.hidden) void this.ctx.suspend();
      else void this.ctx.resume();
    });

    this.decodePending(this.ctx);
    return this.ctx;
  }

  private decodePending(ctx: AudioContext) {
    for (const [id, data] of this.pending) {
      this.pending.delete(id);
      ctx
        .decodeAudioData(data)
        .then((buffer) => this.buffers.set(id, buffer))
        .catch((error) => console.warn(`Sound "${id}" failed to decode, using synthesized fallback`, error));
    }
  }

  /** Downloads configured audio files. Missing or broken files fall back to synthesis. */
  async loadFiles(onLoaded?: () => void) {
    const entries = Object.entries(sounds).filter(([, config]) => config.file) as Array<
      [SoundId, (typeof sounds)[SoundId]]
    >;
    await Promise.all(
      entries.map(async ([id, config]) => {
        try {
          const response = await fetch(resolveAsset(config.file!));
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          this.pending.set(id, await response.arrayBuffer());
        } catch (error) {
          console.warn(`Sound "${id}" failed to load, using synthesized fallback`, error);
        } finally {
          onLoaded?.();
        }
      }),
    );
    if (this.ctx) this.decodePending(this.ctx);
  }

  /** Must run inside a user gesture handler (tap/click) for Safari. */
  unlock() {
    const ctx = this.init();
    if (!ctx) return;
    if (ctx.state !== 'running') void ctx.resume();

    if (!this.unlocked) {
      const silent = ctx.createBufferSource();
      silent.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
      silent.connect(ctx.destination);
      silent.start(0);
      this.unlocked = true;
    }
  }

  play(id: SoundId, options: PlayOptions = {}) {
    const ctx = this.ctx;
    if (!ctx || !this.master || this.muted || ctx.state !== 'running') return;

    const nowMs = performance.now();
    const minInterval = minIntervals[id];
    if (minInterval && nowMs - (this.lastPlayed.get(id) ?? -Infinity) < minInterval) return;
    this.lastPlayed.set(id, nowMs);

    const out = ctx.createGain();
    out.gain.value = sounds[id].volume;
    out.connect(this.master);
    const rate = options.rate ?? 1;

    const buffer = this.buffers.get(id);
    if (buffer) {
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.playbackRate.value = rate;
      source.connect(out);
      source.start();
      return;
    }
    synths[id]({ ctx, out, t: ctx.currentTime + 0.005, rate });
  }

  isMuted = () => this.muted;

  setMuted(muted: boolean) {
    this.muted = muted;
    writeFlag(storageKeys.muted, muted);
    if (this.ctx && this.master) {
      this.master.gain.setTargetAtTime(muted ? 0 : masterVolume, this.ctx.currentTime, 0.04);
    }
    this.listeners.forEach((listener) => listener());
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };
}

export const audio = new AudioManager();
