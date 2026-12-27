export type Rarity = 'restricted' | 'classified' | 'covert' | 'contraband' | 'extraordinary';

/** Only categories that are actually present among the supplied images. */
export type ItemCategory = 'pistol' | 'smg' | 'rifle' | 'sniper' | 'machinegun' | 'knife' | 'gloves';

export interface RarityInfo {
  label: string;
  color: string;
}

export interface CaseItem {
  id: string;
  weapon: string;
  skin: string;
  category: ItemCategory;
  rarity: Rarity;
  /** Path relative to `src/assets/`. */
  image: string;
  /** Overrides the glow directly behind the item (e.g. emerald for Gamma Doppler). */
  glowColor?: string;
}

export interface PrizeItem extends CaseItem {
  quality: string;
  /** Rarity name exactly as shown on the reward screen. */
  rarityLabel: string;
  /** Kept as a string so the exact digits are shown. */
  float: string;
  pattern: number;
  statTrak: boolean;
}

export type SoundId =
  | 'tap'
  | 'caseShake'
  | 'caseOpen'
  | 'tick'
  | 'spinStop'
  | 'reveal'
  | 'line'
  | 'bells'
  | 'complete';

export interface SoundConfig {
  /** Path relative to `src/assets/`. Without it the sound is synthesized. */
  file?: string;
  volume: number;
}
