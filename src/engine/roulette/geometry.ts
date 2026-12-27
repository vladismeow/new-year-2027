/**
 * The strip position is expressed in "units": the pointer's distance from the
 * strip start divided by the card step (card width + gap). Units do not depend
 * on screen size, so the spin can be re-projected to pixels on every frame.
 */
export interface StripMetrics {
  itemWidth: number;
  gap: number;
  /** Width of the visible window; the pointer sits at its center. */
  viewportWidth: number;
}

export const stepOf = (m: StripMetrics) => m.itemWidth + m.gap;

/** Units where the pointer lands inside card `index`, at `fromLeft` (0..1) of its width from the left edge. */
export function targetUnits(index: number, fromLeft: number, m: StripMetrics): number {
  return index + (fromLeft * m.itemWidth) / stepOf(m);
}

/** Track translateX (px) that puts the pointer at `units`. */
export function translateForUnits(units: number, m: StripMetrics): number {
  return m.viewportWidth / 2 - units * stepOf(m);
}

/** Units at which the strip has translateX = 0. */
export function unitsForTranslate(translate: number, m: StripMetrics): number {
  return (m.viewportWidth / 2 - translate) / stepOf(m);
}

/** Index of the card under the pointer, or null when the pointer is in a gap. */
export function itemAtUnits(units: number, m: StripMetrics): number | null {
  const step = stepOf(m);
  const px = units * step;
  const index = Math.floor(px / step);
  return px - index * step <= m.itemWidth ? index : null;
}
