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
  /** Price in units (see BITS_UNIT). Parts can't be sold. */
  price: number;
  /** Lifetime Bits (in units) needed before the supplier stocks it. */
  unlock: number;
  tier: number;
  flavor: string;
}

/**
 * Prices, unlocks and upgrade costs are written in "units" of this many Bits: about a second of
 * the starting rig's income for a typical player when the Battlestation opens (the simulator's
 * bots arrive with ~1.8B× from villa stages, globals and exports). It's a fixed number, so a
 * player who arrives stronger simply blazes through the early catalogue.
 */
export const BITS_UNIT = 8e10;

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
  { id: 'trident', name: 'Tri-Core Trident', kind: 'cpu', icon: '🔱', tier: 1, power: 20, price: 2e10, unlock: 1e10,
    art: ['c#c', '.c.'],
    flavor: 'Plugs in on three sides. Loves a pocket.' },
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

  // ---------------- tier 2: overclocking (tier 3 at the end: the Quantum Lattice) ----------------
  { id: 'fan', name: 'Case Fan', kind: 'cooler', icon: '🌀', tier: 2, power: 0.3, price: 1e15, unlock: 0e-4,
    art: ['#', 'f'],
    flavor: 'Touching CPUs and GPUs run ×1.3.' },
  { id: 'tower', name: 'Tower Cooler', kind: 'cooler', icon: '🗼', tier: 2, power: 1, price: 1e17, unlock: 5e16,
    art: ['##', '##', 'f.'],
    flavor: 'A skyscraper of aluminium fins. ×2 to neighbours.' },
  { id: 'blade', name: 'Server Blade', kind: 'board', icon: '🗄️', tier: 2, power: 3, price: 1e19, unlock: 5e18,
    art: ['.ccccff.c.', 'r########c', 'r#cf##fc#p', 'r########p', '.i.imm.f..'],
    flavor: 'Pockets for a CPU and its personal fan.' },
  { id: 'shredder', name: 'Thread Shredder', kind: 'cpu', icon: '✳️', tier: 2, power: 400, price: 1e21, unlock: 5e20,
    art: ['.#.', '###', 'c#.'],
    flavor: 'Hugs a motherboard corner. Both plugs must bite.' },
  { id: 'hbm', name: 'HBM Stack', kind: 'ram', icon: '🥞', tier: 2, power: 10, price: 1e23, unlock: 5e22,
    art: ['##', '##', 'rr'],
    flavor: 'Memory, but stacked like pancakes.' },
  { id: 'fiber', name: 'Fiber NIC', kind: 'nic', icon: '🌈', tier: 2, power: 1, price: 1e25, unlock: 5e24,
    art: ['##', 'p.'],
    flavor: 'Literally light speed gossip.' },
  { id: 'raid', name: 'RAID Tower', kind: 'storage', icon: '🗃️', tier: 2, power: 8, price: 1e27, unlock: 5e26,
    art: ['###', '###', '###', 'i.i'],
    flavor: 'Five drives in a trench coat, mirrored.' },
  { id: 'fpgacluster', name: 'FPGA Cluster', kind: 'fpga', icon: '🧬', tier: 2, power: 2, price: 1e29, unlock: 5e28,
    art: ['#.#', '###', 'p.p'],
    flavor: 'Two legs, two PCIe slots, ×2.' },
  { id: 'sli', name: 'Quad-SLI Monster', kind: 'gpu', icon: '🐉', tier: 2, power: 25, price: 1e31, unlock: 5e30,
    art: ['#####', '#####', '#####', '#####', 'pp.pp'],
    flavor: 'Four GPUs welded together. Needs a pp.pp slot row.' },
  { id: 'aio', name: 'AIO Liquid Loop', kind: 'cooler', icon: '💧', tier: 2, power: 2, price: 1e33, unlock: 5e32,
    art: ['####', 'f...'],
    flavor: 'A long radiator. ×3 to everything it touches.' },

  { id: 'mainframe', name: 'Mainframe Backplane', kind: 'board', icon: '🏛️', tier: 2, power: 4.5e0, price: 1e35, unlock: 5e34,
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
  { id: 'crystal', name: 'Crystal Storage', kind: 'storage', icon: '💎', tier: 2, power: 25, price: 1e37, unlock: 5e36,
    art: ['#.#', '###', '.m.'],
    flavor: 'Data etched in quartz. Lasts forever.' },
  { id: 'ln2', name: 'LN2 Pot', kind: 'cooler', icon: '🧊', tier: 2, power: 4, price: 1e39, unlock: 5e38,
    art: ['#', 'f'],
    flavor: 'Liquid nitrogen. ×5 to whatever it touches.' },
  { id: 'qubit', name: 'Qubit Core', kind: 'cpu', icon: '⚛️', tier: 2, power: 3000, price: 1e41, unlock: 5e40,
    art: ['##.', '.##', '..c'],
    flavor: 'Both on and off. Mostly on. Clicks into a Quantum Lattice bay between two LN2 Pots.' },
  { id: 'quantum', name: 'Quantum Lattice', kind: 'board', icon: '🔮', tier: 3, power: 7, price: 1e74, unlock: 1e73,
    // Four bays, each exactly a Qubit Core plus two LN2 Pots. Every edge slot is sized for the
    // best part of its kind: HBM and Crystal on top and left, the Quad-SLI between two Tower
    // Coolers below, FPGA Clusters and a Fiber NIC on the right. A few plain CPU and fan sockets
    // on the edges give older parts (RGB Lighting loves variety) a home outside the bays.
    art: [
      '.rr.rr..m.f.m.c.',
      '.##############.',
      '.##############p',
      'm##############.',
      '.##..f###..f###p',
      '.##f.c###f.c###.',
      'r##############p',
      'r##############.',
      '.##############p',
      '.##..f###..f###.',
      '.##f.c###f.c###.',
      'm##############p',
      '.##############.',
      '.##############c',
      '.##############c',
      '...fpp.pp.f.p.p.',
    ],
    flavor: 'The final motherboard. Four Qubit bays, and a slot for every one of the best parts.' },
];

export const partDef = (id: string): PartDef => {
  const p = PARTS.find((x) => x.id === id);
  if (!p) throw new Error(`Unknown part ${id}`);
  return p;
};

/** Workbench sizes by level: 3×3, 4×3, 4×4, 5×4 … 16×16 (level 26) … 20×20 (level 34). */
export const WORKBENCH_MAX_LEVEL = 34;
export function workbenchSize(level: number): { w: number; h: number } {
  const l = Math.min(level, WORKBENCH_MAX_LEVEL);
  return { w: 3 + Math.ceil(l / 2), h: 3 + Math.floor(l / 2) };
}
/** Workbench cost: base × e^(a·L + b·L²) — tracks the motherboard ladder (bigger boards need bigger benches). */
export const WORKBENCH = { base: 10, a: 0.19, b: 0.0423 };
/** Past 16×16 (tier 3) the bench grows to 20×20, room for every slot around the Quantum Lattice. */
export const WORKBENCH_XL = { from: 26, base: 1e73, growth: 1.5 };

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
  { id: 'paste', name: 'Thermal Paste', icon: '🧴', desc: 'Cooler boosts +25% per level.', base: 3e15, growth: 1000, max: 10, tier: 2 },
];

export const TIER_NAMES: Record<number, string> = {
  1: 'Garage Build',
  2: 'Overclocking',
  3: 'Quantum Computing',
};

export const BS_GLOBALS: GlobalUpgradeDef[] = [
  {
    id: 'bs.keyboard',
    game: 'battlestation',
    name: 'Mechanical Keyboard',
    icon: '⌨️',
    desc: 'All income in every mini game ×1.5',
    currency: 'bits',
    base: 300 * BITS_UNIT,
    curve: 'steep',
    maxLevel: 20,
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
    base: 150 * BITS_UNIT,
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
    base: 50 * BITS_UNIT,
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
    base: 30 * BITS_UNIT,
    curve: 'gentle',
    maxLevel: 5,
    tier: 1,
    effect: { kind: 'offlineCap', addSec: 600 },
  },
];
