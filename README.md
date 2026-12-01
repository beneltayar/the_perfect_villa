# The Perfect Villa

A mobile-first web idle game built for our friend group. Each friend gets their own
mini idle game, every mini game feeds the others, and each player works toward their
own goal: building **the Perfect Villa**.

It takes heavy inspiration from *The Perfect Tower II*: lots of small idle games
that affect each other, so there is always something to do.

- **Vision & design:** [VISION.md](VISION.md)
- **Status:** early build. Otaku Shop and Casino (tiers 1–2 each), villa stages 1–2, cross-game boosts, saves and offline progress are playable. A town map moves you between buildings. Backend: cloud saves, friend views, high-five boosts and group buffs (FastAPI + Supabase, with an in-memory dev mode).

## Core ideas

1. **One friend, one mini game, one currency.** Each mini game has its own coloured
   currency, its own upgrades, and tiers that add new mechanics as it grows (for
   example, the casino's VIP floor).
2. **Everything connects.** Within one mini game, prices grow faster than income.
   Progress in the other mini games adds permanent boosts that close that gap, so it
   pays to switch before the current game feels slow.
3. **Hub Upgrades as checkpoints.** Big hub purchases (×20 all income by default)
   unlock new gameplay and act as the anchor points for balancing.
4. **Busy, not idle-and-stare.** Offline progress starts at 1% for up to 10 minutes,
   and upgrades raise it to 100% for 72 hours.
5. **Finite, but long.** Act I ends when you finish your villa, after a few weeks of
   play. Later acts can follow.
6. **Single-player, social on the side.** Everyone has their own progression. Friends
   can view each other's progress, send each other boosts while both are online, and
   trigger buffs for the whole group through achievements.

## Launch roster (4 of 16), in unlock order

| # | Friend  | Mini game              | Currency    | Colour |
|---|---------|------------------------|-------------|--------|
| 1 | Iftach  | Otaku Shop (anime)     | Sakura      | Pink   |
| 2 | Skuchi  | Smoke & Chips Casino   | Chips       | Gold   |
| 3 | Benel   | Battlestation (gaming) | Bits        | Cyan   |
| 4 | Amit    | The Gallery (art)      | Inspiration | Violet |

The other 12 slots are reserved. The balance model already assumes there will be 16.

## Stack

- **Client:** TypeScript + Vite PWA. The game runs entirely on the client.
- **Backend:** FastAPI + Supabase (Postgres, Google sign-in, Realtime). It only stores
  saves, relays boosts and group buffs, and serves friend views.

## Running locally

```powershell
cd client
npm install
npm run dev      # http://localhost:5173 (also on your LAN, for testing on a phone)
npm test         # unit tests
npm run sim      # headless balance simulator
```

Online features (cloud saves, friends, boosts) need the backend: see [server/README.md](server/README.md).
Without it the game runs fully offline.
