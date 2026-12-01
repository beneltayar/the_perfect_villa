import { ROSTER, type MinigameId } from './content/roster';
import { OtakuView } from './minigames/otaku/OtakuView';
import { CasinoView } from './minigames/casino/CasinoView';
import { ComingSoonView } from './ui/ComingSoonView';
import { HubView } from './ui/HubView';
import { NavBar } from './ui/NavBar';
import { OfflineModal, Toasts, TutorialCard } from './ui/Overlays';
import { TopBar } from './ui/TopBar';
import { ui, useGame } from './ui/store';

function CurrentView() {
  const s = useGame();
  const v = ui.view;
  if (v === 'hub') return <HubView />;
  const meta = ROSTER.find((m) => m.id === v)!;
  if (v === 'otaku' && s.unlocked.includes('otaku')) return <OtakuView />;
  if (v === 'casino' && s.unlocked.includes('casino')) return <CasinoView />;
  return <ComingSoonView id={meta.id as MinigameId} />;
}

export function App() {
  return (
    <div class="app">
      <TopBar />
      <main>
        <CurrentView />
      </main>
      <TutorialCard />
      <Toasts />
      <OfflineModal />
      <NavBar />
    </div>
  );
}
