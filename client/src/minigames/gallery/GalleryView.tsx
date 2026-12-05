import { CURRENCIES } from '../../content/roster';
import { milestoneMult, nextMilestone } from '../../content/balance';
import { fmt } from '../../engine/format';
import { incomeMult } from '../../engine/multipliers';
import { GlobalTab } from '../../ui/GlobalTab';
import { catalogueReady, globalsReady, upgradesReady } from '../../ui/shopDots';
import { BuyButton, tut, TabDot } from '../../ui/common';
import { act, setUi, toast, ui, useGame, type GalTab } from '../../ui/store';
import { AmitSvg } from './AmitSvg';
import { ArtSvg } from './ArtSvg';
import { Easel } from './Easel';
import { BoostCard } from '../../ui/BoostCard';
import { openingSound } from './sfx';
import { AMIT_UPGRADES, ARTS, MASTER_Q, TIER_NAMES, artDef, type ArtDef } from './config';
import {
  openingNight,
  apprenticeLifts,
  buyCount,
  buyFrame,
  buyUpgrade,
  frameRate,
  gild,
  gildCost,
  inspirationRate,
  isAvailable,
  isLearned,
  learn,
  learnCost,
  nextArt,
  nextFrame,
  tierOf,
  units,
  upgradeCost,
} from './logic';
import { GameTitle } from '../../ui/HowTo';

const COLOR = CURRENCIES.inspiration.color;
export const pct = (q: number) => `${Math.floor(q * 100)}%`;

export function GalleryView() {
  const s = useGame();
  const tier = tierOf(s);
  const tabs: [GalTab, string, boolean?][] = [
    ['wall', 'Wall'],
    ['sketchbook', 'Sketchbook', catalogueReady(s, 'gallery')],
    ['amit', 'Amit', upgradesReady(s, 'gallery')],
    ['global', 'Global', globalsReady(s, 'gallery')],
  ];
  return (
    <section class="view game gallery" style={{ '--accent': COLOR }}>
      <div class="game-head">
        <GameTitle game="gallery">🎨 Amit's Gallery</GameTitle>
        <div class="muted small">
          Tier {tier}: {TIER_NAMES[tier] ?? '???'} · outside boosts ×{fmt(incomeMult(s, 'gallery'))}
        </div>
      </div>
      <div class="card row between tight">
        <span class="small muted">Each frame holds one painting. Trace closer, earn more.</span>
        <span class="small" style={{ color: COLOR }}>
          {fmt(inspirationRate(s))} ✨/s
        </span>
      </div>
      <div class="tabs">
        {tabs.map(([id, label, dot]) => (
          <button key={id} class={'tab' + (ui.galTab === id ? ' active' : '') + tut(s, `gal-tab-${id}`)} onClick={() => setUi({ galTab: id, galPick: null })}>
            {label}
            {dot && <TabDot />}
          </button>
        ))}
      </div>
      {ui.galTab === 'wall' && <WallTab />}
      {ui.galTab === 'sketchbook' && <SketchbookTab />}
      {ui.galTab === 'amit' && <AmitTab />}
      {ui.galTab === 'global' && <GlobalTab game="gallery" blurb="Global upgrades affect the whole game, not just the gallery." />}
      {ui.galEasel && <Easel key={`${ui.galEasel.frame}:${ui.galEasel.art}`} frame={ui.galEasel.frame} art={ui.galEasel.art} />}
    </section>
  );
}

function Difficulty({ a }: { a: ArtDef }) {
  const n = ARTS.indexOf(a);
  return (
    <span class="muted small" title="Lines to trace · how close you need to stay">
      {a.drawing.strokes.length} lines · {'●'.repeat(1 + Math.floor(n / 2))}
    </span>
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
          class={'seg-btn' + (s.games.gallery.buyAmt === a ? ' active' : '')}
          onClick={() =>
            act((st) => {
              st.games.gallery.buyAmt = a;
            })
          }
        >
          {a === 'max' ? 'Max' : `×${a}`}
        </button>
      ))}
    </div>
  );
}

const AMIT_SAYS = [
  "It's not a mistake, it's a happy little line.",
  'Art is never finished, only framed.',
  'I paint cute things very seriously.',
  'This one is worth millions. Emotionally.',
  'Hold still, I need you for a portrait.',
  'Inspiration strikes! Usually at 2 a.m.',
];

/** What Amit says at her easel: empty and shaky frames first, otherwise small talk that changes every few seconds. */
function amitSays(s: ReturnType<typeof useGame>): string {
  const g = s.games.gallery;
  if (g.frames.some((f) => !f.art)) return 'An empty frame! Tap it and let me paint something.';
  const shaky = g.frames.find((f) => f.art && f.q < 0.6);
  if (shaky) return `That ${artDef(shaky.art!).name.toLowerCase()} is a bit wobbly. Retrace it?`;
  return AMIT_SAYS[Math.floor(Date.now() / 9000) % AMIT_SAYS.length];
}

function AmitStudio() {
  const s = useGame();
  return (
    <div class="amit-studio">
      <span class="studio-art a1">🖼️</span>
      <span class="studio-art a2">🎨</span>
      <AmitSvg body cls="studio-amit" />
      <div class="amit-bubble">
        <b>Amit</b>
        <span>{amitSays(s)}</span>
      </div>
    </div>
  );
}

function OpeningCard() {
  const s = useGame();
  return (
    <BoostCard
      cls="opening-card"
      boost={s.games.gallery.opening}
      fire={openingNight}
      sound={openingSound}
      name="Opening Night"
      art="🥂"
      idle="Amit throws an opening: every painting earns ×2 for 30s."
      live="The critics are in! Every painting earns double."
      button="🥂 Open the doors"
      liveButton="📸"
      burst="OPENING NIGHT!"
    />
  );
}

function WallTab() {
  const s = useGame();
  const g = s.games.gallery;
  return (
    <>
      <AmitStudio />
      <OpeningCard />
      <div class="row between">
        <span class="muted small">{g.frames.length} frames. Gild a frame to multiply what its painting earns.</span>
        <BuyAmtToggle />
      </div>
      <div class="wall">
        {g.frames.map((_, i) => (
          <FrameCard key={i} i={i} />
        ))}
        <NewFrame />
      </div>
    </>
  );
}

function FrameCard({ i }: { i: number }) {
  const s = useGame();
  const f = s.games.gallery.frames[i];
  const n = buyCount(s, i);
  const cost = gildCost(s, i, n);
  const next = nextMilestone(f.level);
  const learned = ARTS.filter((a) => isLearned(s, a.id));
  const picking = ui.galPick === i;
  const paint = () => {
    if (learned.length === 1) setUi({ galEasel: { frame: i, art: learned[0].id }, galPick: null });
    else setUi({ galPick: picking ? null : i });
  };
  return (
    <div class="frame-card">
      <div class={'frame' + (ui.galFresh === i ? ' fresh' : '')} key={ui.galFresh === i ? `fresh-${f.art}-${f.q}` : 'frame'} onClick={paint}>
        {f.art ? <ArtSvg id={f.art} /> : <div class="frame-empty">Empty frame</div>}
      </div>
      <div class="small seat-name">
        {f.art ? (
          <>
            {artDef(f.art).name} · <b>{pct(f.q)}</b>
            {f.q >= MASTER_Q && ' ⭐'}
            {apprenticeLifts(s, i) && (
              <span class="chip" title="The Apprentice touches this frame up: it earns like his copy of your best painting">
                🧑‍🎨 touched up
              </span>
            )}
          </>
        ) : (
          <span class="muted">Nothing on the wall yet</span>
        )}
      </div>
      <div class="small">
        Gilded Lv {f.level}
        {milestoneMult(f.level) > 1 && <span class="chip">×{milestoneMult(f.level)}</span>}
        <span class="muted">{next ? ` · ×2 at ${next}` : ''}</span>
      </div>
      <div class="small" style={{ color: COLOR }}>
        {fmt(frameRate(s, i))} ✨/s
      </div>
      {picking ? (
        <div class="picker">
          <div class="muted small">Paint which design?</div>
          {[...learned].reverse().map((a) => (
            <button key={a.id} class="btn small wide picker-btn" onClick={() => setUi({ galEasel: { frame: i, art: a.id }, galPick: null })}>
              {a.icon} {a.name} <span class="muted">×{fmt(a.value)}</span>
            </button>
          ))}
          <button class="btn small ghost wide" onClick={() => setUi({ galPick: null })}>
            Cancel
          </button>
        </div>
      ) : (
        <>
          <button class={'btn small wide' + (f.art ? '' : ' primary') + tut(s, `gal-paint-${i}`)} onClick={paint}>
            🖌️ {f.art ? 'Paint a new one' : 'Paint'}
          </button>
          <BuyButton
            s={s}
            wide
            tutId={`gal-gild-${i}`}
            cur="inspiration"
            cost={cost}
            disabled={!f.art || s.currencies.inspiration.lt(cost)}
            onClick={() => act((st) => gild(st, i))}
            label={`Gild +${n}`}
          />
        </>
      )}
    </div>
  );
}

function NewFrame() {
  const s = useGame();
  const next = nextFrame(s);
  if (!next) return null;
  if (tierOf(s) < next.tier)
    return (
      <div class="frame-card empty">
        <span class="seat-avatar">🔒</span>
        <span class="muted small">More wall space with the villa's windows (stage 5).</span>
      </div>
    );
  return (
    <div class="frame-card empty">
      <span class="seat-avatar">🖼️</span>
      <span class="muted small">A new frame for one more painting.</span>
      <BuyButton
        s={s}
        wide
        tutId="gal-frame"
        cur="inspiration"
        cost={next.cost}
        disabled={s.currencies.inspiration.lt(next.cost)}
        onClick={() => act((st) => buyFrame(st))}
        label="Add frame"
      />
    </div>
  );
}

function SketchbookTab() {
  const s = useGame();
  const tier = tierOf(s);
  const open = ARTS.filter((a) => !isLearned(s, a.id) && isAvailable(s, a));
  const learned = ARTS.filter((a) => isLearned(s, a.id));
  const next = nextArt(s);
  return (
    <>
      <div class="muted small pad">
        Learn a design once, paint it as often as you like. Bigger pieces are worth far more, but they have more lines and less room for a shaky
        hand.
      </div>
      {open.map((a) => (
        <LessonCard key={a.id} a={a} />
      ))}
      {open.length === 0 && <div class="card muted small">Amit is still sketching the next idea.</div>}
      {next && (
        <div class="card muted small">
          🔒 Next lesson at {fmt(units(next.unlock))} ✨ earned in total (now {fmt(s.lifetime.inspiration)}).
        </div>
      )}
      {tier < 2 && <div class="card muted small">🔒 Masterpieces need better light: the villa's windows (stage 5).</div>}
      <div class="section-title">Your designs ({learned.length})</div>
      {learned.map((a) => (
        <div class="card lesson" key={a.id}>
          <div class="lesson-thumb">
            <ArtSvg id={a.id} />
          </div>
          <div class="grow">
            <div class="card-title">
              {a.name} <span class="chip">×{fmt(a.value)}</span>
            </div>
            <Difficulty a={a} />
            <div class="small muted">Best: {s.games.gallery.best[a.id] ? pct(s.games.gallery.best[a.id]) : 'not painted yet'}</div>
          </div>
        </div>
      ))}
    </>
  );
}

function LessonCard({ a }: { a: ArtDef }) {
  const s = useGame();
  const cost = learnCost(a);
  return (
    <div class="card lesson">
      <div class="lesson-thumb">
        <ArtSvg id={a.id} />
      </div>
      <div class="grow">
        <div class="card-title">
          {a.name} <span class="chip">×{fmt(a.value)}</span>
        </div>
        <div class="muted small">{a.flavor}</div>
        <Difficulty a={a} />
        <BuyButton
          s={s}
          wide
          tutId={`gal-learn-${a.id}`}
          cur="inspiration"
          cost={cost}
          disabled={s.currencies.inspiration.lt(cost)}
          onClick={() =>
            act((st) => {
              if (learn(st, a.id)) toast(`✏️ Learned ${a.name}! Paint it on the Wall.`);
            })
          }
          label="Learn"
        />
      </div>
    </div>
  );
}

function AmitTab() {
  const s = useGame();
  const tier = tierOf(s);
  return (
    <>
      <div class="card">
        <div class="card-head">
          <AmitSvg cls="big-face" />
          <div class="grow">
            <div class="card-title">Amit</div>
            <div class="muted small">Paints cute things with a very serious face.</div>
          </div>
        </div>
      </div>
      {AMIT_UPGRADES.filter((u) => u.tier <= tier).map((u) => {
        const level = s.games.gallery.upg[u.id];
        const maxed = level >= u.max;
        const cost = upgradeCost(u.id, level);
        return (
          <div class="card upgrade" key={u.id}>
            <div class="card-head">
              <span class="big-icon">{u.icon}</span>
              <div class="grow">
                <div class="card-title">
                  {u.name}{' '}
                  <span class="count">
                    {level}/{u.max}
                  </span>
                </div>
                <div class="muted small">{u.desc}</div>
              </div>
            </div>
            {maxed ? (
              <div class="maxed">MAX</div>
            ) : (
              <BuyButton
                s={s}
                wide
                tutId={`gal-upg-${u.id}`}
                cur="inspiration"
                cost={cost}
                disabled={s.currencies.inspiration.lt(cost)}
                onClick={() => act((st) => buyUpgrade(st, u.id))}
                label="Upgrade"
              />
            )}
          </div>
        );
      })}
      {tier < 2 && <div class="card muted small">🔒 Famous Name and an Apprentice arrive with the villa's windows (stage 5).</div>}
    </>
  );
}
