import type { CaseItem } from './types';

/**
 * The 19 roulette items, one per supplied image (`src/assets/skins/`).
 * Names and rarities verified against the game's paint kit data.
 * The prize AK-47 must not be listed here.
 */
export const fillerItems: CaseItem[] = [
  // Pistols
  { id: 'glock18-fully-tuned', weapon: 'Glock-18', skin: 'Fully Tuned', category: 'pistol', rarity: 'covert', image: 'skins/glock18-fully-tuned.png' },
  { id: 'desert-eagle-printstream', weapon: 'Desert Eagle', skin: 'Printstream', category: 'pistol', rarity: 'covert', image: 'skins/desert-eagle-printstream.png' },
  { id: 'usp-s-cortex', weapon: 'USP-S', skin: 'Cortex', category: 'pistol', rarity: 'classified', image: 'skins/usp-s-cortex.png' },
  { id: 'tec9-decimator', weapon: 'Tec-9', skin: 'Decimator', category: 'pistol', rarity: 'classified', image: 'skins/tec9-decimator.png' },
  { id: 'p2000-handgun', weapon: 'P2000', skin: 'Handgun', category: 'pistol', rarity: 'restricted', image: 'skins/p2000-handgun.png' },

  // SMGs
  { id: 'mac10-neon-rider', weapon: 'MAC-10', skin: 'Neon Rider', category: 'smg', rarity: 'covert', image: 'skins/mac10-neon-rider.png' },
  { id: 'mp9-latte-rush', weapon: 'MP9', skin: 'Latte Rush', category: 'smg', rarity: 'classified', image: 'skins/mp9-latte-rush.png' },
  { id: 'p90-attack-vector', weapon: 'P90', skin: 'Attack Vector', category: 'smg', rarity: 'restricted', image: 'skins/p90-attack-vector.png' },

  // Rifles
  { id: 'm4a4-howl', weapon: 'M4A4', skin: 'Howl', category: 'rifle', rarity: 'contraband', image: 'skins/m4a4-howl.png' },
  { id: 'm4a1s-imminent-danger', weapon: 'M4A1-S', skin: 'Imminent Danger', category: 'rifle', rarity: 'covert', image: 'skins/m4a1s-imminent-danger.png' },
  { id: 'famas-commemoration', weapon: 'FAMAS', skin: 'Commemoration', category: 'rifle', rarity: 'covert', image: 'skins/famas-commemoration.png' },
  { id: 'galil-ar-eco', weapon: 'Galil AR', skin: 'Eco', category: 'rifle', rarity: 'classified', image: 'skins/galil-ar-eco.png' },
  { id: 'aug-lapis-lazuli', weapon: 'AUG', skin: 'Lapis Lazuli', category: 'rifle', rarity: 'restricted', image: 'skins/aug-lapis-lazuli.png' },

  // Snipers
  { id: 'awp-asiimov', weapon: 'AWP', skin: 'Asiimov', category: 'sniper', rarity: 'covert', image: 'skins/awp-asiimov.png' },
  { id: 'ssg08-turbo-peek', weapon: 'SSG 08', skin: 'Turbo Peek', category: 'sniper', rarity: 'classified', image: 'skins/ssg08-turbo-peek.png' },
  { id: 'scar20-emerald', weapon: 'SCAR-20', skin: 'Emerald', category: 'sniper', rarity: 'restricted', image: 'skins/scar20-emerald.png' },

  // Machine gun
  { id: 'negev-power-loader', weapon: 'Negev', skin: 'Power Loader', category: 'machinegun', rarity: 'restricted', image: 'skins/negev-power-loader.png' },

  // Knife and gloves
  {
    id: 'butterfly-gamma-doppler-emerald',
    weapon: '★ Butterfly Knife',
    skin: 'Gamma Doppler Emerald',
    category: 'knife',
    rarity: 'extraordinary',
    image: 'skins/butterfly-knife-gamma-doppler-emerald.png',
    glowColor: '#19e68c',
  },
  {
    id: 'specialist-gloves-crimson-kimono',
    weapon: '★ Specialist Gloves',
    skin: 'Crimson Kimono',
    category: 'gloves',
    rarity: 'extraordinary',
    image: 'skins/specialist-gloves-crimson-kimono.png',
  },
];
