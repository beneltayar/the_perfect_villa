import type { CatId, UpgId } from './config';

export interface Shelf {
  owned: number;
  stock: number;
  /** Seconds this shelf has been empty (drives the Part-timer). */
  timer: number;
}

export type HypePhase = 'calm' | 'announce' | 'active';

export interface OtakuState {
  shelves: Record<CatId, Shelf>;
  upg: Record<UpgId, number>;
  hype: { phase: HypePhase; t: number; cat: CatId; preordered: boolean };
  totalSold: number;
  buyAmt: 1 | 10 | 'max';
}

const shelf = (owned = 0): Shelf => ({ owned, stock: 0, timer: 0 });

export function newOtaku(): OtakuState {
  return {
    shelves: { manga: shelf(1), posters: shelf(), figures: shelf(), pillows: shelf() },
    upg: { parttimer: 0, tags: 0, shelves: 0, register: 0, forecast: 0 },
    hype: { phase: 'calm', t: 45, cat: 'manga', preordered: false },
    totalSold: 0,
    buyAmt: 1,
  };
}
