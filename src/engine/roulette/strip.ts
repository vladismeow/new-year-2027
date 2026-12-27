import type { CaseItem } from '@/config/types';
import { createRandom } from './random';

export interface BuildStripOptions {
  fillers: CaseItem[];
  prize: CaseItem;
  length: number;
  winIndex: number;
  teaseItemId: string;
  teaseOffset: number;
  /** The same item never reappears closer than this many cards. */
  minRepeatGap: number;
  seed: number;
}

const isPrizeLike = (item: CaseItem, prize: CaseItem) =>
  item.id === prize.id || (item.weapon === prize.weapon && item.skin === prize.skin);

/**
 * Builds the roulette strip from the supplied items only:
 * - the prize appears exactly once, at `winIndex`;
 * - the tease item appears exactly once, at `winIndex + teaseOffset`;
 * - every other item appears before both the prize and the tease, used as evenly as possible;
 * - repeats are at least `minRepeatGap` cards apart, neighbours never match;
 * - consecutive cards prefer different rarities.
 */
export function buildStrip(options: BuildStripOptions): CaseItem[] {
  const { prize, length, winIndex, teaseOffset, minRepeatGap } = options;
  const teaseIndex = winIndex + teaseOffset;

  if (winIndex < 0 || winIndex >= length) throw new Error('winIndex is outside the strip');
  if (teaseIndex < 0 || teaseIndex >= length || teaseIndex === winIndex) {
    throw new Error('teaseOffset points outside the strip or at the prize');
  }

  const fillers = options.fillers.filter((item) => !isPrizeLike(item, prize));
  const tease = fillers.find((item) => item.id === options.teaseItemId);
  if (!tease) throw new Error(`Tease item "${options.teaseItemId}" is not among fillers`);

  const pool = fillers.filter((item) => item.id !== tease.id);
  if (Math.min(winIndex, teaseIndex) < pool.length) {
    throw new Error('Not enough cards before the stop to show every item');
  }
  if (minRepeatGap > pool.length) throw new Error('minRepeatGap is larger than the number of items');

  const random = createRandom(options.seed);
  const lastSeen = new Map<string, number>();
  const uses = new Map<string, number>();
  const strip: CaseItem[] = [];

  for (let i = 0; i < length; i++) {
    if (i === winIndex) {
      strip.push(prize);
      continue;
    }
    if (i === teaseIndex) {
      strip.push(tease);
      continue;
    }

    const previous = strip[i - 1];
    const allowed = pool.filter((item) => {
      const seen = lastSeen.get(item.id);
      return item.id !== previous?.id && (seen === undefined || i - seen >= minRepeatGap);
    });
    const candidates = allowed.length ? allowed : pool.filter((item) => item.id !== previous?.id);

    const fewestUses = Math.min(...candidates.map((item) => uses.get(item.id) ?? 0));
    const leastUsed = candidates.filter((item) => (uses.get(item.id) ?? 0) === fewestUses);
    const contrasting = leastUsed.filter((item) => item.rarity !== previous?.rarity);
    const choices = contrasting.length ? contrasting : leastUsed;

    const item = choices[Math.floor(random() * choices.length)];
    strip.push(item);
    lastSeen.set(item.id, i);
    uses.set(item.id, (uses.get(item.id) ?? 0) + 1);
  }

  return strip;
}
