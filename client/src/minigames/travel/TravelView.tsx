import type { ComponentChildren } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { CURRENCIES } from '../../content/roster';
import { milestoneMult, nextMilestone } from '../../content/balance';
import { D } from '../../engine/decimal';
import { fmt } from '../../engine/format';
import { incomeMult } from '../../engine/multipliers';
import { BoostCard } from '../../ui/BoostCard';
import { GlobalTab } from '../../ui/GlobalTab';
import { catalogueReady, globalsReady, upgradesReady } from '../../ui/shopDots';
import { Bar, BuyButton, GameTabs, tut } from '../../ui/common';
import { setSound, soundOn, wakeAudio } from '../../ui/juice';
import { act, gameTab, useGame } from '../../ui/store';
import {
  ANIMALS,
  BACK_SEC,
  DESTS,
  GUIDE_BONUS,
  PHOTO_BONUS,
  SCOUT_NEED,
  SCOUT_SEC,
  SEATS,
  STAFF,
  TIER_NAMES,
  TRAVEL_UPGRADES,
  VEHICLES,
  animalDef,
  destDef,
  type DestDef,
  type Scene,
  type TravelUpgId,
} from './config';
import {
  autoRate,
  biggerBus,
  board,
  bought,
  busCost,
  busCount,
  buyDest,
  buyUpgrade,
  buyVehicle,
  cameraCatch,
  depart,
  destFare,
  fullRate,
  fullStaff,
  goldenHour,
  goldenLive,
  goldenMult,
  goldenSec,
  guideMult,
  hireStaff,
  isAvailable,
  nextDest,
  nextVehicle,
  onTravel,
  open,
  photoMult,
  rideAlong,
  snap,
  speciesSeen,
  staffCost,
  startScout,
  tierOf,
  tripSec,
  units,
  upgradeCost,
  upgradeShown,
  vehicleOf,
} from './logic';
import { CoupleSvg, OverlookSvg } from './CoupleSvg';
import { boardSound, buySound, departSound, goldenSound, newSpeciesSound, scoutFailSound, scoutedSound, shutterSound, tripSound } from './sfx';
import { GameTitle } from '../../ui/HowTo';

const COLOR = CURRENCIES.marks.color;

export function TravelView() {
  const s = useGame();
  const tier = tierOf(s);
  const tabs: [string, string, boolean?][] = [
    ['tours', 'Tours'],
    ['staff', 'Staff', upgradesReady(s, 'travel')],
    ['agency', 'Agency', catalogueReady(s, 'travel')],
    ['guide', 'Guide'],
    ['global', 'Global', globalsReady(s, 'travel')],
  ];
  const tab = gameTab('travel', 'tours');
  useEffect(
    () =>
      onTravel((e) => {
        if (e.kind === 'snap') {
          shutterSound();
          if (e.first) newSpeciesSound();
        } else if (e.kind === 'trip') tripSound();
        else if (e.kind === 'scouted') scoutedSound();
        else scoutFailSound();
      }),
    [],
  );
  return (
    <section class="view game travel" style={{ '--accent': COLOR }}>
      <div class="game-head">
        <GameTitle game="travel">🐐 Artyum & Nastia's Wild Israel Tours</GameTitle>
        <div class="muted small">
          Tier {tier}: {TIER_NAMES[tier] ?? '???'} · outside boosts ×{fmt(incomeMult(s, 'travel'))}
        </div>
      </div>
      <div class="card row between tight">
        <span class="small muted">
          <MuteButton /> {fullStaff(s) ? `Staff on it: ${fmt(autoRate(s))} 🥾/s` : 'Fill the jeep, go, snap the animals.'}
        </span>
        <span class="small" style={{ color: COLOR }} title="Trail Marks per second running every jeep by hand and photographing everything">
          by hand {fmt(fullRate(s))} 🥾/s
        </span>
      </div>
      <GameTabs s={s} game="travel" tabs={tabs} />
      {tab === 'tours' && <ToursTab />}
      {tab === 'staff' && <StaffTab />}
      {tab === 'agency' && <AgencyTab />}
      {tab === 'guide' && <GuideTab />}
      {tab === 'global' && <GlobalTab game="travel" blurb="Global upgrades affect the whole game, not just the tours." />}
    </section>
  );
}

function MuteButton() {
  const [, setV] = useState(0);
  return (
    <button
      class="mute-btn"
      title={soundOn() ? 'Sound on' : 'Sound off'}
      onClick={() => {
        setSound(!soundOn());
        setV((v) => v + 1);
      }}
    >
      {soundOn() ? '🔊' : '🔇'}
    </button>
  );
}

// ---------------------------------------------------------------- tours

function ToursTab() {
  const s = useGame();
  const unscouted = bought(s).filter((d) => !s.games.travel.dests[d.id].scouted);
  return (
    <>
      <Overlook />
      <Viewfinder />
      <GoldenCard />
      <IsraelMap />
      {unscouted.map((d) => (
        <ScoutCard key={d.id} d={d} />
      ))}
      <div class="row between">
        <span class="muted small">
          {open(s).length === 1 ? 'One destination' : `${open(s).length} destinations`} · {vehicleOf(s).icon} {vehicleOf(s).name}
        </span>
        <BuyAmtToggle />
      </div>
      {[...open(s)].reverse().map((d) => (
        <JeepCard key={d.id} d={d} />
      ))}
      <NextDest />
    </>
  );
}

const COUPLE_SAYS: [string, string][] = [
  ['Nastia', 'Ibexes ahead! Everybody stay very still and very quiet.'],
  ['Artyum', 'Hats on, water bottles full. Then we go.'],
  ['Nastia', 'That rock just moved. It’s a turtle! It’s definitely a turtle.'],
  ['Artyum', 'The best view is always one more hill away.'],
  ['Nastia', 'Golden hour soon. Nobody blink.'],
  ['Artyum', 'Stay on the trail. The hoopoe doesn’t wait for latecomers.'],
];

function coupleSays(s: ReturnType<typeof useGame>): [string, string] {
  const p = s.games.travel;
  if (p.scout) return ['Nastia', `Shh… a ${animalDef(destDef(p.scout.id).animals[0]).name.toLowerCase()} is close. Camera ready!`];
  const j = p.dests[p.ride];
  if (j && j.phase === 'boarding' && j.seats === 0) return ['Artyum', `The ${destDef(p.ride).name} jeep is empty. Tap the tourists aboard!`];
  return COUPLE_SAYS[Math.floor(Date.now() / 9000) % COUPLE_SAYS.length];
}

/** Artyum and Nastia on a hazy overlook above the valley. */
function Overlook() {
  const s = useGame();
  const [who, line] = coupleSays(s);
  return (
    <div class="couple-overlook">
      <OverlookSvg />
      <CoupleSvg body cls="overlook-couple" />
      <div class="couple-bubble">
        <b>{who}</b>
        <span>{line}</span>
      </div>
    </div>
  );
}

/** Six hiding places in the viewfinder (left %, bottom %). */
const SPOTS: [number, number][] = [
  [9, 8],
  [27, 30],
  [45, 6],
  [62, 32],
  [79, 10],
  [91, 36],
];

const COVERS: Record<Scene, string[]> = {
  beach: ['🪨', '🌊', '🪨', '🌾', '🌊', '🪨'],
  marsh: ['🌾', '🌿', '🌾', '🌾', '🌿', '🌾'],
  forest: ['🌲', '🌳', '🌿', '🌲', '🪨', '🌳'],
  cliffs: ['🪨', '🌿', '🪨', '🌴', '🪨', '🪨'],
  crater: ['🪨', '🌿', '🪨', '🪨', '🌿', '🪨'],
  golan: ['🪨', '🌾', '🌳', '🪨', '🌾', '🪨'],
  snow: ['🌲', '⛄', '🌲', '🪨', '🌲', '🌲'],
  desert: ['🌴', '🪨', '🌳', '🪨', '🌴', '🪨'],
  reef: ['🪸', '🪨', '🪸', '🪸', '🌿', '🪸'],
  night: ['🌳', '🪨', '🌿', '🪨', '🌳', '🪨'],
};

interface Flash {
  animal: string;
  first: boolean;
  n: number;
}

function Viewfinder() {
  const s = useGame();
  const p = s.games.travel;
  const [flash, setFlash] = useState<Flash | null>(null);
  useEffect(() => {
    let n = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const off = onTravel((e) => {
      if (e.kind !== 'snap') return;
      setFlash({ animal: e.animal, first: e.first, n: ++n });
      clearTimeout(timer);
      timer = setTimeout(() => setFlash(null), 2200);
    });
    return () => {
      off();
      clearTimeout(timer);
    };
  }, []);
  const scouting = p.scout;
  const d = destDef(scouting ? scouting.id : p.ride);
  const jeep = p.dests[p.ride];
  const onTrip = !scouting && jeep?.phase === 'trip';
  const sg = p.sight;
  const golden = goldenLive(s) && !scouting;
  const covers = COVERS[d.scene];
  let status: ComponentChildren;
  if (scouting) {
    const sig = animalDef(d.animals[0]);
    status = (
      <>
        🔍 Scouting <b>{d.name}</b>: photograph the {sig.icon} {sig.name} {scouting.found}/{SCOUT_NEED} · {Math.ceil(SCOUT_SEC - scouting.t)}s
      </>
    );
  } else if (onTrip) {
    status = (
      <>
        📷 On the road to <b>{d.name}</b> · {jeep.snapped} photos, tips ×{fmt(photoMult(jeep.pts))} · {Math.ceil(tripSec(s) - jeep.t)}s
      </>
    );
  } else if (jeep?.phase === 'back') {
    status = <>🏁 Back from {d.name}. Fill the jeep for the next trip.</>;
  } else {
    status = <>🧍 The {d.name} jeep is boarding. Fill it and send it off to see animals.</>;
  }
  return (
    <div class={'card viewfinder-card' + tut(s, 'travel-view')}>
      <div class={`scene scene-${d.scene}` + (golden ? ' golden' : '') + (scouting ? ' scouting' : '') + (onTrip || scouting ? ' live' : '')}>
        <span class="scene-sun" aria-hidden="true">
          {d.scene === 'night' ? '🌙' : d.scene === 'reef' ? '' : '☀️'}
        </span>
        {SPOTS.map(([x, y], i) => {
          const here = sg && sg.spot === i ? sg : null;
          const a = here ? animalDef(here.animal) : null;
          const night = d.scene === 'night' && !!here && !here.snapped;
          return (
            <div key={i} class="spot" style={{ left: `${x}%`, bottom: `${y}%` }}>
              {a && here && (
                <button
                  key={p.sightings}
                  class={'animal' + (here.snapped ? ' snapped' : '') + (a.id === 'hoopoe' ? ' hoopoe' : '') + (a.id === 'leopard' ? ' legend' : '')}
                  aria-label={`Photograph the ${a.name}`}
                  onPointerDown={(ev) => {
                    ev.preventDefault();
                    wakeAudio();
                    act((st) => snap(st));
                  }}
                >
                  {night ? <span class="eyes">● ●</span> : a.icon}
                </button>
              )}
              <span class="cover" aria-hidden="true">
                {covers[i]}
              </span>
            </div>
          );
        })}
        {!onTrip && !scouting && <div class="scene-idle">🚙 Waiting for the jeep…</div>}
        {flash && (
          <div class="snap-flash" key={flash.n}>
            <b>
              📸 {animalDef(flash.animal).icon} {animalDef(flash.animal).name}!
            </b>
            {flash.first && <span class="small">New in the Field Guide: fares +{Math.round(GUIDE_BONUS * 100)}%</span>}
            {!flash.first && animalDef(flash.animal).pts > 1 && <span class="small">Counts as {animalDef(flash.animal).pts} photos!</span>}
          </div>
        )}
      </div>
      <div class="small view-status">{status}</div>
    </div>
  );
}

function GoldenCard() {
  const s = useGame();
  return (
    <BoostCard
      cls="golden-card"
      boost={s.games.travel.golden}
      fire={goldenHour}
      sound={goldenSound}
      name="Golden Hour"
      art={<CoupleSvg />}
      idle={`The light turns perfect: trips pay ×${goldenMult(s)} and animals come out more often for ${goldenSec(s)}s.`}
      live={`Perfect light! Trips pay ×${goldenMult(s)} and the animals are out.`}
      button="🌅 Golden Hour"
      liveButton="🌅"
      burst="GOLDEN HOUR!"
    />
  );
}

const OUTLINE =
  'M54,19 L82,7 L99,4 L101,27 L88,42 L82,44 L81,70 L81,98 L74,138 L66,170 L55,205 L46,231 L41,235 L2,126 L15,113 L21,104 L34,79 L40,60 L46,34 L52,28 Z';

function IsraelMap() {
  const s = useGame();
  const p = s.games.travel;
  const tier = tierOf(s);
  return (
    <div class="card map-card">
      <svg class="israel-map" viewBox="-4 -4 112 246" aria-label="Map of Israel">
        <path d={OUTLINE} class="land" />
        <ellipse cx="85" cy="37" rx="3.5" ry="5.5" class="lake" />
        <ellipse cx="79" cy="118" rx="3.2" ry="17" class="lake" />
        {DESTS.filter((d) => d.tier <= Math.max(tier, 1) + 1).map((d) => {
          const j = p.dests[d.id];
          const state = !j ? 'locked' : !j.scouted ? 'unscouted' : p.ride === d.id ? 'ride' : 'open';
          return (
            <g
              key={d.id}
              class={`pin pin-${state}`}
              onClick={() => {
                if (state === 'open') act((st) => rideAlong(st, d.id));
                else if (state === 'unscouted') act((st) => startScout(st, d.id));
              }}
            >
              <circle cx={d.x} cy={d.y} r={state === 'ride' ? 7 : 5.5} />
              <text x={d.x} y={d.y + 2.6} text-anchor="middle">
                {state === 'locked' ? '·' : state === 'unscouted' ? '🔍' : d.icon}
              </text>
            </g>
          );
        })}
      </svg>
      <div class="map-side small">
        <b>Wild Israel</b>
        <span class="muted">Tap a pin to ride along: the couple's jeep is the one in the viewfinder.</span>
        <span>
          📷 With the <b>{destDef(p.ride).name}</b> jeep
        </span>
        <span class="muted">
          📖 {speciesSeen(s)}/{ANIMALS.length} species · fares ×{guideMult(s).toFixed(2)}
        </span>
        {cameraCatch(s) > 0 && <span class="muted">🎥 Trail cameras catch {Math.round(cameraCatch(s) * 100)}%</span>}
      </div>
    </div>
  );
}

function ScoutCard({ d }: { d: DestDef }) {
  const s = useGame();
  const p = s.games.travel;
  const sig = animalDef(d.animals[0]);
  const here = p.scout?.id === d.id;
  return (
    <div class="card scout-card">
      <div class="card-head">
        <span class="big-icon">{d.icon}</span>
        <div class="grow">
          <div class="card-title">Scout {d.name}</div>
          <div class="muted small">
            Artyum and Nastia go first. Photograph the {sig.icon} {sig.name} {SCOUT_NEED} times in {SCOUT_SEC}s to open it for tours.
          </div>
        </div>
      </div>
      <button
        class={'btn wide' + (here ? '' : ' primary') + tut(s, `travel-scout-${d.id}`)}
        disabled={!!p.scout}
        onClick={() => {
          wakeAudio();
          if (act((st) => startScout(st, d.id))) departSound();
        }}
      >
        {here ? `🔍 Scouting… ${p.scout!.found}/${SCOUT_NEED}` : p.scout ? '⏳ The couple are out scouting' : '🔍 Go scouting'}
      </button>
    </div>
  );
}

function JeepCard({ d }: { d: DestDef }) {
  const s = useGame();
  const p = s.games.travel;
  const j = p.dests[d.id];
  const n = busCount(s, d.id);
  const cost = busCost(s, d.id, n);
  const next = nextMilestone(j.level);
  const riding = p.ride === d.id;
  return (
    <div class={'card jeep phase-' + j.phase + (riding ? ' riding' : '')}>
      <div class="card-head">
        <span class="big-icon">{d.icon}</span>
        <div class="grow">
          <div class="card-title">
            {d.name} <span class="count">Bus Lv {j.level}</span>
            {milestoneMult(j.level) > 1 && <span class="chip">×{milestoneMult(j.level)}</span>}
          </div>
          <div class="muted small">
            {fmt(destFare(s, d.id))} 🥾 a trip before tips{next ? ` · ×2 at Lv ${next}` : ''}
          </div>
        </div>
        {riding ? (
          <span class="chip ride-chip">📷 Couple aboard</span>
        ) : (
          <button class="btn small-btn" onClick={() => act((st) => rideAlong(st, d.id))}>
            📷 Ride along
          </button>
        )}
      </div>
      <div class={'jeep-stage' + tut(s, `travel-jeep-${d.id}`)}>
        <JeepStage d={d} />
      </div>
      <BuyButton
        s={s}
        wide
        cur="marks"
        cost={cost}
        disabled={s.currencies.marks.lt(cost)}
        onClick={() => {
          if (act((st) => biggerBus(st, d.id, n))) buySound();
        }}
        label={`Bigger Bus +${n}`}
      />
    </div>
  );
}

const TOURISTS = ['🧑', '👩', '👴', '🧒', '👱‍♀️', '🧔'];

function JeepStage({ d }: { d: DestDef }) {
  const s = useGame();
  const p = s.games.travel;
  const j = p.dests[d.id];
  if (j.phase === 'boarding') {
    const seated = Math.floor(j.seats + 1e-9);
    const full = seated >= SEATS;
    return (
      <div class="boarding">
        <div class="seats">
          {Array.from({ length: SEATS }, (_, i) => (
            <span key={i} class={'tour-seat' + (i < seated ? ' taken' : '')}>
              {i < seated ? TOURISTS[i % TOURISTS.length] : '💺'}
            </span>
          ))}
        </div>
        {full ? (
          p.staff.guides ? (
            <div class="small muted auto-line">🧭 A guide is taking them out…</div>
          ) : (
            <button
              class="btn primary wide"
              onClick={() => {
                wakeAudio();
                if (act((st) => depart(st, d.id))) departSound();
              }}
            >
              {vehicleOf(s).icon} Let's go!
            </button>
          )
        ) : p.staff.desk ? (
          <div class="small muted auto-line">☎️ The booking desk is filling it…</div>
        ) : (
          <button
            class="btn wide hop-btn"
            onClick={() => {
              wakeAudio();
              if (act((st) => board(st, d.id))) boardSound();
            }}
          >
            🧍 Hop in ({seated}/{SEATS})
          </button>
        )}
      </div>
    );
  }
  if (j.phase === 'trip') {
    const len = tripSec(s);
    return (
      <div class="on-trip">
        <div class="road">
          <span class="vehicle" style={{ left: `${Math.min(88, (j.t / len) * 88)}%` }}>
            {vehicleOf(s).icon}
          </span>
        </div>
        <div class="small">
          On the road · {p.ride === d.id ? `${j.snapped} photos` : cameraCatch(s) > 0 ? 'trail cameras rolling' : 'no one taking photos'} · {Math.ceil(len - j.t)}s
        </div>
        <Bar pct={j.t / len} color={COLOR} />
      </div>
    );
  }
  return (
    <div class="trip-back">
      <div class="back-big">🏁 +{fmt(D(j.lastPay))} 🥾</div>
      <div class="small">
        {j.lastPhotos} photos (tips ×{fmt(photoMult(j.lastPhotos))}) · boarding again in {Math.ceil(BACK_SEC - j.t)}s
      </div>
    </div>
  );
}

function NextDest() {
  const s = useGame();
  const next = nextDest(s);
  if (!next) return <div class="card muted small">🏆 Every corner of Israel is on the itinerary.</div>;
  const { d, cost } = next;
  if (!isAvailable(s, d)) {
    return (
      <div class="card muted small">
        🔒 {d.icon} {d.name}
        {tierOf(s) < d.tier ? ' opens with the next villa stage.' : ` at ${fmt(units(d.unlock))} 🥾 earned in total.`}
      </div>
    );
  }
  return (
    <div class="card upgrade">
      <div class="card-head">
        <span class="big-icon">{d.icon}</span>
        <div class="grow">
          <div class="card-title">{d.name}</div>
          <div class="muted small">
            {d.flavor} A jeep of its own, ×{fmt(d.fee / 10)} the turtle beach's fare. Animals: {d.animals.map((a) => animalDef(a).icon).join(' ')}
          </div>
        </div>
      </div>
      <BuyButton
        s={s}
        wide
        cur="marks"
        cost={cost}
        disabled={s.currencies.marks.lt(cost)}
        onClick={() => {
          if (act((st) => buyDest(st))) buySound();
        }}
        label={`Add ${d.name} (then scout it)`}
      />
    </div>
  );
}

function BuyAmtToggle() {
  const s = useGame();
  const amts: (1 | 10 | 'max')[] = [1, 10, 'max'];
  return (
    <div class="seg">
      {amts.map((a) => (
        <button
          key={String(a)}
          class={'seg-btn' + (s.games.travel.buyAmt === a ? ' active' : '')}
          onClick={() =>
            act((st) => {
              st.games.travel.buyAmt = a;
            })
          }
        >
          {a === 'max' ? 'Max' : `×${a}`}
        </button>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- staff

function StaffTab() {
  const s = useGame();
  const p = s.games.travel;
  return (
    <>
      <div class="muted small pad">
        Each hire takes one step off your hands, at every destination. With the whole staff, the tours keep running while you're away. Your own photos still beat the
        cameras.
      </div>
      {STAFF.map((x) => {
        const cost = staffCost(x.id);
        return (
          <ShopCard key={x.id} icon={x.icon} title={x.name} desc={`${x.desc} (Takes over: ${x.step}.)`}>
            {p.staff[x.id] ? (
              <div class="maxed">HIRED</div>
            ) : (
              <BuyButton
                s={s}
                wide
                tutId={`travel-staff-${x.id}`}
                cur="marks"
                cost={cost}
                disabled={s.currencies.marks.lt(cost)}
                onClick={() => {
                  if (act((st) => hireStaff(st, x.id))) buySound();
                }}
                label="Hire"
              />
            )}
          </ShopCard>
        );
      })}
      <UpgradeCards ids={['nightvision']} />
    </>
  );
}

// ---------------------------------------------------------------- agency

function AgencyTab() {
  const s = useGame();
  const p = s.games.travel;
  const v = nextVehicle(s);
  const cur = vehicleOf(s);
  return (
    <>
      <div class="card">
        <div class="card-head">
          <CoupleSvg cls="big-face" />
          <div class="grow">
            <div class="card-title">Artyum & Nastia</div>
            <div class="muted small">
              Married, muddy and always one more trail away. {p.trips} trips, {p.photos} photos. Every photo on a trip adds +{Math.round(PHOTO_BONUS * 100)}% tips.
            </div>
          </div>
        </div>
      </div>
      <ShopCard icon={cur.icon} title={`Vehicle: ${cur.name}`} desc={`Every fare ×${cur.mult}.`}>
        {v ? (
          v.tier > tierOf(s) ? (
            <div class="muted small">
              🔒 {VEHICLES[v.i].icon} {VEHICLES[v.i].name} arrives with the next villa stage.
            </div>
          ) : (
            <BuyButton
              s={s}
              wide
              cur="marks"
              cost={v.cost}
              disabled={s.currencies.marks.lt(v.cost)}
              onClick={() => {
                if (act((st) => buyVehicle(st))) buySound();
              }}
              label={`Upgrade to the ${VEHICLES[v.i].name} ${VEHICLES[v.i].icon} (×${VEHICLES[v.i].mult})`}
            />
          )
        ) : (
          <div class="maxed">TOP OF THE FLEET</div>
        )}
      </ShopCard>
      <UpgradeCards ids={['hummus', 'stories', 'lens', 'boots', 'sunset', 'lodge', 'procam']} />
      {tierOf(s) < 2 && <div class="card muted small">🔒 Desert Lodges and the Pro Camera arrive with the next villa stage.</div>}
    </>
  );
}

function UpgradeCards({ ids }: { ids: TravelUpgId[] }) {
  const s = useGame();
  const p = s.games.travel;
  return (
    <>
      {TRAVEL_UPGRADES.filter((u) => ids.includes(u.id) && upgradeShown(s, u.id)).map((u) => {
        const level = p.upg[u.id];
        const cost = upgradeCost(u.id, level);
        return (
          <ShopCard key={u.id} icon={u.icon} title={`${u.name} ${level}/${u.max}`} desc={u.desc}>
            {level >= u.max ? (
              <div class="maxed">MAX</div>
            ) : (
              <BuyButton
                s={s}
                wide
                tutId={`travel-upg-${u.id}`}
                cur="marks"
                cost={cost}
                disabled={s.currencies.marks.lt(cost)}
                onClick={() => {
                  if (act((st) => buyUpgrade(st, u.id))) buySound();
                }}
                label="Upgrade"
              />
            )}
          </ShopCard>
        );
      })}
    </>
  );
}

// ---------------------------------------------------------------- field guide

function GuideTab() {
  const s = useGame();
  const g = s.games.travel.guide;
  return (
    <>
      <div class="muted small pad">
        Every species you photograph yourself goes in the Field Guide, and each one adds +{Math.round(GUIDE_BONUS * 100)}% to every fare. {speciesSeen(s)} of{' '}
        {ANIMALS.length} so far: fares ×{guideMult(s).toFixed(2)}.
      </div>
      <div class="guide-grid">
        {ANIMALS.map((a) => {
          const n = g[a.id] ?? 0;
          return (
            <div key={a.id} class={'guide-entry' + (n > 0 ? ' seen' : '')}>
              <span class="guide-icon">{n > 0 ? a.icon : '❓'}</span>
              <div class="grow">
                <b class="small">{n > 0 ? a.name : '???'}</b>
                <div class="muted tiny">{n > 0 ? `${a.fact} (${n} photo${n === 1 ? '' : 's'})` : whereToFind(a.id)}</div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

function whereToFind(id: string): string {
  if (id === 'hoopoe') return 'Could turn up anywhere.';
  if (id === 'leopard') return 'A legend at Ein Gedi.';
  const d = DESTS.find((x) => x.animals.includes(id));
  return d ? `Somewhere around ${d.name}.` : '';
}

function ShopCard({ icon, title, desc, children }: { icon: string; title: string; desc: string; children: ComponentChildren }) {
  return (
    <div class="card upgrade">
      <div class="card-head">
        <span class="big-icon">{icon}</span>
        <div class="grow">
          <div class="card-title">{title}</div>
          <div class="muted small">{desc}</div>
        </div>
      </div>
      {children}
    </div>
  );
}
