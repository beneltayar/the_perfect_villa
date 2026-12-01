# Vision: The Perfect Villa

## 1. The pitch

A group of 16 friends each get their own small idle game inside one big idle game.
You play *Benel's* gaming rig, *Iftach's* anime shop, *Skuchi's* casino, *Amit's*
gallery, and eventually all 16. Every mini game makes its own currency. Each one also
boosts the others and adds to a shared pool used to build **the Perfect Villa**.
When the villa is done, the group has beaten Act I.

The feel we want is *The Perfect Tower II*: you always have something to click, buy,
start or collect. Progress in one place opens up progress somewhere else.

## 2. Design pillars

| Pillar | What it means in practice |
|--------|---------------------------|
| **Always busy** | Short loops of 5 to 60 seconds. Something is always about to finish. Idle time is a fallback, not the plan. |
| **Concurrency is king** | The best rewards go to players who keep several mini games running at once (see Momentum, §5). |
| **Interconnected** | No mini game stands alone. Each one feeds at least two others and the global economy. |
| **Personal** | Each mini game is an inside joke about a real friend. Its theme, names and flavour text come from that person. |
| **Finite and long** | There is a clear end (the villa), reached in about 3 to 5 weeks of regular play. No infinite treadmill in Act I. |
| **Together** | Your progress helps the group, and the group's progress helps you. Playing at the same time as friends pays off. |
| **Mobile-first** | Built for a phone held in one hand. Big tap targets, nothing that needs hover, fast to load as a PWA. |

## 3. Structure

```
            ┌──────────────── The Perfect Villa (group goal) ────────────────┐
            │   Rooms built with Villa Coins + every mini game's currency    │
            └───────────────────────────────▲────────────────────────────────┘
                                            │
                          Villa Coins (global currency, gold-white)
                                            │
      ┌──────────────┬──────────────────────┼──────────────────────┬──────────────┐
  Battlestation   Otaku Shop          Smoke & Chips             Gallery     … 12 more
   (Bits)          (Sakura)             (Chips)              (Inspiration)
      └──── cross-boosts (synergy matrix, §6) ──────────────────────┘
```

- **Hub screen:** the villa, the group feed, and a quick view of every mini game
  (status, ready-to-collect alerts). One tap takes you into any mini game.
- **Mini games:** each is a full small idle game with its own screen.
- **Villa Coins:** the global currency. Every mini game converts part of its output
  into Villa Coins, and some actions pay them out directly.
- **The Villa:** a list of rooms and features. Each costs Villa Coins *plus* currencies
  from several mini games, so no single mini game can carry you.

## 4. Each mini game (template)

Every mini game follows the same contract so we can add new ones quickly:

1. **Own currency** with a unique colour.
2. **Generators:** buildings, tables, shelves and so on that produce passively.
   Prices rise geometrically.
3. **An active mechanic:** something you tap, time or decide on that beats idle
   output by a wide margin (target: active play gives 3 to 5 times idle output).
4. **Internal upgrades** paid in its own currency.
5. **Global upgrades** paid in its own currency (e.g. *all output ×1.5*,
   *Villa Coin conversion +10%*). Their prices grow steeply and scale with how many
   mini games exist (§7).
6. **Exports:** what it gives other mini games (§6).
7. **Milestones** that count toward group rewards (§8).
8. **An unlock cost** in Villa Coins. Only the player's own friend's mini game is free
   at the start. Everyone starts with *their own* game.

### 4.1 Benel: Battlestation (gaming) · **Bits** · cyan

- **Generators:** PC parts (GPU, CPU, RAM, monitors), then a streaming setup, then
  a pro gaming team.
- **Active:** *Ranked Match*. A short tap or reaction challenge, about 20 seconds long.
  Winning pays a burst of Bits and raises your rank. Each rank tier multiplies output.
- **Internal upgrades:** overclocking, RGB (purely cosmetic, which is the joke),
  better internet (fewer "lag" failures).
- **Global upgrades:** *Overclock Everything*, which speeds up every mini game's
  production cycles.
- **Exports:** streams advertise the other mini games (more customers at the Otaku Shop
  and Casino, more visitors at the Gallery).

### 4.2 Iftach: Otaku Shop (anime store) · **Sakura** · pink

- **Generators:** shelves (manga, figures, posters, body pillows), then imports from
  Akihabara.
- **Active:** *Restock & Rush*. Customers queue up, and shelves empty and need
  restocking by tap. Seasonal *Hype Events* (a new season drops) briefly multiply
  demand for one category, so restock it fast.
- **Gacha:** spend Sakura on figure pulls. Rare figures are permanent multipliers.
  (This is a light, harmless gacha with no real money ever.)
- **Global upgrades:** *Waifu Motivation* (all currencies ×1.5) and *Isekai Luck*
  (better rare-drop odds everywhere).
- **Exports:** anime figures decorate the casino (more high rollers); fan art inspires
  the Gallery.

### 4.3 Skuchi: Smoke & Chips Casino · **Chips** · gold

- **Generators:** slot machines, blackjack tables, roulette, then a VIP high-roller
  room.
- **Active:** *Play the table*. Quick blackjack hands or roulette spins where you put
  part of your chips at risk. Decisions matter, and expected value goes up with
  upgrades. A *Hot Streak* builds as you play fast.
- **Smoke Lounge:** take a *smoke break*. A timed buff that lifts casino output. It must
  be re-lit by tapping when it runs out, so it rewards checking in often.
- **Global upgrades:** *House Edge* (a global multiplier) and *Double or Nothing*
  (a gamble with any currency, offered a limited number of times).
- **Exports:** high rollers spend their winnings in the other shops; the casino
  launders… er, *converts* other currencies into Villa Coins at a good rate.

### 4.4 Amit: The Gallery (art) · **Inspiration** · violet

- **Generators:** easels and art students, then studios and art residencies.
- **Active:** *Paint*. Hold, swipe or tap to finish canvases. Quality depends on how
  fast and accurately you play. Finished works can be **sold** for Inspiration or
  **hung** in the villa as permanent bonuses.
- **Exhibitions:** timed events where you choose which works to show. Visitors (some
  sent by other mini games) bring big payouts.
- **Global upgrades:** *Muse*, which makes active bonuses last longer in every mini game.
- **Exports:** paintings decorate the villa and the casino. Commissioned works
  multiply other mini games' prestige.

### 4.5 Future slots (12)

Reserved for the rest of the group. Each one must follow the template above, declare
its exports and imports, and fit the balance contract (§7).

## 5. "Always busy" mechanics

- **Momentum (the main concurrency mechanic):** every meaningful action in a mini game
  (buying, finishing an active challenge, collecting) adds to that game's *Momentum*,
  which then decays. Your **global multiplier = the number of mini games with active
  Momentum**, on a curve (for example 1 hot game ×1, 2 ×1.3, 3 ×1.7, 4 ×2.2…).
  Playing four mini games fast beats playing one for a long time.
- **Ready alerts:** the hub shows a badge on any mini game with something to collect,
  finish or restart.
- **Short timers:** most actions finish within seconds to a few minutes. Long timers
  appear only on big milestone purchases.
- **Offline progress is capped and slower:** for example, offline output runs at 25%
  of the rate for up to 4 hours (both numbers can be upgraded). It is enough that
  returning feels good, but active play stays clearly better.
- **Daily and short challenges:** "Win 3 ranked matches and restock 20 shelves in
  10 minutes" style quests that cross mini games.

## 6. Synergy matrix (exports and imports)

Every mini game must **export to at least 2** others and **import from at least 1**.
This is a data table, not hard-coded, so new mini games plug straight in.

| From \ To      | Battlestation | Otaku Shop    | Casino         | Gallery         | Villa   |
|----------------|---------------|---------------|----------------|-----------------|---------|
| Battlestation  | –             | + customers   | + customers    | + visitors      | Coins   |
| Otaku Shop     | + gacha luck  | –             | + high rollers | + inspiration   | Coins   |
| Casino         | + bits burst  | + spending    | –              | + collectors    | Coins+  |
| Gallery        | + rank bonus  | + hype length | + decor bonus  | –               | Decor   |

Synergy strength grows with the *source* mini game's progress, which gives players a
reason to push every game instead of one favourite.

## 7. Balance contract (designed for 16 mini games)

The game must stay balanced as mini games are added from 4 up to 16.

1. **The global multiplier budget is shared.** Global upgrades from all mini games
   together aim at a fixed total power curve. With N mini games, each one's global
   upgrades are worth about 1/N of that budget, so adding games doesn't stack into a
   runaway.
2. **Price scaling grows with N.** Cost of the k-th level of a global upgrade:
   `cost = base × (g₀ + γ·N)^k`. Adding a mini game makes every global upgrade
   ramp more steeply, as intended.
3. **The villa needs breadth.** Villa rooms need currencies from multiple mini games.
   Later rooms need *every* unlocked one, so all of them stay relevant.
4. **Unlock costs grow.** The n-th mini game you unlock costs `U₀ × u^n` Villa Coins.
5. **All tuning lives in config.** Every number is in data files. A **headless
   simulator** (a bot playing at different activity levels) checks that time to
   villa stays about the same at N = 4, 8 and 16.
6. **Target pacing (Act I):**
   - Casual (about 30 min a day, spread out): roughly 5 weeks.
   - Engaged (1–2 h a day, active): roughly 3 weeks.
   - No one should finish in under about 10 days.

Big numbers: use a big-number library (for example `break_infinity.js`) from day one.

## 8. The group layer

The game is single-player in its mechanics and social in its rewards.

- **Group feed:** "Skuchi just bought the VIP room 🎰", "Amit finished the Library".
- **Group milestones:** individual achievements (reaching a rank, unlocking all mini
  games, X hours played this week) add to **group goals**. When a group goal is
  reached, *everyone* gets a reward: a permanent multiplier, a currency gift, or a
  cosmetic.
- **Weekly group quest:** for example, "together, play 40 hours / win 500 ranked
  matches". Rewards for the whole group push people to log in.
- **Friend boost (high five):** when two friends are online at once, each can press
  *Boost* on the other. Both get a temporary multiplier (for example ×2 for 10 minutes)
  and the boost has a cooldown. Boosting the friend whose mini game you are playing
  gives a bonus ("you're playing Skuchi's casino *and* Skuchi is online").
- **Shared villa vs. personal villa (open question, §11):** each player builds their own
  villa, and a **group villa** advances as members finish rooms. Act I is won when the
  *group* villa is done.
- **Anti-grief:** no PvP and no stealing. Every interaction is positive-sum.

## 9. Acts

- **Act I: The Perfect Villa.** Build the villa with the 4 launch mini games, adding
  friends as they are designed.
- **Act II and beyond:** new goals (for example *the Yacht*, *the Island*), new mini
  games, maybe a prestige layer ("Renovation") that resets mini games for permanent
  bonuses. We design these once Act I is fun.

## 10. Technical direction (proposed)

- **Client:** TypeScript + Vite and a light UI framework (Preact or React), installable
  as a PWA, built mobile-first.
- **Game loop:** a deterministic tick-based simulation kept separate from rendering,
  so the headless balance simulator reuses the same code.
- **Content as data:** mini games, upgrades, synergies and villa rooms are defined in
  typed config files. Adding a friend means adding a config module plus that game's
  active-mechanic component.
- **Saves:** local (IndexedDB) with automatic cloud sync.
- **Backend (needed for the group layer):** a small hosted backend such as Supabase or
  Firebase for accounts, cloud saves, the group feed, group goals, presence (who's
  online) and friend boosts. Validate on the server where it's cheap. It's a friend
  group, so we keep the anti-cheat light.
- **Hosting:** a static host (for example GitHub Pages, Vercel or Netlify) plus that
  backend.

## 11. Open questions

- Per-player villas that feed a group villa, or one shared villa only?
- Do you start with your *own* friend's mini game, or does everyone start with the
  same one?
- How much offline progress is right for the group's real schedules?
- Which backend (Supabase or Firebase), and how do people sign in (magic link or
  Google)?
- Names, currencies and themes for the remaining 12 friends.

## 12. First milestones

1. Project scaffold, game loop, save system, a hub with 4 mini-game slots.
2. One complete mini game (Battlestation) to prove out the template.
3. The other three launch mini games plus the synergy matrix.
4. Villa Coins, global upgrades, villa rooms, and the Momentum mechanic.
5. The balance simulator and a first tuning pass.
6. Backend: accounts, cloud save, group feed, group goals, friend boost.
7. Playtest with the group.
