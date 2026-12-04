import type { GameDef } from '../gameDef';
import { GAL_GLOBALS } from './config';
import { galleryModule } from './logic';
import { GalleryView } from './GalleryView';

export const galleryGame: GameDef = {
  id: 'gallery',
  // Getters: this file can load while the game's own modules are still loading (import cycles).
  get module() {
    return galleryModule;
  },
  get globals() {
    return GAL_GLOBALS;
  },
  get View() {
    return GalleryView;
  },
};
