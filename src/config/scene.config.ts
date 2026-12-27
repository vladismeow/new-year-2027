import { rarities } from './rarity.config';

export const scene = {
  garland: {
    /** Bulb colors cycle in this order. */
    colors: [
      '#4b69ff',
      rarities.extraordinary.color,
      rarities.restricted.color,
      rarities.covert.color,
      rarities.classified.color,
    ],
    /** Approximate distance between bulbs along the wire, CSS px. */
    bulbSpacing: 34,
    /** How far the wire sags below the top safe-area edge, CSS px. */
    sag: 32,
    /** Bulb scale relative to the base 8×12 px glass. */
    bulbScale: 1.15,
  },
  snow: {
    /** Flakes per 100 000 CSS px² of viewport. */
    backDensity: 22,
    frontDensity: 3.2,
    reducedMotionFactor: 0.35,
  },
};
