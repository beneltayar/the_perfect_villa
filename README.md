# The Perfect Villa

A mobile-first web idle game built for our friend group. Each friend gets their own
mini idle game, every mini game feeds the others, and each player works toward their
own goal: building **the Perfect Villa**.

It takes heavy inspiration from *The Perfect Tower II*: lots of small idle games
that affect each other, so there is always something to do.

- **Vision & design:** [VISION.md](VISION.md)
- **Status:** pre-production. Only the vision is written so far.

## Core ideas

1. **One friend, one mini game, one currency.** Each mini game has its own coloured
   currency, its own upgrades, and tiers that add new mechanics as it grows (for
   example, the casino's VIP floor).
2. **Everything connects.** Within one mini game, prices grow faster than income
   (×2 income → ×4 prices). Progress in the other mini games adds permanent boosts
   that close that gap. Keep them all moving and you barely slow down; focus on one
   and you hit a wall.
3. **Busy, not idle-and-stare.** Offline progress starts at 1% for up to 10 minutes,
   and upgrades raise it to 100% for 72 hours.
4. **Finite, but long.** Act I ends when you finish your villa, after a few weeks of
   play. Later acts can follow.
5. **Single-player, social on the side.** Everyone has their own progression. Friends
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
