import type { MinigameId } from './content/roster';
import { gameDef } from './minigames/games';
import { ComingSoonView } from './ui/ComingSoonView';
import { FriendsView } from './ui/FriendsView';
import { HowToTour } from './ui/HowTo';
import { HubView } from './ui/HubView';
import { MapView } from './ui/MapView';
import { NavBar } from './ui/NavBar';
import { CloudPrompt, OfflineModal, Toasts, TutorialCard } from './ui/Overlays';
import { TopBar } from './ui/TopBar';
import { ui, useGame } from './ui/store';

function CurrentView() {
  const s = useGame();
  const v = ui.view;
  if (v === 'hub') return <HubView />;
  if (v === 'map') return <MapView />;
  if (v === 'friends') return <FriendsView />;
  const g = gameDef(v);
  if (g && s.unlocked.includes(g.id)) return <g.View />;
  return <ComingSoonView id={v as MinigameId} />;
}

export function App() {
  return (
    <div class="app">
      <TopBar />
      <main>
        <CurrentView />
      </main>
      <TutorialCard />
      <HowToTour />
      <Toasts />
      <OfflineModal />
      <CloudPrompt />
      <NavBar />
    </div>
  );
}
