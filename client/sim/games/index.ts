import type { SimGame } from '../bot';
import { otakuSim } from './otaku';
import { casinoSim } from './casino';
import { battlestationSim } from './battlestation';
import { influencerSim } from './influencer';
import { gallerySim } from './gallery';
import { farmSim } from './farm';
import { shishaSim } from './shisha';
import { spaceSim } from './space';
import { partySim } from './party';
import { lawSim } from './law';
import { travelSim } from './travel';
import { kitchenSim } from './kitchen';
import { stickersSim } from './stickers';
import { evilEyeSim } from './evileye';
import { chaosSim } from './chaos';

/** Every mini game's sim bot, in unlock order (the same order as src/minigames/games.ts). */
export const SIM_GAMES: SimGame[] = [otakuSim, casinoSim, battlestationSim, influencerSim, gallerySim, farmSim, shishaSim, spaceSim, partySim, lawSim, travelSim, kitchenSim, stickersSim, evilEyeSim, chaosSim];
