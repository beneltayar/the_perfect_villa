import { render } from 'preact';
import { App } from './app';
import { installMusic } from './audio/music';
import { startGame } from './ui/store';
import { startSync } from './net/sync';
import './styles.css';

startGame();
startSync();
installMusic();

if (import.meta.env.DEV) {
  // Debug handle for testing in the browser console.
  void import('./ui/store').then((m) => Object.assign(window, { villa: { getState: m.getState, act: m.act } }));
  void import('./engine/decimal').then((m) => Object.assign(window, { D: m.D }));
  void import('./engine/hub').then((m) => Object.assign(window, { hub: m }));
}
render(<App />, document.getElementById('app')!);
