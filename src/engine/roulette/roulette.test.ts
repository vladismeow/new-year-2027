import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { fillerItems, prize, roulette, timings } from '@/config';
import type { CaseItem } from '@/config/types';
import { spinProgress, windUpCurve } from './easing';
import { itemAtUnits, stepOf, targetUnits, translateForUnits, unitsForTranslate, type StripMetrics } from './geometry';
import { runSpin, unitsAt } from './spin';
import { buildStrip } from './strip';

const curve = { accelFraction: roulette.accelFraction, decayPower: roulette.decayPower };
const teaseIndex = roulette.winIndex + roulette.teaseOffset;
const phone: StripMetrics = { viewportWidth: 390, itemWidth: 140, gap: 6 };

const stripOptions = {
  fillers: fillerItems,
  prize,
  length: roulette.stripLength,
  winIndex: roulette.winIndex,
  teaseItemId: roulette.teaseItemId,
  teaseOffset: roulette.teaseOffset,
  minRepeatGap: roulette.minRepeatGap,
  seed: roulette.seed,
};

/** Viewport widths from iPhone SE to 4K desktop, with card sizes the CSS can produce. */
const layouts: StripMetrics[] = [320, 360, 375, 390, 393, 414, 430, 768, 1024, 1440, 1920, 2560].flatMap(
  (viewportWidth) =>
    [104, 118, 132, 140.4, 160, 188].flatMap((itemWidth) =>
      [0, 4, 6, 7.5, 12].map((gap) => ({ viewportWidth, itemWidth, gap })),
    ),
);

const landings = [...roulette.landingRange, 0.94, 0.945, 0.95, 0.955, 0.96];
/** Scale a card can reach: the focused knife during the spin, the prize after landing. */
const maxCardScale = 1.06;

/** What a user would see: the card under the screen-center pointer for a given track translate. */
const cardUnderPointer = (translate: number, m: StripMetrics) => {
  const pointerOnStrip = m.viewportWidth / 2 - translate;
  const step = stepOf(m);
  const index = Math.floor(pointerOnStrip / step);
  return pointerOnStrip - index * step <= m.itemWidth ? index : null;
};

const isPrize = (item: CaseItem) =>
  item.id === prize.id || (item.weapon === prize.weapon && item.skin === prize.skin);

function checkStripRules(strip: CaseItem[]) {
  expect(strip).toHaveLength(roulette.stripLength);

  // Prize only at the final position.
  expect(strip.flatMap((item, i) => (isPrize(item) ? [i] : []))).toEqual([roulette.winIndex]);

  // Green Butterfly right after the prize (to its right on screen) and nowhere else.
  expect(teaseIndex).toBe(roulette.winIndex + 1);
  expect(strip.flatMap((item, i) => (item.id === roulette.teaseItemId ? [i] : []))).toEqual([teaseIndex]);

  // The other 18 items pass the pointer before the stop; the knife is shown right next to it.
  const passed = new Set(strip.slice(0, roulette.winIndex).map((item) => item.id));
  for (const item of fillerItems) {
    if (item.id !== roulette.teaseItemId) expect(passed).toContain(item.id);
  }

  // Only supplied items are used.
  const known = new Set([...fillerItems.map((i) => i.id), prize.id]);
  for (const item of strip) expect(known).toContain(item.id);

  // No neighbours match, repeats are far apart.
  const lastSeen = new Map<string, number>();
  strip.forEach((item, i) => {
    if (i > 0) expect(item.id).not.toBe(strip[i - 1].id);
    const seen = lastSeen.get(item.id);
    if (seen !== undefined) expect(i - seen).toBeGreaterThanOrEqual(roulette.minRepeatGap);
    lastSeen.set(item.id, i);
  });
}

describe('item config', () => {
  it('has exactly 19 roulette items plus the prize, all with unique ids', () => {
    expect(fillerItems).toHaveLength(19);
    expect(new Set(fillerItems.map((i) => i.id)).size).toBe(19);
    expect(fillerItems.some(isPrize)).toBe(false);
  });

  it('points every item and the prize to an existing image', () => {
    for (const item of [...fillerItems, prize]) {
      const path = fileURLToPath(new URL(`../../assets/${item.image}`, import.meta.url));
      expect(existsSync(path), item.image).toBe(true);
    }
  });

  it('uses the green Butterfly Gamma Doppler Emerald as the tease', () => {
    const tease = fillerItems.find((i) => i.id === roulette.teaseItemId);
    expect(tease?.category).toBe('knife');
    expect(tease?.skin).toBe('Gamma Doppler Emerald');
  });
});

describe('buildStrip', () => {
  const strip = buildStrip(stripOptions);

  it('follows every strip rule for the configured seed', () => {
    checkStripRules(strip);
  });

  it('uses items evenly: no item appears more than once above the others', () => {
    const counts = new Map<string, number>();
    strip.slice(0, roulette.winIndex).forEach((item) => counts.set(item.id, (counts.get(item.id) ?? 0) + 1));
    const values = [...counts.values()];
    expect(Math.max(...values) - Math.min(...values)).toBeLessThanOrEqual(1);
  });

  it('is deterministic for a seed', () => {
    expect(buildStrip(stripOptions).map((i) => i.id)).toEqual(strip.map((i) => i.id));
  });

  it('keeps all rules for many seeds', () => {
    for (let seed = 1; seed <= 300; seed++) checkStripRules(buildStrip({ ...stripOptions, seed }));
  });

  it('drops a prize that is also listed as a filler', () => {
    const s = buildStrip({ ...stripOptions, fillers: [...fillerItems, { ...prize, id: 'dup' }] });
    expect(s.filter(isPrize)).toHaveLength(1);
  });

  it('rejects impossible configurations', () => {
    expect(() => buildStrip({ ...stripOptions, winIndex: 10 })).toThrow();
    expect(() => buildStrip({ ...stripOptions, minRepeatGap: 30 })).toThrow();
    expect(() => buildStrip({ ...stripOptions, teaseItemId: 'missing' })).toThrow();
  });
});

describe('spin curve', () => {
  it('starts at 0, ends at 1 and never moves backwards', () => {
    expect(spinProgress(0, curve)).toBe(0);
    expect(spinProgress(1, curve)).toBe(1);
    let previous = 0;
    for (let t = 0; t <= 1; t += 0.0005) {
      const p = spinProgress(t, curve);
      expect(p).toBeGreaterThanOrEqual(previous - 1e-12);
      previous = p;
    }
  });

  it('is continuous at the end of acceleration', () => {
    const a = curve.accelFraction;
    expect(Math.abs(spinProgress(a - 1e-9, curve) - spinProgress(a + 1e-9, curve))).toBeLessThan(1e-6);
  });

  it('decelerates for a long time: the last 30% of time covers only a small distance', () => {
    expect(1 - spinProgress(0.7, curve)).toBeLessThan(0.05);
    expect(1 - spinProgress(0.7, curve)).toBeGreaterThan(0);
  });

  it('winds up backwards and returns to the start', () => {
    expect(windUpCurve(0)).toBe(0);
    expect(windUpCurve(0.5)).toBeCloseTo(-1);
    expect(windUpCurve(1)).toBe(0);
  });
});

describe('landing guarantee', () => {
  it('stops on the prize for every viewport, card size, gap and landing offset', () => {
    for (const m of layouts) {
      for (const landing of landings) {
        const translate = translateForUnits(targetUnits(roulette.winIndex, landing, m), m);
        expect(cardUnderPointer(translate, m)).toBe(roulette.winIndex);
        expect(itemAtUnits(targetUnits(roulette.winIndex, landing, m), m)).toBe(roulette.winIndex);
      }
    }
  });

  it('stops at 94–96% of the prize card width from its left edge', () => {
    const [min, max] = roulette.landingRange;
    expect(min).toBeGreaterThanOrEqual(0.94);
    expect(max).toBeLessThanOrEqual(0.96);
    expect(min).toBeLessThanOrEqual(max);
  });

  it('keeps the pointer visibly inside the prize, a few pixels short of the knife', () => {
    for (const m of layouts) {
      for (const landing of landings) {
        const pointer = targetUnits(roulette.winIndex, landing, m) * stepOf(m);
        const cardLeft = roulette.winIndex * stepOf(m);
        const cardRight = cardLeft + m.itemWidth;
        // 1px outline plus half of the 1px pointer line must fit before the edge.
        expect(cardRight - pointer).toBeGreaterThanOrEqual(1.5 + 1e-9);
        expect(cardRight - pointer).toBeLessThanOrEqual(m.itemWidth * 0.06 + 1e-9);

        // Scaled cards (around their centers) never put the knife under the pointer.
        const knifeLeftScaled = cardRight + m.gap - (m.itemWidth * (maxCardScale - 1)) / 2;
        expect(knifeLeftScaled).toBeGreaterThan(pointer);
        expect(pointer).toBeGreaterThan(cardLeft);
      }
    }
  });

  it('lands on the prize even if the screen is resized mid-spin', () => {
    const after: StripMetrics = { viewportWidth: 844, itemWidth: 188, gap: 8 };
    const landing = 0.95;
    const options = {
      durationMs: timings.spin.total,
      windUpMs: timings.spin.windUp,
      windUpUnits: roulette.windUpCards,
      curve,
      startUnits: unitsForTranslate(0, phone),
    };
    const finalUnits = unitsAt(timings.spin.total, options, targetUnits(roulette.winIndex, landing, after));
    expect(cardUnderPointer(translateForUnits(finalUnits, after), after)).toBe(roulette.winIndex);
  });
});

describe('runSpin', () => {
  const simulate = (fps: number, metrics: StripMetrics, durationMs: number = timings.spin.total) => {
    let clock = 0;
    const queue: Array<(t: number) => void> = [];
    const frames: number[] = [];
    const crossings: number[] = [];
    let completed = false;
    const target = targetUnits(roulette.winIndex, 0.95, metrics);

    runSpin({
      durationMs,
      windUpMs: timings.spin.windUp,
      windUpUnits: roulette.windUpCards,
      curve,
      startUnits: unitsForTranslate(0, metrics),
      getTargetUnits: () => target,
      onFrame: (u) => frames.push(u),
      onCross: (i) => crossings.push(i),
      onComplete: () => (completed = true),
      now: () => clock,
      requestFrame: (cb) => queue.push(cb),
      cancelFrame: () => {},
    });

    let guard = 0;
    while (queue.length && guard++ < 100_000) {
      clock += 1000 / fps;
      queue.shift()!(clock);
    }
    return { frames, crossings, completed, target, metrics };
  };

  it.each([30, 60, 120])('finishes exactly on the prize at %i fps', (fps) => {
    const r = simulate(fps, phone);
    expect(r.completed).toBe(true);
    const last = r.frames[r.frames.length - 1];
    expect(last).toBe(r.target);
    expect(itemAtUnits(last, r.metrics)).toBe(roulette.winIndex);
  });

  it('takes the configured duration regardless of frame rate', () => {
    const at30 = simulate(30, phone).frames.length;
    const at60 = simulate(60, phone).frames.length;
    expect(at60 / at30).toBeCloseTo(2, 1);
  });

  it('ticks once per card, in order, ending on the prize', () => {
    const r = simulate(60, phone);
    for (let i = 1; i < r.crossings.length; i++) expect(r.crossings[i]).toBeGreaterThan(r.crossings[i - 1]);
    expect(r.crossings[r.crossings.length - 1]).toBe(roulette.winIndex);
  });

  describe('almost reaching the green Butterfly', () => {
    const options = {
      durationMs: timings.spin.total,
      windUpMs: timings.spin.windUp,
      windUpUnits: roulette.windUpCards,
      curve,
      startUnits: unitsForTranslate(0, phone),
    };
    const total = timings.spin.total;

    it.each([...roulette.landingRange])('never enters the knife card and never moves back (landing %f)', (landing) => {
      const target = targetUnits(roulette.winIndex, landing, phone);
      const knifeStart = teaseIndex;
      let previous = -Infinity;
      for (let t = timings.spin.windUp; t <= total; t += 2) {
        const u = unitsAt(t, options, target);
        expect(u).toBeGreaterThanOrEqual(previous - 1e-12);
        expect(u).toBeLessThanOrEqual(target + 1e-12);
        expect(u).toBeLessThan(knifeStart);
        previous = u;
      }
    });

    it('creeps visibly towards the knife during the last 1.5–2 seconds', () => {
      const target = targetUnits(roulette.winIndex, 0.95, phone);
      const step = stepOf(phone);
      const px = (fromEnd: number) => (target - unitsAt(total - fromEnd, options, target)) * step;

      // Still moving a noticeable distance, but slower and slower.
      expect(px(2000)).toBeGreaterThan(30);
      expect(px(2000)).toBeLessThan(step);
      expect(px(1500)).toBeGreaterThan(10);
      expect(px(1500)).toBeLessThan(px(2000));
      // Comes to rest smoothly: the last 100 ms covers well under a pixel.
      expect(px(100)).toBeLessThan(0.5);
    });

    it('is already inside the prize card for the whole slow finish', () => {
      const target = targetUnits(roulette.winIndex, 0.95, phone);
      expect(unitsAt(total - 2000, options, target)).toBeGreaterThanOrEqual(roulette.winIndex);
    });
  });

  it('pauses about 1.2 seconds after the stop before the reward starts', () => {
    expect(timings.spin.landingPause).toBeGreaterThanOrEqual(1100);
    expect(timings.spin.landingPause).toBeLessThanOrEqual(1300);
  });

  it('keeps the spin duration within 8–12 seconds', () => {
    expect(timings.spin.total).toBeGreaterThanOrEqual(8000);
    expect(timings.spin.total).toBeLessThanOrEqual(12000);
  });
});
