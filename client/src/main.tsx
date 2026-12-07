import { render } from 'preact';
import { App } from './app';
import { installMusic } from './audio/music';
import { go, replaceState, startGame } from './ui/store';
import { startSync } from './net/sync';
import { registerServiceWorker } from './net/push';
import './styles.css';

// Dev only: `#play-stickers` (also -fresh, -rich, -leak, -t2, -done) opens Tal's Sticker Factory on a demo save,
// `#play-evileye` (also -fresh, -rich, -t2) Yanna's Evil Eye Removal, and `#play-chaos` (same four) Idan's Chaos Factory.
const demo = import.meta.env.DEV && /^#play-(stickers|evileye|chaos)/.test(location.hash);
if (demo) {
  // Block every save write, so a real save is never touched.
  const real = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k: string, v: string) {
    if (!k.startsWith('perfect-villa:save')) real.call(this, k, v);
  };
}
startGame();
if (demo) {
  if (location.hash.startsWith('#play-chaos'))
    void import('./minigames/chaos/demo').then((m) => {
      replaceState(m.demoState(location.hash));
      go('chaos');
    });
  else if (location.hash.startsWith('#play-evileye'))
    void import('./minigames/evileye/demo').then((m) => {
      replaceState(m.demoState(location.hash));
      go('evileye');
    });
  else
    void import('./minigames/stickers/demo').then((m) => {
      replaceState(m.demoState(location.hash));
      go('stickers');
    });
} else {
  startSync();
  registerServiceWorker();
}
installMusic();

if (import.meta.env.DEV) {
  // Debug handle for testing in the browser console.
  void import('./ui/store').then((m) => Object.assign(window, { villa: { getState: m.getState, act: m.act } }));
  void import('./engine/decimal').then((m) => Object.assign(window, { D: m.D }));
  void import('./engine/hub').then((m) => Object.assign(window, { hub: m }));
}
render(<App />, document.getElementById('app')!);
