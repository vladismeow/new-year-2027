import { describe, expect, it } from 'vitest';
import type { SoundId } from '@/config/types';
import { synths } from './synth';

/** Minimal AudioContext stand-in that records every frequency the synths schedule. */
function fakeContext(sampleRate: number) {
  const frequencies: number[] = [];
  const param = (record: boolean) => ({
    value: 0,
    setValueAtTime(v: number) {
      if (record) frequencies.push(v);
    },
    exponentialRampToValueAtTime(v: number) {
      if (record) frequencies.push(v);
    },
    linearRampToValueAtTime(v: number) {
      if (record) frequencies.push(v);
    },
    setTargetAtTime() {},
  });
  const node = () => ({ connect: (next: unknown) => next });

  const ctx = {
    sampleRate,
    currentTime: 0,
    createOscillator: () => ({ ...node(), type: 'sine', frequency: param(true), detune: param(false), start() {}, stop() {} }),
    createGain: () => ({ ...node(), gain: param(false) }),
    createBiquadFilter: () => ({ ...node(), type: 'lowpass', frequency: param(true), Q: param(false) }),
    createBufferSource: () => ({ ...node(), buffer: null, playbackRate: param(false), start() {}, stop() {} }),
    createBuffer: (_channels: number, length: number) => ({ getChannelData: () => new Float32Array(length) }),
  };
  return { ctx: ctx as unknown as AudioContext, frequencies };
}

describe('synths', () => {
  it.each([22050, 44100, 48000])('never schedules a frequency at or above Nyquist at %i Hz', (sampleRate) => {
    const { ctx, frequencies } = fakeContext(sampleRate);
    for (const id of Object.keys(synths) as SoundId[]) {
      for (const rate of [0.94, 1, 1.06, 15 / 8]) {
        for (let run = 0; run < 20; run++) synths[id]({ ctx, out: ctx.createGain(), t: 0, rate });
      }
    }
    expect(frequencies.length).toBeGreaterThan(0);
    for (const f of frequencies) {
      expect(f).toBeGreaterThan(0);
      expect(f).toBeLessThan(sampleRate / 2);
    }
  });
});
