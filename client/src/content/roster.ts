export type MinigameId = 'otaku' | 'casino' | 'battlestation' | 'influencer' | 'gallery' | 'farm' | 'shisha' | 'space' | 'party' | 'law' | 'travel' | 'kitchen' | 'stickers' | 'evileye' | 'chaos';
export type CurrencyId = 'villa' | 'sakura' | 'chips' | 'bits' | 'followers' | 'inspiration' | 'cabbage' | 'puffs' | 'miles' | 'vibes' | 'fees' | 'marks' | 'rolls' | 'sent' | 'blessings' | 'chaos';

export interface CurrencyMeta {
  id: CurrencyId;
  name: string;
  color: string;
  icon: string;
}

export const CURRENCIES: Record<CurrencyId, CurrencyMeta> = {
  villa: { id: 'villa', name: 'Villa Coins', color: '#f4e7c3', icon: '🪙' },
  sakura: { id: 'sakura', name: 'Sakura', color: '#ff7eb6', icon: '🌸' },
  chips: { id: 'chips', name: 'Chips', color: '#f5c542', icon: '🎲' },
  bits: { id: 'bits', name: 'Bits', color: '#3fd8f2', icon: '💾' },
  followers: { id: 'followers', name: 'Followers', color: '#ff8a65', icon: '👥' },
  inspiration: { id: 'inspiration', name: 'Inspiration', color: '#a78bfa', icon: '✨' },
  cabbage: { id: 'cabbage', name: 'Cabbages', color: '#86d65a', icon: '🥬' },
  puffs: { id: 'puffs', name: 'Puffs', color: '#94a3b8', icon: '💨' },
  miles: { id: 'miles', name: 'Moon Miles', color: '#2dd4bf', icon: '🌙' },
  vibes: { id: 'vibes', name: 'Vibes', color: '#e879f9', icon: '🪩' },
  fees: { id: 'fees', name: 'Fees', color: '#93c5fd', icon: '⚖️' },
  marks: { id: 'marks', name: 'Trail Marks', color: '#d9a25f', icon: '🥾' },
  rolls: { id: 'rolls', name: 'Rolls', color: '#a3b84a', icon: '🫔' },
  sent: { id: 'sent', name: 'Stickers Sent', color: '#4ade80', icon: '💬' },
  blessings: { id: 'blessings', name: 'Blessings', color: '#5b8cff', icon: '🧿' },
  chaos: { id: 'chaos', name: 'Chaos', color: '#ff4d4d', icon: '👾' },
};

export interface MinigameMeta {
  id: MinigameId;
  friend: string;
  name: string;
  currency: CurrencyId;
  icon: string;
  tagline: string;
  /** False until the mini game is implemented. It still counts toward balance. */
  playable: boolean;
}

/** Unlock order matters: this is the order players meet the mini games. */
export const ROSTER: MinigameMeta[] = [
  {
    id: 'otaku',
    friend: 'Iftach',
    name: 'Otaku Shop',
    currency: 'sakura',
    icon: '🌸',
    tagline: 'Manga, figures and questionable body pillows.',
    playable: true,
  },
  {
    id: 'casino',
    friend: 'Skuchi',
    name: 'Smoke & Chips Casino',
    currency: 'chips',
    icon: '🎰',
    tagline: 'The house always wins. Usually.',
    playable: true,
  },
  {
    id: 'battlestation',
    friend: 'Benel',
    name: 'Battlestation',
    currency: 'bits',
    icon: '🖥️',
    tagline: 'RGB adds FPS. Everyone knows this.',
    playable: true,
  },
  {
    id: 'influencer',
    friend: 'Irit',
    name: 'Influencer Hub',
    currency: 'followers',
    icon: '📱',
    tagline: 'Everyone is famous. For about fifteen minutes.',
    playable: true,
  },
  {
    id: 'gallery',
    friend: 'Amit',
    name: 'The Gallery',
    currency: 'inspiration',
    icon: '🎨',
    tagline: 'Art is never finished, only sold.',
    playable: true,
  },
  {
    id: 'farm',
    friend: 'Eli',
    name: 'Cabbage Farm',
    currency: 'cabbage',
    icon: '🥬',
    tagline: 'Grown with love. Eaten immediately.',
    playable: true,
  },
  {
    id: 'shisha',
    friend: 'Schneider',
    name: 'Shisha Bar',
    currency: 'puffs',
    icon: '💨',
    tagline: 'Pull up a cushion. Stay a while.',
    playable: true,
  },
  {
    id: 'space',
    friend: 'Avramoon',
    name: 'Space Agency',
    currency: 'miles',
    icon: '🚀',
    tagline: 'One small click for a man.',
    playable: true,
  },
  {
    id: 'party',
    friend: 'Ido',
    name: 'Party Empire',
    currency: 'vibes',
    icon: '🪩',
    tagline: "Everyone's invited. Ido already made the playlist.",
    playable: true,
  },
  {
    id: 'law',
    friend: 'Daniella',
    name: 'Law Firm',
    currency: 'fees',
    icon: '⚖️',
    tagline: 'Objection! (Sustained.)',
    playable: true,
  },
  {
    id: 'travel',
    friend: 'Artyum & Nastia',
    name: 'Wild Israel Tours',
    currency: 'marks',
    icon: '🐐',
    tagline: 'Ibex on the left, ibex on the right.',
    playable: true,
  },
  {
    id: 'kitchen',
    friend: 'Roni',
    name: 'Grape Leaves',
    currency: 'rolls',
    icon: '🫔',
    tagline: 'Tight as a cigar, or Savta will know.',
    playable: true,
  },
  {
    id: 'stickers',
    friend: 'Tal',
    name: 'Sticker Factory',
    currency: 'sent',
    icon: '🏭',
    tagline: "If these leak, it's seven life sentences.",
    playable: true,
  },
  {
    id: 'evileye',
    friend: 'Yanna',
    name: 'Evil Eye Removal',
    currency: 'blessings',
    icon: '🧿',
    tagline: 'Salt on the stove never lies.',
    playable: true,
  },
  {
    id: 'chaos',
    friend: 'Idan',
    name: 'Chaos Factory',
    currency: 'chaos',
    icon: '👾',
    tagline: 'He converts protein to chaos.',
    playable: true,
  },
];

/** Number of designed mini games. Drives global-upgrade cost scaling (VISION §8). */
export const MINIGAME_COUNT = ROSTER.length;

export const metaOf = (id: MinigameId): MinigameMeta => ROSTER.find((m) => m.id === id)!;

export const gameOfCurrency = (c: CurrencyId): MinigameMeta | undefined =>
  ROSTER.find((m) => m.currency === c);
