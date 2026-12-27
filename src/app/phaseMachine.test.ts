import { describe, expect, it } from 'vitest';
import { phaseReducer, type Phase, type PhaseEvent } from './phaseMachine';

const ALL_EVENTS: PhaseEvent[] = [
  { type: 'LOADED', alreadyOpened: false },
  { type: 'LOADED', alreadyOpened: true },
  { type: 'OPEN' },
  { type: 'OPENED' },
  { type: 'LANDED' },
  { type: 'CLAIM' },
];

const run = (events: PhaseEvent[], from: Phase = 'preload') =>
  events.reduce<Phase>((phase, event) => phaseReducer(phase, event), from);

describe('phaseReducer', () => {
  it('follows the first-visit path', () => {
    expect(
      run([
        { type: 'LOADED', alreadyOpened: false },
        { type: 'OPEN' },
        { type: 'OPENED' },
        { type: 'LANDED' },
        { type: 'CLAIM' },
      ]),
    ).toBe('delivery');
  });

  it('skips straight to the collected prize on a returning visit', () => {
    expect(run([{ type: 'LOADED', alreadyOpened: true }])).toBe('collected');
  });

  it('ignores repeated OPEN taps', () => {
    expect(run([{ type: 'LOADED', alreadyOpened: false }, { type: 'OPEN' }, { type: 'OPEN' }])).toBe('opening');
  });

  it('ignores out-of-order events', () => {
    expect(run([{ type: 'OPEN' }])).toBe('preload');
    expect(run([{ type: 'LOADED', alreadyOpened: false }, { type: 'LANDED' }])).toBe('welcome');
    expect(run([{ type: 'LOADED', alreadyOpened: false }, { type: 'CLAIM' }])).toBe('welcome');
  });

  it('never returns to welcome or the roulette once the case is opened', () => {
    const afterOpening: Phase[] = ['opening', 'spinning', 'reward', 'delivery', 'collected'];
    for (const phase of afterOpening) {
      for (const event of ALL_EVENTS) {
        const next = phaseReducer(phase, event);
        expect(next).not.toBe('welcome');
        expect(next).not.toBe('preload');
      }
    }
    for (const phase of ['reward', 'delivery', 'collected'] as Phase[]) {
      for (const event of ALL_EVENTS) {
        expect(['opening', 'spinning']).not.toContain(phaseReducer(phase, event));
      }
    }
  });

  it('keeps final states final', () => {
    for (const event of ALL_EVENTS) {
      expect(phaseReducer('delivery', event)).toBe('delivery');
      expect(phaseReducer('collected', event)).toBe('collected');
    }
  });
});
