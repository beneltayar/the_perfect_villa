import { ITEMS, type StoreId } from './config';
import { FIND } from './lines';

/**
 * The item hunt's places and words. (A .tsx file on purpose, like lines.tsx: the balance sim only
 * fingerprints .ts files, and nothing here changes what anything costs or pays.)
 *
 * A paid-for item is hunted through a few places. Every place has some, he takes all of it, and
 * it's never enough until the last one: the item's own store.
 */
export type PlaceId = StoreId | 'kiosk' | 'pharm';

/** Every scene is drawn in this box (art/Places.tsx), and the products are laid out in its units. */
export const PLACE_W = 336;
export const PLACE_H = 216;

/** How one product sits where it is, when it isn't simply standing in the place's usual box. */
export interface Look {
  /** Its own tap area, where it differs from the place's. */
  w?: number;
  h?: number;
  /** How far it leans, in degrees. */
  tilt?: number;
  /** It stands on a box this high, which the place draws under it. */
  lift?: number;
  /** `hang`: in a bag on a hook. `card`, `tile`, `row`: a picture inside a card on a screen. */
  as?: 'hang' | 'card' | 'tile' | 'row';
}

/** One product's tap area: its top-left corner, and how it sits there. */
export type Slot = [x: number, y: number, look?: Look];

export interface PlaceDef {
  id: PlaceId;
  /** The words on its sign. */
  sign: string;
  /** Its name inside a sentence: "On to the Kiosk". */
  go: string;
  /** One product's usual tap area, and the top-left corner of each (with its own look, if it has one). */
  w: number;
  h: number;
  slots: Slot[];
}

/** A product standing on a surface `foot` units down: its box is `size` square, and its drawing's feet touch the surface. */
const on = (x: number, foot: number, size: number, look: Look = {}): Slot => [x, foot - (look.lift ?? 0) + Math.round(size * 0.07) - size, { w: size, h: size, ...look }];
/** A product in a bag on a hook at `y`. */
const hung = (x: number, y: number, w: number, look: Look = {}): Slot => [x, y, { w, h: w + 14, as: 'hang', ...look }];
const cards = (xs: number[], ys: number[], look: Look = {}): Slot[] => ys.flatMap((y) => xs.map((x): Slot => [x, y, look]));

/**
 * Where everything stands. The drawings (art/Places.tsx) are built around these numbers: a shelf is
 * drawn under each `on(…)`, a hook over each `hung(…)`, a card behind each of `cards(…)`.
 * No two tap areas overlap, and none is under 42 units (40 px on the narrowest phone).
 */
export const PLACES: Record<PlaceId, PlaceDef> = {
  // A wall of three fridge doors, three shelves behind each, no two doors' shelves at one height.
  ampm: {
    id: 'ampm',
    sign: 'AM:PM',
    go: 'AM:PM',
    w: 48,
    h: 48,
    slots: [on(14, 80, 48), on(57, 140, 50, { tilt: -5 }), on(20, 198, 46), on(162, 86, 50), on(122, 144, 46, { tilt: 4 }), on(152, 198, 50), on(234, 78, 46), on(272, 138, 50), on(232, 198, 48, { tilt: -4 })],
  },
  // A supermarket: a tall shelf (some on boxes), and the deli counter: two on top, one behind its glass.
  tivtaam: {
    id: 'tivtaam',
    sign: 'Tiv Taam',
    go: 'Tiv Taam',
    w: 48,
    h: 48,
    slots: [
      on(12, 102, 50),
      on(74, 102, 46, { lift: 14 }),
      on(134, 102, 54, { tilt: 5 }),
      on(10, 180, 52, { tilt: -4 }),
      on(72, 180, 46),
      on(134, 180, 48, { lift: 14 }),
      on(210, 128, 48),
      on(272, 128, 50, { tilt: 5 }),
      on(245, 186, 46),
    ],
  },
  // A pitzutziya: a drinks fridge, bags on hooks, and a crammed counter over the bins of seeds.
  kiosk: {
    id: 'kiosk',
    sign: 'Kiosk',
    go: 'the Kiosk',
    w: 46,
    h: 46,
    slots: [
      on(13, 96, 46),
      on(53, 150, 46, { tilt: 5 }),
      on(15, 204, 46),
      hung(114, 34, 48),
      hung(188, 44, 50),
      hung(264, 36, 48),
      on(114, 176, 46),
      on(166, 176, 46, { lift: 12 }),
      on(222, 176, 48, { tilt: -5 }),
      on(278, 176, 48, { lift: 6 }),
    ],
  },
  // A health shop: a white shelf unit (four over three) and one tossed in the bargain basket.
  pharm: {
    id: 'pharm',
    sign: 'Health shop',
    go: 'the health shop',
    w: 48,
    h: 48,
    slots: [
      on(106, 96, 46),
      on(160, 96, 50),
      on(216, 96, 44, { lift: 10 }),
      on(270, 96, 50, { tilt: 4 }),
      on(112, 166, 52),
      on(178, 166, 46, { tilt: -5 }),
      on(252, 166, 54),
      on(22, 160, 52, { tilt: -12 }),
    ],
  },
  // A web shop's page: two rows of four product cards.
  iherb: { id: 'iherb', sign: 'iHerb', go: 'iHerb', w: 76, h: 82, slots: cards([10, 90, 170, 250], [40, 126], { as: 'card' }) },
  // A delivery app on a phone: a row of four tiles to swipe through, and two rows of two under it.
  wolt: {
    id: 'wolt',
    sign: 'Wolt',
    go: 'Wolt',
    w: 112,
    h: 44,
    slots: [...cards([13, 71, 129, 187], [37], { w: 54, h: 56, as: 'tile' }), ...cards([13, 129], [96, 143], { as: 'row' })],
  },
};

/** One slot's tap area and look, with the place's own size filled in. */
export function slotBox(place: PlaceId, i: number): Required<Pick<Look, 'w' | 'h' | 'tilt' | 'lift'>> & { x: number; y: number; as: Look['as'] } {
  const def = PLACES[place];
  const [x, y, look = {}] = def.slots[i];
  return { x, y, w: look.w ?? def.w, h: look.h ?? def.h, tilt: look.tilt ?? 0, lift: look.lift ?? 0, as: look.as };
}

/** The order the earlier places are dealt from. */
const EARLIER: PlaceId[] = ['kiosk', 'tivtaam', 'pharm', 'ampm', 'wolt', 'iherb'];

/** How many places an item is hunted through, by its place in the fridge: 2, then 3, 4 and 5. */
export const routeLength = (index: number): number => (index <= 0 ? 2 : index <= 3 ? 3 : index <= 6 ? 4 : 5);

/**
 * The places an item is hunted through, in order. Always the same for the same item: it comes from
 * the item's index in ITEMS. The last place is the item's own store, the earlier ones are other
 * places, and no place comes twice. An unknown item has no route.
 */
export function routeFor(id: string): PlaceId[] {
  const index = ITEMS.findIndex((d) => d.id === id);
  if (index < 0) return [];
  const last: PlaceId = ITEMS[index].store;
  const others = EARLIER.filter((p) => p !== last);
  const before = Array.from({ length: routeLength(index) - 1 }, (_, i) => others[(index + i) % others.length]);
  return [...before, last];
}

/**
 * How many he carries out of a place: all it has. Dozens at the first item's first place (31 to 45),
 * hundreds by the later ones (640 to 940 at the last item's fifth): it grows with the item's place
 * in the fridge and with each place on the way. `roll` (0 to 1) is the luck of what was on the
 * shelf. Only for show: nothing is paid or saved by it.
 */
export function haul(index: number, at: number, roll: number): number {
  return Math.round((36 + 16 * Math.max(0, index)) * (1 + 0.9 * Math.max(0, at)) * (0.85 + 0.4 * roll));
}

/** Two items with nearly the same shape: each always stands on the other's shelves. */
export const TWINS: Record<string, string> = { achla: 'goldhummus', goldhummus: 'achla', pro25: 'pro40', pro40: 'pro25' };

/** Items with no colour to speak of: their wrong-colour copies are tinted another way (see `.chs-fake-n.mono`). */
export const MONO: Record<string, true> = { monster: true };

/** How many wrong-colour copies there are to choose from (`.chs-fake-1` … in styles.css). */
export const FAKES = 3;

export interface Say {
  who: string;
  text: string;
}

/**
 * The line under a place: what the group (and Gemini) had to say about where to look. The reply
 * that actually helps is kept for the last place, which is the one it names.
 */
export function sayFor(id: string, at: number, places: number): Say | null {
  const f = FIND[id];
  if (!f) return null;
  if (at >= places - 1) return f.group.find((g) => g.ok) ?? null;
  const group = f.group.filter((g) => !g.ok);
  const gemini = f.gemini.filter((g) => !g.ok).map((g) => ({ who: HUNT_UI.gemini, text: g.text }));
  const pool = [group[0], gemini[0], group[1], gemini[1]].filter((x): x is Say => !!x);
  return pool.length ? pool[at % pool.length] : null;
}

/** The hunt's own words. */
export const HUNT_UI = {
  dialog: (name: string): string => `Finding ${name}`,
  list: 'Shopping list',
  place: (i: number, n: number): string => `Place ${i} of ${n}`,
  basket: (n: number): string => (n ? `In the basket: ${n}` : 'The basket is empty'),
  fake: (name: string): string => `${name}, in the wrong colour`,
  took: (n: number): string => `Took all ${n}!`,
  plus: (n: number): string => `+${n}`,
  wrong: 'Not that one!',
  wrongColour: 'Right shape, wrong colour!',
  more: (go: string): string => `Not enough! On to ${go}…`,
  enough: 'That will do. Home!',
  stocked: 'Into the fridge!',
  gemini: 'Gemini',
};
