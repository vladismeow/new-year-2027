export type Phase =
  | 'preload'
  | 'welcome'
  | 'opening'
  | 'spinning'
  | 'reward'
  | 'delivery'
  /** Returning visit: the prize was already won, no roulette and no waiting. */
  | 'collected';

export type PhaseEvent =
  | { type: 'LOADED'; alreadyOpened: boolean }
  | { type: 'OPEN' }
  | { type: 'OPENED' }
  | { type: 'LANDED' }
  | { type: 'CLAIM' };

/**
 * Only listed transitions are allowed; any other event is ignored.
 * There is no way back to `welcome`: the case can be opened once.
 */
export function phaseReducer(phase: Phase, event: PhaseEvent): Phase {
  switch (phase) {
    case 'preload':
      if (event.type === 'LOADED') return event.alreadyOpened ? 'collected' : 'welcome';
      return phase;
    case 'welcome':
      return event.type === 'OPEN' ? 'opening' : phase;
    case 'opening':
      return event.type === 'OPENED' ? 'spinning' : phase;
    case 'spinning':
      return event.type === 'LANDED' ? 'reward' : phase;
    case 'reward':
      return event.type === 'CLAIM' ? 'delivery' : phase;
    case 'delivery':
    case 'collected':
      return phase;
  }
}
