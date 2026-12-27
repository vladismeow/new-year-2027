import type { PrizeItem } from './types';

export const recipient = {
  nickname: '1skv',
};

/** The guaranteed drop. Must not appear among fillers. */
export const prize: PrizeItem = {
  id: 'prize-ak47-nouveau-rouge',
  weapon: 'AK-47',
  skin: 'Nouveau Rouge',
  category: 'rifle',
  rarity: 'classified',
  rarityLabel: 'Classified',
  quality: 'Minimal Wear',
  float: '0.139008373',
  pattern: 665,
  statTrak: false,
  image: 'skins/ak47-nouveau-rouge.png',
};

export const caseAppearance: { image?: string } = {
  /** Path relative to `src/assets/`. Without it the drawn gift case is used. */
  image: undefined,
};

export const links = {
  steamTradeOffers: 'https://steamcommunity.com/my/tradeoffers/',
};

export const roulette = {
  stripLength: 48,
  /** Index of the prize in the strip; it is the only occurrence of the prize. */
  winIndex: 41,
  /** The green Butterfly sits right after the prize (to its right on screen), and nowhere else. */
  teaseItemId: 'butterfly-gamma-doppler-emerald',
  /** Offset of the tease item relative to `winIndex` (+1 = the card the strip almost reaches). */
  teaseOffset: 1,
  /** The same item never reappears closer than this many cards. */
  minRepeatGap: 10,
  /**
   * Random stop point inside the prize card, as a fraction of its width from the left edge.
   * Close to 1 = the pointer stops a few pixels short of the knife. Must stay below 0.97.
   */
  landingRange: [0.94, 0.96] as const,
  /** Fixed seed keeps the strip identical between page loads. */
  seed: 2027,
  /** Pointer pulls back by this many cards during the wind-up. */
  windUpCards: 0.18,
  /** Share of the spin spent accelerating. */
  accelFraction: 0.09,
  /**
   * Higher = the strip stops earlier and then barely moves; 2 keeps it visibly creeping
   * towards the knife during the last ~2 seconds.
   */
  decayPower: 2,
  /** Below this speed (cards per second) the card under the pointer starts to light up. */
  focusSpeed: 7,
};

export const storageKeys = {
  opened: 'nyc2027:opened',
  muted: 'nyc2027:muted',
};
