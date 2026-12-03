import type { GlobalUpgradeDef } from '../engine/types';
import { OTAKU_GLOBALS } from '../minigames/otaku/config';
import { CASINO_GLOBALS } from '../minigames/casino/config';
import { BS_GLOBALS } from '../minigames/battlestation/config';
import { INFL_GLOBALS } from '../minigames/influencer/config';

/** Every global upgrade from every mini game. */
export const ALL_GLOBALS: GlobalUpgradeDef[] = [...OTAKU_GLOBALS, ...CASINO_GLOBALS, ...BS_GLOBALS, ...INFL_GLOBALS];
