import type { GlobalUpgradeDef } from '../../engine/types';

/**
 * Artyum & Nastya's Wild Israel Tours: nature trips around Israel.
 *
 * Every destination has a jeep. Tap tourists aboard, send it off, and the trip pays a fare when it
 * gets back. Artyum and Nastya ride along in one jeep: its trip shows in the viewfinder, where
 * animals peek out from behind rocks and bushes for a moment. Tap one to photograph it: every photo
 * adds to that trip's tips. A new destination opens only after the couple scout it and photograph
 * its signature animal. The staff take the steps over one by one (a booking desk fills the jeeps,
 * local guides send them off, trail cameras catch some of the animals). Golden Hour is the boost.
 *
 * Prices are written in "units" of this many Trail Marks: about one trip to the turtle beach (no
 * photos), for a typical player when the agency opens (villa stage 10).
 */
export const MARKS_UNIT = 3e74;

/** Taps to fill a jeep, a trip's length, and the time to unload before boarding again. */
export const SEATS = 6;
export const TRIP_SEC = 20;
export const BACK_SEC = 3;

/** An animal peeks out every SPOT_EVERY seconds of a guided trip and stays visible SPOT_SEC. */
export const SPOT_EVERY = 1.6;
export const SPOT_SEC = 1.3;
/** Every photo point adds this much to the trip's fare. */
export const PHOTO_BONUS = 0.2;

/** The rare ones: anywhere / only at the destinations that list it. Points per photo. */
export const HOOPOE_CHANCE = 1 / 25;
export const LEOPARD_CHANCE = 1 / 200;

/** Scouting a new destination: photograph its signature animal this many times in this long. */
export const SCOUT_NEED = 3;
export const SCOUT_SEC = 25;
export const SCOUT_EVERY = 1.4;

/** The booking desk fills a jeep in this long; trail cameras catch this share of the animals. */
export const BOOKING_SEC = 6;
export const CAMERA_CATCH = 0.35;

/** A new species in the Field Guide: every fare +this. */
export const GUIDE_BONUS = 0.05;

export interface AnimalDef {
  id: string;
  name: string;
  icon: string;
  /** Photo points (1 for most). */
  pts: number;
  fact: string;
}

export const ANIMALS: AnimalDef[] = [
  { id: 'turtle', name: 'Loggerhead Turtle', icon: '🐢', pts: 1, fact: 'Nests on the beach in summer; the hatchlings race to the sea.' },
  { id: 'crab', name: 'Ghost Crab', icon: '🦀', pts: 1, fact: 'Sideways at 15 km/h. Try photographing that.' },
  { id: 'jelly', name: 'Nomad Jellyfish', icon: '🪼', pts: 1, fact: 'Every July. Every single July.' },
  { id: 'crane', name: 'Common Crane', icon: '🐦', pts: 1, fact: 'Tens of thousands winter in the Hula Valley.' },
  { id: 'buffalo', name: 'Water Buffalo', icon: '🐃', pts: 1, fact: 'Kept in the reserve to graze the marsh.' },
  { id: 'junglecat', name: 'Jungle Cat', icon: '🐈', pts: 1, fact: 'Hunts in the reeds at dusk.' },
  { id: 'deer', name: 'Persian Fallow Deer', icon: '🦌', pts: 1, fact: 'Brought back to the Carmel after vanishing from Israel.' },
  { id: 'boar', name: 'Wild Boar', icon: '🐗', pts: 1, fact: "Also found in Haifa's bins." },
  { id: 'chameleon', name: 'Common Chameleon', icon: '🦎', pts: 1, fact: 'It was there the whole time.' },
  { id: 'ibex', name: 'Nubian Ibex', icon: '🐐', pts: 1, fact: 'Walks up cliffs that look like walls.' },
  { id: 'hyrax', name: 'Rock Hyrax', icon: '🐹', pts: 1, fact: 'Its closest living relatives are elephants. Really.' },
  { id: 'starling', name: "Tristram's Starling", icon: '🐦', pts: 1, fact: 'Black with orange wings, and loves your sandwich.' },
  { id: 'onager', name: 'Onager', icon: '🐴', pts: 1, fact: 'A wild ass, returned to the Negev in the 1980s.' },
  { id: 'fox', name: "Blanford's Fox", icon: '🦊', pts: 1, fact: 'Climbs like a cat, with ears like satellite dishes.' },
  { id: 'vulture', name: 'Griffon Vulture', icon: '🦅', pts: 1, fact: 'A wingspan of almost three metres.' },
  { id: 'gazelle', name: 'Mountain Gazelle', icon: '🦌', pts: 1, fact: "Israel's national animal." },
  { id: 'wolf', name: 'Arabian Wolf', icon: '🐺', pts: 1, fact: 'Howls at night, rarely seen by day.' },
  { id: 'squirrel', name: 'Persian Squirrel', icon: '🐿️', pts: 1, fact: 'Lives in the oaks of the north.' },
  { id: 'redfox', name: 'Red Fox', icon: '🦊', pts: 1, fact: 'Paw prints all over the snow.' },
  { id: 'owl', name: 'Eagle Owl', icon: '🦉', pts: 1, fact: 'Two orange eyes from the rocks.' },
  { id: 'oryx', name: 'Arabian Oryx', icon: '🦄', pts: 1, fact: 'Seen side-on it has one horn: maybe where unicorns came from.' },
  { id: 'camel', name: 'Dromedary', icon: '🐪', pts: 1, fact: 'Not wild, but very photogenic.' },
  { id: 'scorpion', name: 'Yellow Scorpion', icon: '🦂', pts: 1, fact: 'Glows under UV light. Do not pet.' },
  { id: 'dolphin', name: 'Bottlenose Dolphin', icon: '🐬', pts: 1, fact: 'Visits the reef most mornings.' },
  { id: 'clownfish', name: 'Red Sea Clownfish', icon: '🐠', pts: 1, fact: 'Lives in an anemone and guards it fiercely.' },
  { id: 'flamingo', name: 'Greater Flamingo', icon: '🦩', pts: 1, fact: "Pink from the salt ponds' shrimp." },
  { id: 'jackal', name: 'Golden Jackal', icon: '🦊', pts: 1, fact: 'The howling you hear at every campsite.' },
  { id: 'porcupine', name: 'Crested Porcupine', icon: '🦔', pts: 1, fact: 'Leaves quills on the trail like souvenirs.' },
  { id: 'hyena', name: 'Striped Hyena', icon: '🐕', pts: 1, fact: 'Shy, nocturnal, and much nicer than its reputation.' },
  { id: 'hoopoe', name: 'Hoopoe', icon: '🐦', pts: 3, fact: "Israel's national bird. Counts as three photos!" },
  { id: 'leopard', name: 'Arabian Leopard', icon: '🐆', pts: 10, fact: 'Almost nobody has seen one at Ein Gedi. You just did. Counts as ten photos!' },
];
export const animalDef = (id: string): AnimalDef => ANIMALS.find((a) => a.id === id) ?? ANIMALS[0];

export type Scene = 'beach' | 'marsh' | 'forest' | 'cliffs' | 'crater' | 'golan' | 'snow' | 'desert' | 'reef' | 'night';

export interface DestDef {
  id: string;
  name: string;
  icon: string;
  tier: number;
  /** Fare per trip at level 1, before boosts. */
  fee: number;
  /** Price in units (0 = the first one), and lifetime Trail Marks (units) before it's offered. */
  cost: number;
  unlock: number;
  /** First Bigger Bus price in units (it grows by BUS_GROWTH each level). */
  bus: number;
  /** The animals you can meet there; the first is the one you scout for. */
  animals: string[];
  /** The Arabian leopard can turn up here. */
  leopard?: boolean;
  scene: Scene;
  /** Pin on the map (viewBox 0 0 104 240). */
  x: number;
  y: number;
  flavor: string;
}

type Row = [id: string, name: string, icon: string, tier: number, fee: number, cost: number, unlock: number, bus: number, animals: string[], scene: Scene, x: number, y: number, flavor: string];

const ROWS: Row[] = [
  ['mikhmoret', 'Mikhmoret Turtle Beach', '🐢', 1, 10, 0, 0, 2, ['turtle', 'crab', 'jelly'], 'beach', 40, 60, 'A sea-turtle rescue centre and a beach full of nests.'],
  ['hula', 'Hula Valley', '🐦', 1, 40, 1000, 300, 50, ['crane', 'buffalo', 'junglecat'], 'marsh', 85, 19, 'Half a billion birds fly over Israel each year. Lots stop here.'],
  ['carmel', 'Mount Carmel', '🦌', 1, 160, 1e8, 3e7, 5e6, ['deer', 'boar', 'chameleon'], 'forest', 51, 40, 'Pine forest above Haifa, and deer that came home.'],
  ['eingedi', 'Ein Gedi', '🐐', 1, 640, 3e11, 1e11, 1.5e10, ['ibex', 'hyrax', 'starling'], 'cliffs', 71, 116, 'An oasis of waterfalls above the Dead Sea.'],
  ['ramon', 'Ramon Crater', '🏜️', 1, 2560, 3e12, 1e12, 1.5e11, ['onager', 'ibex', 'fox'], 'crater', 36, 167, "The world's biggest erosion crater. Bring water."],
  ['gamla', 'Gamla', '🦅', 2, 1.024e4, 1e14, 3e13, 5e12, ['vulture', 'gazelle', 'wolf'], 'golan', 93, 30, 'Cliffs on the Golan where the vultures nest.'],
  ['hermon', 'Mount Hermon', '🏔️', 2, 4.1e4, 1e16, 3e15, 5e14, ['squirrel', 'redfox', 'owl'], 'snow', 97, 8, 'The only snow in the country. Everyone goes the same weekend.'],
  ['yotvata', 'Hai-Bar Yotvata', '🦄', 2, 1.64e5, 1e18, 3e17, 5e16, ['oryx', 'camel', 'scorpion'], 'desert', 49, 210, 'A reserve bringing back the animals of the Bible.'],
  ['eilat', 'Eilat Coral Reef', '🐬', 2, 6.55e5, 1e20, 3e19, 5e18, ['dolphin', 'clownfish', 'flamingo'], 'reef', 43, 232, 'Snorkels for everyone. The coral does the rest.'],
  ['night', 'Arava Night Safari', '🌙', 2, 2.6e6, 1e22, 3e21, 5e20, ['jackal', 'porcupine', 'hyena'], 'night', 58, 175, 'Torches off. Look for the eyes.'],
];

export const DESTS: DestDef[] = ROWS.map(([id, name, icon, tier, fee, cost, unlock, bus, animals, scene, x, y, flavor]) => ({
  id,
  name,
  icon,
  tier,
  fee,
  cost,
  unlock,
  bus,
  animals,
  leopard: id === 'eingedi' || undefined,
  scene,
  x,
  y,
  flavor,
}));
export const destDef = (id: string): DestDef => DESTS.find((d) => d.id === id) ?? DESTS[0];
export const BUS_GROWTH = 1.15;

/** What the tours drive: each one replaces the last and multiplies every fare. */
export const VEHICLES: { name: string; icon: string; mult: number; cost: number; tier: number }[] = [
  { name: 'Rented Minivan', icon: '🚐', mult: 1, cost: 0, tier: 1 },
  { name: '4×4 Jeep', icon: '🚙', mult: 1.5, cost: 3000, tier: 1 },
  { name: 'Safari Truck', icon: '🛻', mult: 2.25, cost: 1e10, tier: 1 },
  { name: 'Desert Rover', icon: '🚜', mult: 3.4, cost: 1e12, tier: 1 },
  { name: 'Hot-Air Balloon', icon: '🎈', mult: 5, cost: 1e17, tier: 2 },
  { name: 'Helicopter', icon: '🚁', mult: 7.5, cost: 1e21, tier: 2 },
];

export type StaffId = 'desk' | 'guides' | 'cameras';

/** The staff take over one step each, at every destination. */
export const STAFF: { id: StaffId; name: string; icon: string; step: string; desc: string; cost: number }[] = [
  { id: 'desk', name: 'Booking Desk', icon: '☎️', step: 'Fill the jeep', desc: `Fills every jeep with tourists in ${BOOKING_SEC}s.`, cost: 25 },
  { id: 'guides', name: 'Local Guides', icon: '🧭', step: 'Send it off', desc: 'Send every full jeep on its way.', cost: 2000 },
  {
    id: 'cameras',
    name: 'Trail Cameras',
    icon: '📷',
    step: 'Photograph the animals',
    desc: `Catch ${Math.round(CAMERA_CATCH * 100)}% of the animals on every trip, including the ones you miss.`,
    cost: 1e10,
  },
];

export type TravelUpgId = 'hummus' | 'stories' | 'lens' | 'boots' | 'sunset' | 'nightvision' | 'lodge' | 'procam';

export interface TravelUpgDef {
  id: TravelUpgId;
  name: string;
  icon: string;
  desc: string;
  base: number;
  growth: number;
  max: number;
  tier: number;
}

export const TRAVEL_UPGRADES: TravelUpgDef[] = [
  { id: 'hummus', name: 'Hummus Stop', icon: '🧆', desc: 'Every fare +25% per level. Nobody complains after hummus.', base: 100, growth: 30, max: 10, tier: 1 },
  { id: 'stories', name: "Artyum's Stories", icon: '🗣️', desc: 'Every fare +25% per level. Did you know hyraxes are related to elephants?', base: 1e4, growth: 30, max: 10, tier: 1 },
  { id: 'lens', name: "Nastya's Telephoto Lens", icon: '🔭', desc: 'Animals stay in view 0.3s longer per level.', base: 300, growth: 100, max: 4, tier: 1 },
  { id: 'boots', name: 'Hiking Boots', icon: '🥾', desc: 'Trips 10% shorter per level.', base: 1000, growth: 100, max: 5, tier: 1 },
  { id: 'sunset', name: 'Sunset Spots', icon: '🌄', desc: 'Golden Hour lasts 5s longer per level.', base: 1000, growth: 100, max: 5, tier: 1 },
  { id: 'nightvision', name: 'Night-Vision Cameras', icon: '🎥', desc: 'Trail cameras catch 10% more animals per level.', base: 1e10, growth: 100, max: 4, tier: 1 },
  { id: 'lodge', name: 'Desert Lodges', icon: '🏕️', desc: 'Every fare ×1.5 per level.', base: 1e15, growth: 100, max: 10, tier: 2 },
  { id: 'procam', name: 'Pro Camera', icon: '📸', desc: 'Golden Hour pays +50% more per level.', base: 1e17, growth: 1000, max: 4, tier: 2 },
];

export const TIER_NAMES: Record<number, string> = {
  1: 'Day Trips',
  2: 'Desert Expeditions',
};

export const TRAVEL_GLOBALS: GlobalUpgradeDef[] = [
  {
    id: 'travel.souvenirs',
    game: 'travel',
    name: 'Souvenir Shop',
    icon: '🧲',
    desc: 'Villa Coin conversion ×1.25',
    currency: 'marks',
    base: 250 * MARKS_UNIT,
    curve: 'steep',
    maxLevel: 10,
    tier: 1,
    effect: { kind: 'villaRate', mult: 1.25 },
  },
  {
    id: 'travel.nightpermit',
    game: 'travel',
    name: 'Night Safari Permit',
    icon: '🔦',
    desc: 'Offline efficiency +1%',
    currency: 'marks',
    base: 80 * MARKS_UNIT,
    curve: 'gentle',
    maxLevel: 5,
    tier: 1,
    effect: { kind: 'offlineEff', add: 0.01 },
  },
  {
    id: 'travel.camping',
    game: 'travel',
    name: 'Camping Gear',
    icon: '⛺',
    desc: 'Max offline time +10 min',
    currency: 'marks',
    base: 50 * MARKS_UNIT,
    curve: 'gentle',
    maxLevel: 5,
    tier: 1,
    effect: { kind: 'offlineCap', addSec: 600 },
  },
];
