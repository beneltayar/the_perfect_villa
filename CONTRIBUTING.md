# Contributing

Friends are welcome to add to the Perfect Villa: a new villa stage, a tweak to your own mini game,
or a whole new mini game about you. This guide covers how to do it so the review stays short.

Read [VISION.md](VISION.md) first, especially §5 (the mini game template and what makes a good
one) and §8 (the balance contract).

## Setup

```powershell
cd client
npm install
npm run dev      # http://localhost:5173 (also on your LAN, for testing on a phone)
npm test
npm run sim      # headless balance simulator
```

You don't need Supabase: the game runs fully offline without it.

## What CI checks on your PR

Every PR runs these checks automatically, so you don't have to run the full simulator yourself:

1. **Type-check, tests, build.**
2. **Balance sim.** Two bots (one active, one semi-idle) play the real game from a fresh start
   until the whole villa is built. Both play signed in (×3 income) with friend boosts at their
   cap (Villa Coins ×2) the whole time: that is the pace the game is balanced for, a player in
   an active group. They resume from checkpoints cached on `main`, so only the part
   your change affects is replayed. The check posts a table on the PR with the time each bot
   needs to reach every villa stage, compared with the targets in
   [`client/sim/targets.json`](client/sim/targets.json). It fails if a stage is more than 25%
   off its target, isn't reached, or has no target.
3. **Protected files.** A PR that touches `supabase/` (database migrations apply to the live
   database on merge) or `.github/` (CI) stays red until the owner reviews it and adds the
   `owner-approved` label. Don't change those unless you've agreed it first.

For a quicker local check of a late stage, `npm run sim -- 2400 report out.json` resumes from your
own cache in `client/sim/.cache` (the first run fills it, which takes a while).

## Adding a villa stage

Villa stages live in [`client/src/content/hubStages.ts`](client/src/content/hubStages.ts). Each
one costs every currency that's open by then, multiplies all income by `mult` (×20), and unlocks
something: the next mini game (`unlockGames`) or a new tier inside one (`unlockTiers`).

1. Add the stage at the end of `HUB_STAGES` with a new `id`.
2. Price it. The easiest way: make it unreachable and see what the bots hold when they should
   buy it. `npm run sim -- 3000 probe <index>` (index from 0) logs each currency every 5 minutes.
   Pick the costs from the holdings at the time you want the stage to land.
3. Add a target for it to `client/sim/targets.json`: seconds from a fresh start for each bot.
   The gap between stages keeps growing through the villa (minutes early on, a few hours by
   stage 10); a new stage should keep that trend.
4. Open the PR. The table on it shows whether the bots get there when you meant them to.

## Adding a mini game

Use **Daniella's Law Firm** as the template: it's the newest game and follows every rule below.
Copy its folder and rename things.

### Design checklist (VISION §5)

- **Its own currency** with a unique colour, and a theme about the friend.
- **Manual work first, automated later.** The core loop starts as a few satisfying taps (meet the
  client, sign each page, file at court). Upgrades take each step off your hands one at a time.
  Tapping should still beat the automation a little.
- **Installing something new takes a little hands-on work.** Planting the new seeds,
  painting the new design, seating the new celebrity, slotting the new part into the rig.
  The player should *see* what they bought by putting it in place.
- **A temporary boost you trigger by hand**, with a cooldown ("Objection!", Ido's DJ set,
  Eli's Cabbage Rain). The default is ×2 for 30 s, then 150 s to recharge: use `fireBoost`
  from `engine/boost.ts` and the shared `BoostCard` button (`ui/BoostCard.tsx`). It gives
  players a reason to come back. The sim fires a boost only while its game is the newest one
  open, since that's where a player's attention is.
- **Gentle internal upgrades:** steps of ×1.25 to ×4, not leaps. The boosts from other games
  already grow fast late in the villa, so steep internal multipliers make a whole tier sell out
  in minutes.
- **At least 2 tiers**, each opened by a villa stage, and each adding something new.
- **3 global upgrades** paid in its currency (see `LAW_GLOBALS`).

### Files

Inside `client/src/minigames/<id>/` (copy `law/`):

| File | What it holds |
|---|---|
| `config.ts` | Every number. Prices are in **units** (`FEES_UNIT`): one unit is roughly what one manual loop earns for a typical player when the game opens. Write prices as `1000` (units), not `5e71`. |
| `state.ts` | The game's save state and `newX()`. Only plain data (numbers, strings, records). |
| `logic.ts` | The rules: `tick`, buying, the manual steps, the boost. Exports a `MinigameModule`. No UI here, so tests and the sim can use it. |
| `XView.tsx` | The screen (Preact). Scope all CSS under your game's class, like `.law .desk`, so it can't clash with other games. |
| `sfx.ts` | Optional sounds (Web Audio). Wrap everything in try/catch: a sound must never break the game. |
| `index.ts` | Exports the `GameDef`: module, globals, view, tutorial step, and the shop dots. Use getters as `law/index.ts` does. |
| `howto.ts` | The How To Play cards behind the "?" beside the title: one short card per thing to do, each pointing at its part of the screen (`at`, a CSS selector). Use `<GameTitle>` for the title so the "?" shows up. |

Then, outside the folder (one or two lines each):

1. `client/src/content/roster.ts`: add the id to `MinigameId`, the currency to `CurrencyId` and
   `CURRENCIES`, and the game to the end of `ROSTER`.
2. `client/src/engine/state.ts`: add the state type to `games`, `newX()` to `newGame`, the
   currency to `wallet()`, and `x: 0` to `tiers`.
3. `client/src/minigames/games.ts`: add your `GameDef` to the list.
4. `client/src/content/hubStages.ts`: a villa stage that opens it (`unlockGames: ['x']`), and a
   later one for tier 2 (`unlockTiers: { x: 2 }`).
5. `client/sim/games/<id>.ts`: the sim bot (copy `sim/games/law.ts`), listed in
   `client/sim/games/index.ts`. It says what a player can buy (`options`), what counts as owning
   something for the progression chart (`tally`), and how a player plays by hand (`tick`): the
   active bot taps about 3 times a second; the semi-idle one works everything once every 30
   seconds. Fire the temporary boost only when `ctx.focus` is true (your game is the newest
   one open): nobody runs every boost in every game at once. CI refuses to run without a bot.
6. `client/test/<id>.test.ts`: tests for the core loop, the automation and the boost (see
   `test/law.test.ts`).
7. `VISION.md` §5: a short section describing the game, and the unlock row in §4.

### Exports and deals

The `MinigameModule` in `logic.ts` says how your game boosts the others (VISION §6):

- **`exports`** (every game has one): the permanent boost it gives every other game. Use the
  standard one, `exportToOthers('x', standardExport(lifetimeUnits(s)))` (see `law/logic.ts`);
  it grows with your game's lifetime currency, counted in units. Each game takes these from its
  8 strongest sources only, so adding games never runs away.
- **`deals`** (optional): a boost to one particular game, bought inside yours. Tal's Office
  Supplies for Daniella Corp return `{ law: 1.5 ** office }`, so each level multiplies
  Daniella's Law Firm ×1.5 as well as Tal's own sends (`stickers/logic.ts`). `dealMult` in
  `engine/multipliers.ts` folds deals into the other game's `incomeMult` on top of its imports,
  only while your game is unlocked. Deals don't count toward the strongest-8 limit, so keep them
  gentle steps, like the internal upgrades.

### The friend's cartoon

Each game shows its friend as a flat SVG cartoon (see `law/DaniellaSvg.tsx`). Don't commit
photos to the repo: it's public. (The one exception is Tal's leaked sticker pack,
`stickers/leaked/`: the group's own stickers, which the repo owner approved.)

### Images and other files

Load a file that ships with your game (a `.webp`, a sound) with
`new URL('./file.webp', import.meta.url).href`, with the path written out as a literal so Vite
finds and bundles it (see `stickers/leaked.ts`). Never use `import.meta.glob` or a static image
import (`import pic from './pic.webp'`) in a game module: the balance sim loads the game's
modules under Node, where both crash.

## Pull requests

- One game or one stage per PR.
- Check the game on a phone-sized screen (375 px wide) before opening it.
- Never commit keys, emails or `.env` files. The Supabase anon key is public by design; nothing
  else is.
