import type { GalUpgId } from './config';
import { newBoost, type Boost } from '../../engine/boost';

export interface GalFrame {
  /** The painting hanging in it (null = empty), and how well it was painted (0..1). */
  art: string | null;
  q: number;
  /** Gilding level (1 when bought). The painting earns × this. */
  level: number;
}

export interface GalleryState {
  frames: GalFrame[];
  /** Designs Amit can paint. */
  learned: string[];
  /** Best quality ever painted, per design. */
  best: Record<string, number>;
  upg: Record<GalUpgId, number>;
  buyAmt: 1 | 10 | 'max';
  /** Opening Night: every painting earns ×2 for a while. */
  opening: Boost;
}

export function newGallery(): GalleryState {
  return {
    frames: [{ art: null, q: 0, level: 1 }],
    learned: ['mochi'],
    best: {},
    upg: { lights: 0, steady: 0, master: 0, fame: 0, apprentice: 0 },
    buyAmt: 1,
    opening: newBoost(),
  };
}
