import type { GameDef } from './gameDef';
import { otakuGame } from './otaku';
import { casinoGame } from './casino';
import { battlestationGame } from './battlestation';
import { influencerGame } from './influencer';
import { galleryGame } from './gallery';
import { farmGame } from './farm';
import { shishaGame } from './shisha';
import { spaceGame } from './space';
import { partyGame } from './party';
import { lawGame } from './law';
import { travelGame } from './travel';
import { kitchenGame } from './kitchen';
import { stickersGame } from './stickers';
import { evilEyeGame } from './evileye';
import { chaosGame } from './chaos';

/**
 * Every playable mini game, in unlock order (the same order as ROSTER). Adding a game: create its
 * folder with an `index.ts` exporting a GameDef, then add it here (see CONTRIBUTING.md).
 *
 * A function, not a constant: the games import the engine, and the engine reads this list, so it
 * must only be read at run time, never while modules are still loading.
 */
export function games(): GameDef[] {
  return [otakuGame, casinoGame, battlestationGame, influencerGame, galleryGame, farmGame, shishaGame, spaceGame, partyGame, lawGame, travelGame, kitchenGame, stickersGame, evilEyeGame, chaosGame];
}

export const gameDef = (id: string): GameDef | undefined => games().find((g) => g.id === id);
