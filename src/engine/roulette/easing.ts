export interface SpinCurve {
  /** Share of the spin spent accelerating, 0..1. */
  accelFraction: number;
  /** Exponent of the deceleration tail; higher = longer, softer stop. */
  decayPower: number;
}

/**
 * Normalized position (0..1) for normalized time (0..1).
 * Velocity rises as sin² during acceleration, then decays as (1 - s)^k,
 * so the strip starts and stops with zero velocity and no jumps.
 */
export function spinProgress(time: number, { accelFraction: a, decayPower: k }: SpinCurve): number {
  if (time <= 0) return 0;
  if (time >= 1) return 1;

  const tail = 1 - a;
  const total = a / 2 + tail / (k + 1);

  if (time < a) {
    const area = time / 2 - (a / (2 * Math.PI)) * Math.sin((Math.PI * time) / a);
    return area / total;
  }

  const s = (time - a) / tail;
  const area = a / 2 + (tail / (k + 1)) * (1 - Math.pow(1 - s, k + 1));
  return area / total;
}

/** Backward pull during the wind-up, 0 → -1 → 0 with zero velocity at both ends. */
export function windUpCurve(time: number): number {
  if (time <= 0 || time >= 1) return 0;
  const v = Math.sin(Math.PI * time);
  return -(v * v);
}
