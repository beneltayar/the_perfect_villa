import type { Decimal } from '../../engine/decimal';
import type { GameState } from '../../engine/state';
import type { GlobalUpgradeDef } from '../../engine/types';
import type { PortType } from './shapes';

/**
 * Benel's Battlestation: build a PC on a workbench grid.
 *
 * One motherboard sits on the grid. Its edges carry typed sockets. Every part is a
 * polyomino with typed plugs, and a part only fits where every plug lands on a matching
 * socket. Bits/s = compute × (1 + memory) × (1 + graphics) × (1 + storage) × FPGAs × bus.
 * PCIe is shared by GPUs, FPGAs and network cards, so slots are a real choice.
 * Tier 2 (Overclocking) adds fans and coolers that boost the CPUs and GPUs they touch.
 */

export type PartKind = 'board' | 'cpu' | 'ram' | 'gpu' | 'storage' | 'fpga' | 'nic' | 'cooler';

export interface PartDef {
  id: string;
  name: string;
  kind: PartKind;
  icon: string;
  /** ASCII art, see shapes.ts. */
  art: string[];
  /**
   * cpu: compute (Bits/s) · ram/gpu/storage: additive multiplier · fpga: × multiplier
   * nic: + export power · cooler: touching CPUs/GPUs ×(1 + power) · board: bus ×power
   */
  power: number;
  /** Price in units (see unitOf). Fully refunded when sold. */
  price: number;
  /** Lifetime Bits (in units) needed before the supplier stocks it. */
  unlock: number;
  tier: number;
  flavor: string;
}

/**
 * Prices, unlocks and upgrade costs are in "units": one unit is a second of income from the
 * starting rig, captured when the Battlestation opens (BattleState.unit). By then the other
 * mini games' exports already multiply its income enormously, and by different amounts for
 * different play styles, so a fixed price list can't fit everyone.
 */
const unitOf = (s: GameState): Decimal => {
  const u = s.games.battlestation.unit;
  // Set when the game opens; until then nothing here is for sale.
  return u.gt(0) ? u : u.add('1e1000');
};

export const KIND_META: Record<PartKind, { name: string; color: string; stat: string }> = {
  board: { name: 'Motherboard', color: '#1f6f4a', stat: 'Bus speed' },
  cpu: { name: 'CPU', color: '#4da3ff', stat: 'Compute' },
  ram: { name: 'Memory', color: '#4ade80', stat: 'Memory' },
  gpu: { name: 'Graphics card', color: '#ff5d5d', stat: 'Graphics' },
  storage: { name: 'Storage', color: '#f5c542', stat: 'Storage' },
  fpga: { name: 'FPGA', color: '#fb923c', stat: 'Accelerator' },
  nic: { name: 'Network card', color: '#22d3ee', stat: 'Export power' },
  cooler: { name: 'Cooling', color: '#e5e7eb', stat: 'Overclock' },
};

export const PORT_META: Record<PortType, { name: string; color: string }> = {
  cpu: { name: 'CPU socket', color: '#4da3ff' },
  ram: { name: 'RAM slot', color: '#4ade80' },
  pcie: { name: 'PCIe slot', color: '#ff5d5d' },
  ide: { name: 'IDE header', color: '#f5c542' },
  m2: { name: 'M.2 slot', color: '#c084fc' },
  fan: { name: 'Fan header', color: '#e5e7eb' },
};

// prettier-ignore
export const PARTS: PartDef[] = [
  // ---------------- tier 1: the garage build ----------------
  { id: 'breadboard', name: 'Breadboard', kind: 'board', icon: '🟩', tier: 1, power: 1, price: 0, unlock: 0,
    art: ['cr.', '##r', 'i..'],
    flavor: 'Two holes and a dream.' },
  { id: 'potato', name: '386 Potato', kind: 'cpu', icon: '🥔', tier: 1, power: 1, price: 0, unlock: 0,
    art: ['#', 'c'],
    flavor: 'Runs Minesweeper. Mostly.' },
  { id: 'floppy', name: 'Floppy Drive', kind: 'storage', icon: '💾', tier: 1, power: 0.2, price: 10, unlock: 0,
    art: ['#', 'i'],
    flavor: '1.44 MB of pure potential.' },
  { id: 'simm', name: 'SIMM Stick', kind: 'ram', icon: '🟢', tier: 1, power: 0.3, price: 40, unlock: 0,
    art: ['#', '#', 'r'],
    flavor: '4 MB. Enough for anybody.' },

  { id: 'microatx', name: 'Micro-ATX', kind: 'board', icon: '🟩', tier: 1, power: 1.3e0, price: 300, unlock: 150,
    art: ['.ccr.', 'i###r', '.###.', '..p..'],
    flavor: 'A real motherboard. Smells like solder.' },
  { id: 'pentium', name: 'Pentagon II', kind: 'cpu', icon: '🔷', tier: 1, power: 3, price: 1000, unlock: 500,
    art: ['#', 'c'],
    flavor: 'Five whole sides of processing.' },
  { id: 'cdrom', name: 'CD-ROM', kind: 'storage', icon: '💿', tier: 1, power: 0.4, price: 3000, unlock: 1500,
    art: ['##', 'i.'],
    flavor: 'Comes with a free cup holder.' },
  { id: 'ddr', name: 'DDR Stick', kind: 'ram', icon: '🟢', tier: 1, power: 0.8, price: 10000, unlock: 5000,
    art: ['#', '#', '#', 'r'],
    flavor: 'Double the data, double the rate.' },
  { id: 'voodoo', name: 'Voodoo 3D', kind: 'gpu', icon: '🧿', tier: 1, power: 0.5, price: 40000, unlock: 20000,
    art: ['##', '##', 'p.'],
    flavor: 'Black magic, in 16-bit colour.' },

  { id: 'atx', name: 'ATX Gamer', kind: 'board', icon: '🟩', tier: 1, power: 1.7e0, price: 2e5, unlock: 1e5,
    art: ['.ccrr.', 'i####m', 'i####.', '.####p', '.p..p.'],
    flavor: 'Has a heatsink shaped like a dragon.' },
  { id: 'dualcore', name: 'Duo Cerveza', kind: 'cpu', icon: '🍺', tier: 1, power: 10, price: 8e5, unlock: 4e5,
    art: ['##', 'cc'],
    flavor: 'Two cores, each slightly drunk.' },
  { id: 'hdd', name: 'Spinning Rust', kind: 'storage', icon: '🌀', tier: 1, power: 1, price: 3e6, unlock: 1.5e6,
    art: ['##', '##', 'ii'],
    flavor: 'Click. Click. Click. That is normal.' },
  { id: 'ddr2', name: 'DDR2 Long Boi', kind: 'ram', icon: '🟢', tier: 1, power: 1.5e0, price: 1e7, unlock: 5e6,
    art: ['#', '#', '#', '#', 'r'],
    flavor: 'Too long for most cases. Not yours.' },
  { id: 'nic', name: 'LAN Card', kind: 'nic', icon: '🔌', tier: 1, power: 2.5e-1, price: 4e7, unlock: 2e7,
    art: ['#', 'p'],
    flavor: 'Shares your power with the neighbourhood.' },
  { id: 'geforce', name: 'GeFarce 4', kind: 'gpu', icon: '🎮', tier: 1, power: 1.5e0, price: 1.5e8, unlock: 7.5e7,
    art: ['###', '###', 'p..'],
    flavor: 'Can run Crysis at 4 fps.' },
  { id: 'ssd', name: 'SSD Stick', kind: 'storage', icon: '⚡', tier: 1, power: 1.5e0, price: 5e8, unlock: 2.5e8,
    art: ['###', 'm..'],
    flavor: 'Boots before you blink.' },
  { id: 'fpga', name: 'FPGA Board', kind: 'fpga', icon: '🧩', tier: 1, power: 1.3e0, price: 2e9, unlock: 1e9,
    art: ['###', '.#.', '.p.'],
    flavor: 'Reprogram the universe. Multiplies, and stacks.' },

  { id: 'eatx', name: 'E-ATX Donut', kind: 'board', icon: '🍩', tier: 1, power: 2.2e0, price: 1e10, unlock: 5e9,
    art: ['.ccff..', 'r#####p', 'r#####p', '.##c##.', 'm#####.', '.#####p', '.ii.f..'],
    flavor: 'A socket in the middle. Who designed this?' },
  { id: 'quadcore', name: 'Quad Squad', kind: 'cpu', icon: '🟦', tier: 1, power: 30, price: 4e10, unlock: 2e10,
    art: ['##', '##', 'cc'],
    flavor: 'Four cores in a trench coat.' },
  { id: 'monolith', name: 'Monolith', kind: 'cpu', icon: '⬛', tier: 1, power: 100, price: 1e13, unlock: 5e12,
    art: ['.c.', 'c#c', '.c.'],
    flavor: 'Plugs in on all four sides. Only fits a hole.' },
  { id: 'ddr4', name: 'DDR4 Twin Pack', kind: 'ram', icon: '🟢', tier: 1, power: 4, price: 1.5e11, unlock: 7.5e10,
    art: ['##', '##', '##', 'rr'],
    flavor: 'RGB not included. Yet.' },
  { id: 'nvme', name: 'NVMe Blade', kind: 'storage', icon: '🗡️', tier: 1, power: 3, price: 5e11, unlock: 2.5e11,
    art: ['####', 'mm..'],
    flavor: 'So fast it finishes loading before you click.' },
  { id: 'rtx', name: 'RTX Brick', kind: 'gpu', icon: '🧱', tier: 1, power: 5, price: 2e12, unlock: 1e12,
    art: ['####', '####', '####', '.pp.'],
    flavor: 'Weighs more than your desk.' },

  // ---------------- tier 2: overclocking ----------------
  { id: 'fan', name: 'Case Fan', kind: 'cooler', icon: '🌀', tier: 2, power: 0.3, price: 1e15, unlock: 0e0,
    art: ['#', 'f'],
    flavor: 'Touching CPUs and GPUs run ×1.3.' },
  { id: 'tower', name: 'Tower Cooler', kind: 'cooler', icon: '🗼', tier: 2, power: 1, price: 8e15, unlock: 4e15,
    art: ['##', '##', 'f.'],
    flavor: 'A skyscraper of aluminium fins. ×2 to neighbours.' },
  { id: 'blade', name: 'Server Blade', kind: 'board', icon: '🗄️', tier: 2, power: 3, price: 6.4e16, unlock: 3.2e16,
    art: ['.ccccff.c.', 'r########c', 'r#cf##fc#p', 'r########p', '.i.imm.f..'],
    flavor: 'Pockets for a CPU and its personal fan.' },
  { id: 'shredder', name: 'Thread Shredder', kind: 'cpu', icon: '✳️', tier: 2, power: 400, price: 5.1e17, unlock: 2.6e17,
    art: ['.#.', '###', 'c#.'],
    flavor: 'Hugs a motherboard corner. Both plugs must bite.' },
  { id: 'hbm', name: 'HBM Stack', kind: 'ram', icon: '🥞', tier: 2, power: 10, price: 4.1e18, unlock: 2e18,
    art: ['##', '##', 'rr'],
    flavor: 'Memory, but stacked like pancakes.' },
  { id: 'fiber', name: 'Fiber NIC', kind: 'nic', icon: '🌈', tier: 2, power: 1, price: 3.3e19, unlock: 1.6e19,
    art: ['##', 'p.'],
    flavor: 'Literally light speed gossip.' },
  { id: 'raid', name: 'RAID Tower', kind: 'storage', icon: '🗃️', tier: 2, power: 8, price: 2.6e20, unlock: 1.3e20,
    art: ['###', '###', '###', 'i.i'],
    flavor: 'Five drives in a trench coat, mirrored.' },
  { id: 'fpgacluster', name: 'FPGA Cluster', kind: 'fpga', icon: '🧬', tier: 2, power: 2, price: 2.1e21, unlock: 1e21,
    art: ['#.#', '###', 'p.p'],
    flavor: 'Two legs, two PCIe slots, ×2.' },
  { id: 'sli', name: 'Quad-SLI Monster', kind: 'gpu', icon: '🐉', tier: 2, power: 25, price: 1.7e22, unlock: 8.4e21,
    art: ['#####', '#####', '#####', '#####', 'pp.pp'],
    flavor: 'Four GPUs welded together. Needs a pp.pp slot row.' },
  { id: 'aio', name: 'AIO Liquid Loop', kind: 'cooler', icon: '💧', tier: 2, power: 2, price: 1.3e23, unlock: 6.7e22,
    art: ['####', 'f...'],
    flavor: 'A long radiator. ×3 to everything it touches.' },

  { id: 'mainframe', name: 'Mainframe Backplane', kind: 'board', icon: '🏛️', tier: 2, power: 4.5e0, price: 1.1e24, unlock: 5.4e23,
    art: [
      '..fccf...c.',
      '.#########c',
      'r#########p',
      'r#########p',
      'm###ccc###.',
      'm###c.c###i',
      '.###rrr###i',
      'p#########.',
      'p#########.',
      '.#########.',
      '.pp.pp.ffm.',
    ],
    flavor: 'A courtyard full of sockets in the middle.' },
  { id: 'crystal', name: 'Crystal Storage', kind: 'storage', icon: '💎', tier: 2, power: 25, price: 8.6e24, unlock: 4.3e24,
    art: ['#.#', '###', '.m.'],
    flavor: 'Data etched in quartz. Lasts forever.' },
  { id: 'ln2', name: 'LN2 Pot', kind: 'cooler', icon: '🧊', tier: 2, power: 4, price: 6.9e25, unlock: 3.4e25,
    art: ['#', 'f'],
    flavor: 'Liquid nitrogen. ×5 to whatever it touches.' },
  { id: 'qubit', name: 'Qubit Core', kind: 'cpu', icon: '⚛️', tier: 2, power: 3000, price: 5.5e26, unlock: 2.7e26,
    art: ['##.', '.##', '..c'],
    flavor: 'Both on and off. Mostly on.' },
  { id: 'quantum', name: 'Quantum Lattice', kind: 'board', icon: '🔮', tier: 2, power: 7, price: 4.4e27, unlock: 2.2e27,
    art: [
      '.i.ifccccf..c.',
      '.############c',
      'r############p',
      'r#cf######fc#p',
      'r############p',
      'm####cccc####.',
      'm####c..c####i',
      'm####c..c####i',
      '.####rrrr####.',
      'p############.',
      'p##c######c##p',
      'p############p',
      '.############.',
      '.pp.pp.ff.mm..',
    ],
    flavor: 'The final motherboard. Fills the whole bench.' },
];

export const partDef = (id: string): PartDef => {
  const p = PARTS.find((x) => x.id === id);
  if (!p) throw new Error(`Unknown part ${id}`);
  return p;
};

/** Workbench sizes by level: 3×3, 4×3, 4×4, 5×4 … 16×16. */
export const WORKBENCH_MAX_LEVEL = 26;
export function workbenchSize(level: number): { w: number; h: number } {
  const l = Math.min(level, WORKBENCH_MAX_LEVEL);
  return { w: 3 + Math.ceil(l / 2), h: 3 + Math.floor(l / 2) };
}
/** Workbench cost: base × e^(a·L + b·L²) — tracks the motherboard ladder (bigger boards need bigger benches). */
export const WORKBENCH = { base: 10, a: 0.19, b: 0.0423 };

export type BsUpgId = 'overclock' | 'rgb' | 'paste';

export interface BsUpgDef {
  id: BsUpgId;
  name: string;
  icon: string;
  desc: string;
  base: number;
  growth: number;
  max: number;
  tier: number;
}

export const BS_UPGRADES: BsUpgDef[] = [
  { id: 'overclock', name: 'BIOS Overclock', icon: '⏩', desc: 'Compute ×1.25 per level.', base: 100, growth: 6, max: 12, tier: 1 },
  {
    id: 'rgb',
    name: 'RGB Lighting',
    icon: '🌈',
    desc: 'RGB adds FPS. Each different part model in the rig gives +3% Bits per level.',
    base: 2000,
    growth: 12,
    max: 10,
    tier: 1,
  },
  { id: 'paste', name: 'Thermal Paste', icon: '🧴', desc: 'Cooler boosts +25% per level.', base: 3e15, growth: 12, max: 10, tier: 2 },
];

export const TIER_NAMES: Record<number, string> = {
  1: 'Garage Build',
  2: 'Overclocking',
};

export const BS_GLOBALS: GlobalUpgradeDef[] = [
  {
    id: 'bs.keyboard',
    game: 'battlestation',
    name: 'Mechanical Keyboard',
    icon: '⌨️',
    desc: 'All income in every mini game ×1.5',
    currency: 'bits',
    base: 300,
    unit: unitOf,
    curve: 'steep',
    tier: 1,
    effect: { kind: 'incomeAll', mult: 1.5 },
  },
  {
    id: 'bs.miner',
    game: 'battlestation',
    name: 'Crypto Miner',
    icon: '⛏️',
    desc: 'Villa Coin conversion ×1.25',
    currency: 'bits',
    base: 150,
    unit: unitOf,
    curve: 'steep',
    maxLevel: 10,
    tier: 1,
    effect: { kind: 'villaRate', mult: 1.25 },
  },
  {
    id: 'bs.wol',
    game: 'battlestation',
    name: 'Wake-on-LAN',
    icon: '📡',
    desc: 'Offline efficiency +1%',
    currency: 'bits',
    base: 50,
    unit: unitOf,
    curve: 'gentle',
    maxLevel: 5,
    tier: 1,
    effect: { kind: 'offlineEff', add: 0.01 },
  },
  {
    id: 'bs.ups',
    game: 'battlestation',
    name: 'UPS Battery',
    icon: '🔋',
    desc: 'Max offline time +10 min',
    currency: 'bits',
    base: 30,
    unit: unitOf,
    curve: 'gentle',
    maxLevel: 5,
    tier: 1,
    effect: { kind: 'offlineCap', addSec: 600 },
  },
];
