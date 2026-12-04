import type { GlobalUpgradeDef } from '../engine/types';
import { OTAKU_GLOBALS } from '../minigames/otaku/config';
import { CASINO_GLOBALS } from '../minigames/casino/config';
import { BS_GLOBALS } from '../minigames/battlestation/config';
import { INFL_GLOBALS } from '../minigames/influencer/config';
import { GAL_GLOBALS } from '../minigames/gallery/config';
import { FARM_GLOBALS } from '../minigames/farm/config';
import { SHISHA_GLOBALS } from '../minigames/shisha/config';
import { SPACE_GLOBALS } from '../minigames/space/config';
import { PARTY_GLOBALS } from '../minigames/party/config';
import { LAW_GLOBALS } from '../minigames/law/config';

/** Every global upgrade from every mini game. */
export const ALL_GLOBALS: GlobalUpgradeDef[] = [...OTAKU_GLOBALS, ...CASINO_GLOBALS, ...BS_GLOBALS, ...INFL_GLOBALS, ...GAL_GLOBALS, ...FARM_GLOBALS, ...SHISHA_GLOBALS, ...SPACE_GLOBALS, ...PARTY_GLOBALS, ...LAW_GLOBALS];
