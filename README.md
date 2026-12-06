# The Perfect Villa

A mobile-first web idle game built for our friend group. Each friend gets their own
mini idle game, every mini game feeds the others, and each player works toward their
own goal: building **the Perfect Villa**.

It takes heavy inspiration from *The Perfect Tower II*: lots of small idle games
that affect each other, so there is always something to do.

- **Vision & design:** [VISION.md](VISION.md)
- **Status:** early build. Otaku Shop and Casino (tiers 1–2 each), Benel's Battlestation PC-building puzzle (tiers 1–2), Irit's Influencer Hub (tiers 1–2), Amit's Gallery line-tracing painting (tiers 1–2), Eli's Cabbage Farm (tiers 1–2), Schneider's Shisha Bar (tiers 1–2), Avramoon's Space Agency tap-to-fly rocket (tiers 1–2), Ido's Party Empire (tiers 1–2), Daniella's Law Firm (tiers 1–2), Artyum & Nastia's Wild Israel Tours (tiers 1–2), Roni's Grape Leaves rolling kitchen (tiers 1–2), Tal's Sticker Factory group-chat sticker clicker (tiers 1–2), Yanna's Evil Eye Removal salt-reading kitchen (tiers 1–2), Idan's Chaos Factory fridge-and-group-chat clicker (tiers 1–2), villa stages 1–15, cross-game boosts, saves and offline progress are playable. A town map moves you between buildings. Online: Google sign-in, cloud saves, friend views, high-five boosts and group buffs, all on Supabase. Live at https://beneltayar.github.io/the_perfect_villa/.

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

## Launch roster (15 of 16), in unlock order

| # | Friend  | Mini game              | Currency    | Colour |
|---|---------|------------------------|-------------|--------|
| 1 | Iftach  | Otaku Shop (anime)     | Sakura      | Pink   |
| 2 | Skuchi  | Smoke & Chips Casino   | Chips       | Gold   |
| 3 | Benel   | Battlestation (gaming) | Bits        | Cyan   |
| 4 | Irit    | Influencer Hub         | Followers   | Coral  |
| 5 | Amit    | The Gallery (art)      | Inspiration | Violet |
| 6 | Eli     | Cabbage Farm           | Cabbages    | Leaf green |
| 7 | Schneider | Shisha Bar           | Puffs       | Smoke grey |
| 8 | Avramoon | Space Agency          | Moon Miles  | Teal       |
| 9 | Ido      | Party Empire          | Vibes       | Magenta    |
| 10 | Daniella | Law Firm             | Fees        | Sky blue   |
| 11 | Artyum & Nastia | Wild Israel Tours | Trail Marks | Sand   |
| 12 | Roni     | Grape Leaves         | Rolls       | Vine-leaf olive |
| 13 | Tal      | Sticker Factory      | Stickers Sent | Chat green |
| 14 | Yanna    | Evil Eye Removal     | Blessings   | Nazar cobalt |
| 15 | Idan     | Chaos Factory        | Chaos       | Blood-pressure red |

The other slot is reserved. The balance model already assumes there will be 16.

## Stack

- **Client:** TypeScript + Vite PWA. The game runs entirely on the client.
- **Backend:** Supabase only (Postgres, Google sign-in). No app server: the client calls
  Postgres functions that store saves, relay boosts and group buffs, and serve friend views.
  The rules live in [supabase/migrations](supabase/migrations) and are tested on PGlite
  (`client/test/db.test.ts`).
- **Hosting:** GitHub Pages, deployed by GitHub Actions on every push to `main`.

## Running locally

```powershell
cd client
npm install
npm run dev      # http://localhost:5173 (also on your LAN, for testing on a phone)
npm test         # unit tests
npm run sim      # headless balance simulator
```

Online features (cloud saves, friends, boosts) need a Supabase project: see [DEPLOY.md](DEPLOY.md).
Want to add a villa stage or your own mini game? See [CONTRIBUTING.md](CONTRIBUTING.md).
Without one the game runs fully offline.
