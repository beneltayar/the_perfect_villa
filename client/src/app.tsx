import type { MinigameId } from './content/roster';
import { OtakuView } from './minigames/otaku/OtakuView';
import { CasinoView } from './minigames/casino/CasinoView';
import { BattlestationView } from './minigames/battlestation/BattlestationView';
import { InfluencerView } from './minigames/influencer/InfluencerView';
import { GalleryView } from './minigames/gallery/GalleryView';
import { FarmView } from './minigames/farm/FarmView';
import { ShishaView } from './minigames/shisha/ShishaView';
import { SpaceView } from './minigames/space/SpaceView';
import { PartyView } from './minigames/party/PartyView';
import { LawView } from './minigames/law/LawView';
import { ComingSoonView } from './ui/ComingSoonView';
import { FriendsView } from './ui/FriendsView';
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
  if (v === 'otaku' && s.unlocked.includes('otaku')) return <OtakuView />;
  if (v === 'casino' && s.unlocked.includes('casino')) return <CasinoView />;
  if (v === 'battlestation' && s.unlocked.includes('battlestation')) return <BattlestationView />;
  if (v === 'influencer' && s.unlocked.includes('influencer')) return <InfluencerView />;
  if (v === 'gallery' && s.unlocked.includes('gallery')) return <GalleryView />;
  if (v === 'farm' && s.unlocked.includes('farm')) return <FarmView />;
  if (v === 'shisha' && s.unlocked.includes('shisha')) return <ShishaView />;
  if (v === 'space' && s.unlocked.includes('space')) return <SpaceView />;
  if (v === 'party' && s.unlocked.includes('party')) return <PartyView />;
  if (v === 'law' && s.unlocked.includes('law')) return <LawView />;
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
      <Toasts />
      <OfflineModal />
      <CloudPrompt />
      <NavBar />
    </div>
  );
}
