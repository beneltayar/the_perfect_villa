import { GRID, type FarmUpgId } from './config';

export interface Tile {
  /** The variety growing here (null = bare soil). */
  crop: string | null;
  /** A sprinkler sits here instead of a crop. */
  spr: boolean;
  /** Growth, 0..1 (1 = ripe). */
  g: number;
  /** Seconds of hand-watering left. */
  wet: number;
}

export interface FarmState {
  /** Land level (see landSize). */
  land: number;
  /** GRID × GRID tiles, row by row; only the owned corner is used. */
  tiles: Tile[];
  learned: string[];
  /** Sprinklers owned (placed or in the shed). */
  sprinklers: number;
  /** Times Eli has been fed. */
  eli: number;
  upg: Record<FarmUpgId, number>;
  buyAmt: 1 | 10 | 'max';
  harvests: number;
  giants: number;
}

export const emptyTile = (): Tile => ({ crop: null, spr: false, g: 0, wet: 0 });

export function newFarm(): FarmState {
  return {
    land: 0,
    tiles: Array.from({ length: GRID * GRID }, emptyTile),
    learned: ['green'],
    sprinklers: 0,
    eli: 0,
    upg: { fert: 0, basket: 0, drill: 0, hoe: 0, sun: 0 },
    buyAmt: 1,
    harvests: 0,
    giants: 0,
  };
}
