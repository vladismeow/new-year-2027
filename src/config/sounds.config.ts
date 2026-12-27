import type { SoundConfig, SoundId } from './types';

/**
 * Every sound is synthesized with Web Audio until `file` is set,
 * e.g. `{ file: 'audio/tick.mp3', volume: 0.5 }`.
 */
export const sounds: Record<SoundId, SoundConfig> = {
  tap: { volume: 0.5 },
  caseShake: { volume: 0.7 },
  caseOpen: { volume: 0.8 },
  tick: { volume: 0.45 },
  spinStop: { volume: 0.8 },
  reveal: { volume: 0.9 },
  line: { volume: 0.5 },
  bells: { volume: 0.6 },
  complete: { volume: 0.8 },
};

export const masterVolume = 0.9;
