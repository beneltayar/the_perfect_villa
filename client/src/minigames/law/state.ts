import type { LawUpgId, StaffId } from './config';

/** door (a client waits) → papers (sign, then file) → court → recess (the verdict) → door. */
export type DeskPhase = 'door' | 'papers' | 'court' | 'recess';

export interface Desk {
  /** Training level (fees × this, with milestone doublings). */
  level: number;
  phase: DeskPhase;
  /** Seconds into the hearing or the recess. */
  t: number;
  /** The case on the desk, and pages signed so far (0..PAGES). */
  case: string;
  signed: number;
  filed: boolean;
  /** How the last hearing went (shown during the recess). */
  won: boolean;
}

export interface LawState {
  /** Hired lawyers by id. */
  desks: Record<string, Desk>;
  /** Index into OFFICES. */
  office: number;
  staff: Record<StaffId, boolean>;
  upg: Record<LawUpgId, number>;
  /** "Objection!": seconds left, and until Daniella can object again. */
  objection: { t: number; cd: number };
  cases: number;
  won: number;
  objections: number;
  buyAmt: 1 | 10 | 'max';
}

export const newDesk = (): Desk => ({ level: 1, phase: 'door', t: 0, case: 'contract', signed: 0, filed: false, won: false });

export function newLaw(): LawState {
  return {
    desks: { daniella: newDesk() },
    office: 0,
    staff: { reception: false, runner: false, paralegal: false },
    upg: { coffee: 0, suits: 0, witnesses: 0, pointing: 0, library: 0, corner: 0, evidence: 0 },
    objection: { t: 0, cd: 0 },
    cases: 0,
    won: 0,
    objections: 0,
    buyAmt: 1,
  };
}
