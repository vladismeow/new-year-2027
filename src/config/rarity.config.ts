import type { Rarity, RarityInfo } from './types';

export const rarities: Record<Rarity, RarityInfo> = {
  restricted: { label: 'Запрещённое', color: '#8847ff' },
  classified: { label: 'Засекреченное', color: '#d32ce6' },
  covert: { label: 'Тайное', color: '#eb4b4b' },
  contraband: { label: 'Контрабанда', color: '#e4ae39' },
  extraordinary: { label: '★ Экстраординарное', color: '#ffd24d' },
};

/** Knives and gloves get the special gold card treatment. */
export const isSpecialCategory = (category: string) => category === 'knife' || category === 'gloves';
