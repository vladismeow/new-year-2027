import { spinProgress, windUpCurve, type SpinCurve } from './easing';

export interface SpinOptions {
  durationMs: number;
  windUpMs: number;
  windUpUnits: number;
  curve: SpinCurve;
  startUnits: number;
  /** Re-read every frame so a resize mid-spin still lands on the target. */
  getTargetUnits: () => number;
  onFrame: (units: number) => void;
  /** Fired when the pointer enters a new card (forward motion only). */
  onCross: (index: number) => void;
  onComplete: () => void;
  now?: () => number;
  requestFrame?: (cb: (time: number) => void) => number;
  cancelFrame?: (id: number) => void;
}

/** Pointer position (units) at `elapsed` ms. Pure, so it can be tested without timers. */
export function unitsAt(
  elapsed: number,
  o: Pick<SpinOptions, 'durationMs' | 'windUpMs' | 'windUpUnits' | 'curve' | 'startUnits'>,
  target: number,
): number {
  if (elapsed < o.windUpMs) {
    return o.startUnits + o.windUpUnits * windUpCurve(elapsed / o.windUpMs);
  }
  const time = (elapsed - o.windUpMs) / (o.durationMs - o.windUpMs);
  return o.startUnits + (target - o.startUnits) * spinProgress(time, o.curve);
}

/** Time-based (not frame-based) spin: duration and landing are identical at 30, 60 or 120 fps. */
export function runSpin(options: SpinOptions) {
  const now = options.now ?? (() => performance.now());
  const requestFrame = options.requestFrame ?? requestAnimationFrame;
  const cancelFrame = options.cancelFrame ?? cancelAnimationFrame;

  const start = now();
  let lastIndex = Math.floor(options.startUnits);
  let frameId = 0;
  let cancelled = false;

  const frame = () => {
    if (cancelled) return;
    const elapsed = now() - start;
    const target = options.getTargetUnits();

    if (elapsed >= options.durationMs) {
      options.onFrame(target);
      options.onComplete();
      return;
    }

    const units = unitsAt(elapsed, options, target);
    options.onFrame(units);

    const index = Math.floor(units);
    if (index > lastIndex) {
      lastIndex = index;
      options.onCross(index);
    } else if (index < lastIndex) {
      lastIndex = index;
    }

    frameId = requestFrame(frame);
  };

  frameId = requestFrame(frame);

  return {
    cancel() {
      cancelled = true;
      cancelFrame(frameId);
    },
  };
}
