# Vision: The Perfect Villa

## 1. The pitch

A group of 16 friends each get their own small idle game inside one big idle game.
You run *Iftach's* anime shop, *Skuchi's* casino, *Benel's* gaming rig, *Irit's*
influencer hub, *Amit's* gallery, and eventually all 16. Every mini game makes its own
currency. Each one also
boosts the others and adds to a global currency used to build **your Perfect Villa**.
Finishing the villa completes Act I.

The feel we want is *The Perfect Tower II*: you always have something to click, buy,
start or collect. Progress in one place opens up progress somewhere else.

Every player has their **own, separate progression and their own villa**. Friends
can see each other's progress and send each other boosts, but they can't change
anything in each other's game.

## 2. Design pillars

| Pillar | What it means in practice |
|--------|---------------------------|
| **Always busy** | Short loops of 5 to 60 seconds. Something is always about to finish. Idle time is a fallback, not the plan. |
| **Everything feeds everything** | No mini game stands alone. Progress in one permanently boosts the others; a mini game on its own slows down, while progressing all of them keeps the pace up (§6). |
| **Depth that keeps unfolding** | Each mini game keeps opening new internal mechanics as it progresses (e.g. the casino's VIP floor). It should still surprise you weeks in. |
| **Personal** | Each mini game is an inside joke about a real friend. Its theme, names and flavour text come from that person. |
| **Finite and long** | There is a clear end (the villa), reached in about 3 to 5 weeks of regular play. No infinite treadmill in Act I. |
| **Together, lightly** | Single-player at its core. The social layer is view-only plus boosts. |
| **Mobile-first** | Built for a phone held in one hand. Big tap targets, nothing that needs hover, fast to load as a PWA. |

## 3. Structure

```
              ┌────────────── Your Perfect Villa (personal goal) ──────────────┐
              │ Stages = Hub Upgrades: Villa Coins + every mini game's currency│
              └───────────────────────────────▲────────────────────────────────┘
                                              │
                            Villa Coins (global currency, gold-white)
                                              │
      ┌──────────────┬────────────────────────┼──────────────────────┬──────────────┐
  Otaku Shop     Smoke & Chips      Battlestation    Influencer Hub     Gallery  … 11 more
   (Sakura)        (Chips)            (Bits)          (Followers)   (Inspiration)
      └──────── cross-boosts (synergy matrix, §6) ──────────────────────┘
```

- **Hub screen:** your villa and its next stage (Hub Upgrade, §8.1), the friends
  panel, and a list of your unlocked mini games. One tap takes you into any of them.
- **Mini games:** each is a full small idle game with its own screen.
- **Villa Coins:** the global currency. Every mini game converts part of its output
  into Villa Coins, and some actions pay them out directly.
- **The Villa = the Hub Upgrades.** The villa is built in stages (rooms and features),
  and each stage *is* a Hub Upgrade (§8.1). Each costs Villa Coins *plus* currencies
  from several mini games, so no single mini game can carry you. Each stage multiplies
  all income (×20 by default) and unlocks new gameplay. The last stage of Act I
  completes the Perfect Villa.

## 4. Onboarding and unlock order

Everyone gets the same experience, in the same order:

| Order | Mini game | When it unlocks |
|-------|-----------|-----------------|
| 1 | **Iftach: Otaku Shop** | At the start, with a guided tutorial |
| 2 | **Skuchi: Smoke & Chips Casino** | After a couple of minutes of progress, once the tutorial ends |
| 3 | **Benel: Battlestation** | After more progress |
| 4 | **Irit: Influencer Hub** | Villa stage 3 |
| 5 | **Amit: The Gallery** | Villa stage 4 |
| 6 | **Eli: Cabbage Farm** | Villa stage 5 |
| 7 | **Schneider: Shisha Bar** | Villa stage 6 |
| 8 | **Avramoon: Space Agency** | Villa stage 7 |
| 9 | **Ido: Party Empire** | Villa stage 8 |
| 10 | **Daniella: Law Firm** | Villa stage 9 |
| 11 | **Artyum & Nastia: Wild Israel Tours** | Villa stage 10 |
| 12 | **Roni: Grape Leaves** | Villa stage 11 |
| 13 | **Tal: Sticker Factory** | Villa stage 12 |
| 14 | **Yanna: Evil Eye Removal** | Villa stage 13 |
| 15 | **Idan: Chaos Factory** | Villa stage 14 |
| 6+ | Future friends | Later, at progress gates that keep getting further apart |

Unlocks come from Hub Upgrades (§8.1), not from time spent. Each new mini game gets a short in-context tutorial, and
its arrival should feel like an event.

## 5. Each mini game (template)

Every mini game follows the same contract so we can add new ones quickly:

1. **Own currency** with a unique colour.
2. **Generators:** buildings, tables, shelves and so on that produce passively.
   Prices rise geometrically.
3. **Active mechanics:** things you tap, time or decide on that beat idle output by a
   wide margin (target: active play gives 3 to 5 times idle output).
4. **Internal upgrades** paid in its own currency.
5. **Global upgrades** paid in its own currency (e.g. *all output ×1.5*,
   *offline efficiency +5%*). Their prices grow steeply and scale with how many mini
   games exist (§8).
6. **Exports:** what it gives other mini games (§6).
7. **Tiers:** stages *inside* each mini game. Each tier adds **new mechanics**, not just
   bigger numbers. Every mini game should have at least 4 tiers in Act I, spread out
   so each one keeps changing over the weeks.
8. **Achievements** that can trigger group buffs (§9).

**What makes a good mini game** (the pattern the newest ones follow):

- **Manual work first, automated later.** The core loop starts as a few satisfying taps:
  booking a hall, signing each page, serving a customer. Upgrades then take each step off
  your hands one at a time (a booking agent, a paralegal, a waiter). When the whole loop is
  automated, the game runs offline. Tapping should always beat the automation a little,
  so playing actively still pays.
- **Installing something new takes a little hands-on work.** A new upgrade shouldn't just
  appear: you plant the new seeds in Eli's field, paint the new design in Amit's gallery,
  seat the new celebrity in Irit's studio, slot the new part into Benel's rig. The purchase
  is the promise; the hands-on step is the payoff, and it's where the player sees what
  they bought.
- **A temporary boost that rewards coming back.** Something you trigger by hand that
  multiplies income for a short while, then needs a cooldown: Ido's DJ set, Daniella's
  "Objection!", Avramoon's satellites. It gives a reason to open the game again later,
  not just to leave it running. Keep it capped and visible (a timer, a big button).
- **Gentle internal upgrades.** The boosts from the other games already grow fast late in
  the villa, so a game's own upgrades should be steps (×1.25 to ×4), not leaps. Steep
  internal multipliers make a whole tier sell out in minutes.

### 5.1 Iftach: Otaku Shop (anime store) · **Sakura** · pink · *unlocks 1st*

- **Generators:** shelves (manga, figures, posters, body pillows).
- **Active:** *Restock & Rush*. Customers queue up, and shelves empty and need
  restocking by tap.
- **Tiers (new mechanics as you progress):**
  1. *Corner Shop:* shelves, restocking, the customer queue. This is the tutorial.
  2. *Hype Season:* seasonal anime drops multiply demand for one category for a
     short time, so you shift stock to match.
  3. *Gacha Counter:* spend Sakura on figure pulls. Rare figures are permanent
     multipliers, and you can collect sets. (A light, harmless gacha with no real
     money ever.)
  4. *Akihabara Imports:* manage an import pipeline (choose orders, wait for the ship,
     handle customs events).
  5. *Convention Booth:* timed convention events with special customers and
     cosplay contests.
- **Global upgrades:** *Waifu Motivation* (all currencies ×1.5, up to 21 levels: one more
  than the other "all income" globals, which sets the pace of the whole game) and *Isekai Luck*
  (better rare-drop odds everywhere).
- **Exports:** figures decorate the casino (more high rollers); fan art inspires the
  Gallery.

### 5.2 Skuchi: Smoke & Chips Casino · **Chips** · gold · *unlocks 2nd*

- **Generators:** slot machines, blackjack tables, roulette.
- **Active:** *Play the table*. Quick blackjack hands or roulette spins where you put
  part of your chips at risk. Decisions matter, and expected value goes up with
  upgrades.
- **Tiers:**
  1. *Back Room:* slots and the first blackjack table.
  2. *Smoke Lounge:* a *smoke break* gives a timed buff to casino output, and you
     re-light it by tapping, which rewards checking in often. Cigar types give
     different buffs.
  3. *Main Floor:* roulette, a pit boss, and table staffing (dealers have skills).
  4. *VIP Floor:* high rollers with their own personalities and tells; private
     poker games with bluff and fold decisions; a credit line you have to manage.
  5. *Tournament Night:* scheduled poker tournaments with knockout rounds.
- **Global upgrades:** *House Edge* (a global multiplier) and *Double or Nothing*
  (a gamble with any currency, offered a limited number of times).
- **Exports:** high rollers spend their winnings in the other shops; the casino
  launders… er, *converts* other currencies into Villa Coins at a good rate.

### 5.3 Benel: Battlestation (gaming) · **Bits** · cyan · *unlocks 3rd*

A PC-building puzzle instead of a generator list.

- **Workbench:** a grid that starts at 3×3 and is bought up to 16×16 with Bits (20×20 in
  tier 3, room for every slot around the Quantum Lattice).
- **Motherboard:** one per rig. Its edges carry coloured sockets: CPU, RAM, PCIe, IDE,
  M.2 and fan headers. Later boards have funky shapes, holes (a hole ringed by four CPU
  sockets fits the 3-plug *Tri-Core Trident*, then the 4-plug *Monolith*), corner tabs and
  CPU+fan pockets.
- **Parts:** polyomino shapes with plugs. A part fits only where *every* plug sits on a
  matching socket, so a 2×2 CPU with two plugs needs two CPU sockets side by side, which
  could instead hold two 1×1 CPUs. PCIe is shared by GPUs, FPGAs and network cards.
- **Output:** compute × (1 + memory) × (1 + graphics) × (1 + storage) × FPGAs × bus speed,
  so a balanced rig beats a lopsided one. Network cards amplify the Battlestation's
  exports to the other mini games.
- **Economy:** parts can't be sold. An unplugged part stays yours, and the Supplier
  offers *Use* instead of *Buy* until it's plugged back in, so every purchase is a real
  choice. New parts arrive as lifetime Bits grow.
  Prices are fixed (written in units of a typical player's opening income), so a player
  who arrives stronger blazes through the early catalogue: progress elsewhere is never
  punished by higher prices here.
- **Temporary boost:** **WiFi Surge**: Benel reboots the router and every Bit flows twice
  as fast for 30 seconds, then a 2½-minute cooldown.
- **Tiers:**
  1. *Garage Build:* 4 motherboards, CPUs, RAM, GPUs, drives, FPGA, LAN card.
  2. *Overclocking (villa stage 3):* fans and coolers on fan headers multiply the CPUs and
     GPUs they touch, so placement matters beyond the sockets. Server Blade and Mainframe
     Backplane.
  3. *Quantum Computing (villa stage 4, with Amit's Gallery):* the 14×14 **Quantum Lattice**
     (stocked once lifetime Bits reach the Qubit era, around villa stage 6), built so the best
     parts click into place: four bays, each exactly a Qubit Core between two LN2 Pots
     (every Qubit cooled twice), and an edge slot sized for each of the best parts (HBM,
     Crystal Storage, the Quad-SLI between two Tower Coolers, FPGA Clusters, Fiber NIC).
     A few plain CPU and fan sockets on the edge leave room for older parts. The bench grows
     to 20×20. A full Lattice is ~1000× the best Mainframe rig; the boost it sends every
     game through Benel's export is absorbed by villa stages 6 and 7 giving ×18 and ×15
     instead of ×20 (tuned in the simulator).
  4. Ideas for later: *Streaming* (viewers, sponsors), *LAN Tournaments*.
- **Upgrades:** BIOS Overclock (compute), RGB Lighting (bonus per distinct part model),
  Thermal Paste (cooler strength).
- **Global upgrades:** Mechanical Keyboard (all income), Crypto Miner (Villa Coins),
  Wake-on-LAN (offline efficiency), UPS Battery (offline time).
- **Exports:** Benel's rig runs everyone's spreadsheets: every other mini game.

### 5.4 Irit: Influencer Hub (social media) · **Followers** · coral · *unlocks 4th*

- **Celebs:** a talent agency of made-up people, from nobodies (*Your Cousin Avi*,
  212 followers) to megastars. Sign each one once; they keep their level forever.
  Every name is a much bigger deal than the last.
- **Seats:** only seated celebs post and earn. You start with 2 seats and buy more.
  Signing a better celeb means deciding who leaves a seat; benched celebs keep their
  levels and can come back.
- **Levels:** each celeb levels up separately (×2 at 25, 50, 100…).
- **Niches and the feed:** every celeb has a niche (fitness, food, gaming, fashion,
  music, pets). Seated celebs in the same niche collab for +25% each. One niche
  trends at a time (×3) and the feed moves on every 2½ minutes, so the best lineup
  keeps changing. A ✨ Best lineup button reseats it in one tap.
- **Active:** *Go live*: ×3 for 30 seconds, every 2 minutes.
- **Irit's upgrades:** Ring Light (all celebs), Hashtag Game (trend bonus), Collab
  Network (niche bonus), Stage Presence (live bonus).
- **Tiers:**
  1. *Micro-influencers:* 12 nobodies, up to 6 seats.
  2. *Blue Check (villa stage 4):* real-feeling celebrities (still made up), up to 10
     seats, Blue Check (×2 per level), and a Talent Manager who reseats the best lineup
     whenever the trend changes.
- **Global upgrades:** Sponsored Posts (all income, capped at 20 levels), Merch Drop
  (Villa Coins), Fan Club (offline efficiency), Scheduled Posts (offline time).
- **Exports:** a shoutout from Irit boosts every other mini game.

### 5.5 Amit: The Gallery (art) · **Inspiration** · violet · *unlocks 5th*

- **Core loop:** buy **frames**; each holds one painting. To fill a frame you *paint*:
  trace a kawaii line drawing stroke by stroke, starting from a green dot. Score =
  how much of each line you covered × how close you stayed. Staying inside the glow
  around the line is perfect (100%); a decent shaky attempt lands at 80%+. A painting
  earns its design's value × quality × the frame's gilding level.
- **Designs:** learned once in the Sketchbook, painted as often as you like. Each one
  is worth ×100 more, has more lines and less room for error (Mochi, Onigiri, Neko,
  Boba, Usagi, Rainbow; then Whale, Shiba, Sakura Branch, Ramen at tier 2).
- **Gilding:** a frame's level multiplies its painting. It is priced by the painting in
  the frame (finer art, dearer gold), so a new design is an instant jump that then
  needs new gilding, like Irit's celebs.
- **Amit:** Spotlights (×1.5 per level), Steady Hand (wider lines), Perfectionist
  (95%+ paintings earn more); tier 2 adds Famous Name (×2 per level) and an Apprentice
  who copies your best painting into weaker frames at 75% quality.
- **Temporary boost:** **Opening Night**: Amit throws an opening and the critics pay double:
  every painting earns ×2 for 30 seconds, then a 2½-minute cooldown.
- **Tiers:**
  1. *Studio* (villa stage 4): six designs, six frames.
  2. *Masterpieces* (villa stage 5): four harder designs, three more frames.
  3. Later ideas: *Exhibitions* (timed shows), *Styles & Movements*, *Auction House*,
     *Residencies*.
- **Global upgrades:** Villa Decor (Villa Coins), Night Painting (offline efficiency),
  Slow-Drying Paint (offline time). No "all income" global: with five games, one more
  tipped the cross-game loop into a runaway in the simulator.
- **Exports:** paintings decorate the villa and the casino. Commissioned works
  multiply other mini games' output.

### 5.6 Eli: Cabbage Farm (farming) · **Cabbages** · leaf green · *unlocks 6th*

- **Core loop:** a grid field. Tap (or swipe across) a tile to do the obvious thing:
  plant bare soil with the selected seed, water a thirsty seedling, harvest a ripe
  cabbage. A crop grows only while its soil is wet; hand-watering lasts 20 seconds.
  Harvests pop out a number, and one in twenty comes out giant (×5).
- **Automation, in steps:** sprinklers (bought, then placed on a tile) keep the 8 tiles
  around them wet forever; the Harvest Basket picks ripe cabbages by itself; the Seed
  Drill replants a harvested tile with the same seed. Once all three cover a tile, it
  runs offline too.
- **Varieties interact** with the 8 tiles around them: Red Cabbage boosts other kinds,
  Napa makes neighbours grow faster, Savoy loves other Savoys, Kohlrabi wants variety,
  Brussels Sprouts love Green Cabbage; at tier 2 Kale boosts other kinds, Cauliflower
  loves a crowd, Romanesco multiplies per kind around it, and the Golden Cabbage doubles
  its neighbours. Each variety is worth ×100 more, so cheap ones become support pieces.
  On bare soil the field shows how much planting the selected seed there would help.
- **Eli eats cabbage:** feeding him is the endless sink. Every helping makes every crop
  earn +10%, doubling at the shared milestones.
- **Temporary boost:** **Cabbage Rain**: Eli does his rain dance. For 30 seconds every tile
  is watered and crops grow twice as fast (harvest by hand to cash in early), then a
  2½-minute cooldown.
- **Tiers:**
  1. *Backyard Patch* (villa stage 5): six varieties, a field up to 6×6, 8 sprinklers,
     Basket, Seed Drill, Compost Heap (×1.5 per level).
  2. *Brassica Empire* (villa stage 6): four varieties, up to 8×8, 4 more sprinklers,
     Grow Lights (speed) and the Golden Hoe (×2 per level).
  3. Later ideas: seasons and weather, pests, a kimchi cellar, cabbage festivals.
- **Global upgrades:** Farmers Market (Villa Coins), Night Scarecrow (offline
  efficiency), Root Cellar (offline time). No "all income" global, like the Gallery.
- **Exports:** everyone in the villa eats better: the standard lifetime export.

### 5.7 Schneider: Shisha Bar (lounge rush) · **Puffs** · smoke grey · *unlocks 7th*

- **Core loop:** a lounge-rush game in the style of the old waitress games. Customers
  queue at the door, each wearing a colour. Tap one, then a couch: their own colour pays
  ×2. Seated, they ask for a flavour; pick it at the counter and tap them to serve.
  While they smoke they pay every second; when they leave they tip. Anyone left waiting
  too long walks out. Customers arrive a little faster than the couches free up, so the
  door is always busy.
- **Schneider's big couch:** every taste on the menu is worth the same (your best one),
  so it never matters which one a customer happened to order. Schneider (bald, dense
  black beard) smokes that best taste on a big couch at the head of the lounge: his own
  pipe always earns, even with the bar empty, and he keeps 80% of what each guest brings
  in. So new tastes mostly show up on his couch, and a busy bar still pays.
- **Upgrades:** Comfy Cushions (customers stay longer), Charm School (bigger tips),
  waiters (each seats or serves someone every 4 seconds, picking matching colours, also
  offline), more couches, Premium Coals (the endless sink: +10% per bag, doubling at
  milestones), shisha types (pipes: each new one multiplies everything) and tastes
  (flavours: each one pays ×100 more; customers order from your newest three or four).
- **Temporary boost:** **Puff Puff Pass**: Schneider passes the hookah round the room. For 30
  seconds puffs are ×2 and nobody waiting walks out, then a 2½-minute cooldown.
- **Tiers:**
  1. *Corner Lounge* (villa stage 6): six flavours, four pipes, 12 couches, 3 waiters.
  2. *VIP Nights* (villa stage 7): four flavours, two pipes, more couches and waiters,
     gold VIP couches (VIPs pay ×10 but are twice as impatient), Famous Lounge (×2 per
     level).
  3. Later ideas: live music nights, mixed-flavour orders, a rooftop.
- **Global upgrades:** Neon Sign (Villa Coins), Late Night License (offline efficiency),
  Coal Stockpile (offline time). No "all income" global.
- **Exports:** the standard lifetime export.

### 5.8 Avramoon: Space Agency (tap-to-fly) · **Moon Miles** · teal · *unlocks 8th*

- **Core loop:** Avramoon is building the next great space agency. Tap the rocket to
  launch; after a 3-2-1 countdown it burns for 8 seconds. Every tap opens the throttle,
  and it slides back on its own, so tapping fast keeps it at full thrust (about 6 taps a
  second). An untouched rocket idles at 15%. Then the engine cuts out, the rocket coasts,
  and a parachute brings it home. Every km flown pays Moon Miles, as you fly. The sky
  darkens into space as you climb, and banners mark what you pass: the planes, the edge
  of space, the Moon, Mars, the nearest star, the edge of the universe, and beyond.
- **Rocket parts (the Hangar):** engines (each ×100 speed, unlocked by lifetime Moon
  Miles), fins (each set ×4), strap-on boosters (each adds the engine's speed again),
  Bigger Tanks (longer burn), Pointy Nose Cone (+20% speed per level), and Rocket Fuel
  (the endless sink: +10% per barrel, doubling at milestones). Every part shows on the
  rocket.
- **Satellites:** a payload bay lets each flight carry one satellite. Tap Deploy in the
  air: each one in orbit adds +50% Moon Miles for 3 minutes (Higher Orbits makes it
  longer). One per slot, so the boost is capped (up to ×3.5 with five slots).
- **Automation (Mission Control):** the launch crew relaunches whenever the pad is free,
  even offline; the autopilot holds the throttle at 30% → 90% in the air and deploys
  satellites by itself. Tapping always beats it.
- **Tiers:**
  1. *Garage Rocketry* (villa stage 7): six engines, four fin sets, ten boosters, three
     satellite slots, two autopilot levels.
  2. *Deep Space* (villa stage 8): four engines, two fin sets, heavy boosters, more
     slots, smarter autopilots, Billionaire Sponsors (×2 Moon Miles per level).
  3. Later ideas: crewed missions, a Moon base, racing other agencies.
- **Global upgrades:** Live Broadcast (Villa Coins), Night Shift (offline efficiency),
  Spare Fuel Tanks (offline time). No "all income" global.
- **Exports:** the standard lifetime export.

### 5.9 Ido: Party Empire (party pipeline) · **Vibes** · magenta · *unlocks 9th*

- **Core loop:** Ido is the group's organizer and an ex-DJ. Each hall runs a party
  pipeline: **book** it, then **sell the tickets**, **stock the bar** and **set it up**
  (in any order). The party starts by itself, pays Vibes for 15 seconds while the crowd
  dances, then the hall needs a 4-second clean-up. By hand: one tap books, four sell a
  full house, one stocks the bar, three set up.
- **Halls:** the living room, a rooftop, a basement club, a beach bar and a warehouse
  rave, then (tier 2) a yacht, a castle, the villa pool, a stadium festival and
  Avramoon's Moon Base. Each holds twice the guests at twice the ticket price (×4 a
  party). **Expand** a hall for more guests (the main lever and the endless sink:
  guests × level, doubling at milestones).
- **Upgrades (Ido):** the bar menu (beer → wine → cocktails → champagne → signature
  shots → liquid gold, each ×1.5), Better Lighting and Sound System (+25% per level),
  Elite Society (tier 2, ticket prices ×1.5 per level). Kept deliberately gentle: the
  boosts from the other games already grow fast at this point, so each buy is a step,
  not a leap.
- **Temporary boost:** Ido drops a DJ set: every party ×2 for 30 seconds, then he needs
  a 2.5-minute break. Pro Turntables make sets longer, Hit Playlist (tier 2) stronger.
- **Automation (the Crew):** a Booking Agent, a Bar Supplier, a Promoter (sells a full
  house in 12s) and a Setup Crew (10s). Each takes one step off your hands in every
  hall; with all four, parties run while you're away. Social Media Blast and Decor Kits
  speed the promoter and setup crew up. Tapping always beats them.
- **Tiers:**
  1. *House Parties* (villa stage 8): five halls, four bar menus, the crew.
  2. *Nightlife Mogul* (villa stage 9): five more halls, two more bar menus, Elite
     Society, Hit Playlist.
  3. Later ideas: themed nights, a guest list of the group's friends, festival tours.
- **Global upgrades:** Afterparty (Villa Coins), All-Nighter (offline efficiency),
  Coat Check (offline time). No "all income" global.
- **Exports:** the standard lifetime export.

### 5.10 Daniella: Law Firm (case pipeline) · **Fees** · sky blue · *unlocks 10th*

- **Core loop:** every lawyer has a desk. A client knocks: **meet** them to open the case
  (a parking ticket, the neighbour's cat, a contract dispute, an influencer divorce, a
  patent war: each pays differently), **sign** all five pages (each tap scribbles a
  signature), then **file** it at court. The hearing runs by itself: win (60% at first)
  for the full fee, or settle for 30%. Then the next client walks in.
- **Lawyers:** the intern, junior and senior associates and a name partner, then (tier 2)
  a star litigator, the shark, a retired judge, a TV lawyer and Avramoon's space lawyer.
  Each earns ×4 Daniella's fee. **Train** a lawyer for bigger fees (the endless sink).
- **Firm upgrades:** offices (kitchen table → shared office → downtown → glass tower →
  penthouse → supreme HQ, each ×1.5), Espresso Machine and Tailored Suits (+25% per
  level), Expert Witnesses (+5% win chance), Corner Offices (tier 2, ×1.5 per level).
- **Temporary boost:** Daniella shouts **"Objection!"** (a comic slam across the
  courtroom): for 20 seconds every hearing is won and pays double, then a 2-minute break.
  Dramatic Pointing makes it last longer, Surprise Evidence (tier 2) pay more.
- **Automation (Staff):** a Receptionist meets clients, a Court Runner files, a Paralegal
  signs (10s a case). With all three the firm runs offline. Law Library speeds up the
  paralegal.
- **Tiers:** 1. *Small Practice* (villa stage 9). 2. *Big Law* (villa stage 10).
- **Global upgrades:** Billable Hours (Villa Coins), Night Court (offline efficiency),
  Retainer Clients (offline time).
- **Exports:** the standard lifetime export. From the tenth game on, each game takes outside
  boosts from its 8 strongest sources only (§8), so adding games never runs away.

### 5.11 Artyum & Nastia: Wild Israel Tours (nature trips) · **Trail Marks** · sand · *unlocks 11th*

- **Core loop:** the married couple run nature trips around Israel. Every destination has a
  jeep: tap tourists aboard (six seats), send it off, and the 20-second trip pays a fare when
  it gets back. Artyum and Nastia ride along in one jeep (tap a pin on the map, or *Ride
  along*), and its trip shows in the **viewfinder**: animals peek out from behind rocks, waves
  and bushes for about a second. Tap one to photograph it: every photo adds +20% to that trip's
  tips (about ×3.5 for a trip where you catch everything).
- **Rare sightings:** the hoopoe (Israel's national bird) can turn up anywhere and counts as
  three photos; the Arabian leopard, at Ein Gedi only, counts as ten.
- **Field Guide:** the first photo of each species (31 of them) adds +5% to every fare.
- **Installing a destination:** buying one doesn't open it. The couple scout it first: in the
  viewfinder, photograph its signature animal three times in 25 seconds (the first crane at the
  Hula, the first ibex at Ein Gedi).
- **Destinations:** Mikhmoret Turtle Beach, Hula Valley, Mount Carmel, Ein Gedi, Ramon Crater;
  then (tier 2) Gamla, Mount Hermon, Hai-Bar Yotvata, Eilat Coral Reef and the Arava Night
  Safari, where you look for glowing eyes in the dark. Each pays ×4 the last. **Bigger Bus** per
  destination is the endless sink (milestone doublings).
- **Upgrades (gentle):** vehicles (minivan → 4×4 → safari truck → desert rover → hot-air balloon
  → helicopter, ×1.5 each), Hummus Stop and Artyum's Stories (+25% per level), Nastia's
  Telephoto Lens (animals stay longer), Hiking Boots (shorter trips), Sunset Spots (longer
  Golden Hour); tier 2 adds Desert Lodges (×1.5 per level) and the Pro Camera (stronger
  Golden Hour).
- **Automation (Staff):** a Booking Desk fills the jeeps, Local Guides send them off, Trail
  Cameras photograph 35% of the animals (Night-Vision Cameras raise it to 75%), including the
  ones you miss on the couple's trip. With all three the agency runs offline; your own photos
  still beat the cameras.
- **Temporary boost:** **Golden Hour**: the light turns perfect, trips pay ×2 and animals come
  out more often for 30 seconds, then a 2½-minute cooldown.
- **Tiers:** 1. *Day Trips* (villa stage 10). 2. *Desert Expeditions* (villa stage 11, Dig the
  Nature Pond).
- **Global upgrades:** Souvenir Shop (Villa Coins), Night Safari Permit (offline efficiency),
  Camping Gear (offline time).
- **Exports:** the standard lifetime export.

### 5.12 Roni: Grape Leaves (rolling dolma) · **Rolls** · vine-leaf olive · *unlocks 12th*

- **Core loop:** Roni rolls the best stuffed grape leaves, by hand, on a board. Each roll is
  four quick steps: **lay a leaf** (tap; about 1 in 8 is torn: bin it, or risk it and it bursts
  half the time), **spoon the filling** (hold, and let go in the green band: too little makes a
  loose roll, too much an overstuffed one, past the top it bursts), **fold both sides** (two
  taps), and **roll it tight**: tap three times as a closing ring meets the target circle.
  Three on the beat make a **Perfect** roll (worth 2), two a Good one (1.4), fewer a Loose one
  (1). About 3 seconds a roll.
- **The pot:** rolls go into the pot of the recipe on the board (12 to a pot). A full pot
  cooks for 20 seconds while you keep rolling onto a tray for the next one. Then you **flip**
  it onto the platter: tap when the swinging plate is level for a clean flip (+25%).
- **Streaks:** every 5 Perfects in a row by hand, a grandma shouts "Kapara!" and that pot gets
  +10%.
- **Savta's Recipe Book:** a full pot's worth (12) of Perfects in a row by hand writes the
  recipe's page; every page and every grandma's secret adds +5% to every pot.
- **Installing a recipe:** buying one doesn't open it. A grandma tastes it first: roll three
  Perfect ones of it in 30 seconds.
- **Recipes:** Classic Rice & Herbs, Tomato & Rice, Lamb & Allspice, Iraqi Sweet & Sour, Pine
  Nuts & Raisins; then (tier 2) Cabbage Rolls, Stuffed Onions, Stuffed Peppers, Kousa and
  Savta's Mixed Mahshi Pot. Peppers, kousa and the mahshi pot are hollowed out instead of
  folded (hold to core; too deep tears them). Each pays ×4 the last. **Bigger Pot** per recipe
  is the endless sink (milestone doublings).
- **Upgrades (gentle):** cookware (camping burner → enamel pot → copper pot → Savta's ancient
  pot → clay taboon → restaurant range, ×1.5 each), Fresh Mint and Lemon Squeeze (+25% per
  level), Brined Leaves (wider beat window), Wooden Spoon (slower filling), Pressure Lid
  (shorter cooking), Tea & Gossip (faster grandmas); tier 2 adds the Family Vineyard (×1.5 per
  level) and the Silver Platter (clean flips pay more).
- **Automation (the table):** grandmas roll into every pot on the stove at their own pace and
  grade: Savta Mazal (Moroccan, Good every 12s), Nona Rivka (Turkish, Perfect every 20s),
  Savta Naima (Iraqi, Good every 15s, double in the Sweet & Sour), Babushka Raya (Romanian,
  Loose every 6s) and, in tier 2, Savta Shoshana (Kurdish, Good every 10s, and every grandma
  rolls a grade better). The Stove Timer cooks full pots and the Grandkids flip them (clean
  half the time). With a grandma and both helpers the kitchen runs offline; your own Perfect
  rolls still beat theirs. The grandmas gossip about the other friends.
- **Temporary boost:** **Friday Rush**: the whole family is coming for Shabbat lunch, so for
  30 seconds every pot pays ×2 and the grandmas roll twice as fast, then a 2½-minute cooldown.
- **Tiers:** 1. *Savta's Kitchen* (villa stage 11, Dig the Nature Pond). 2. *The Mahshi
  Table* (villa stage 12, Build the Vine Pergola).
- **Global upgrades:** Catering for the Villa (Villa Coins), Freezer Full of Rolls (offline
  efficiency), Savta's Tupperware (offline time).
- **Exports:** the standard lifetime export.

### 5.13 Tal: Sticker Factory (group-chat clicker) · **Stickers Sent** · chat green · *unlocks 13th*

- **Core loop:** Tal won't stop sending stickers to the group chat. The screen is the lower
  half of his phone: the chat, a message box, and a tray with two squares. **＋ New sticker**
  makes the next one; the square beside it **sends** a sticker on every tap (a different one
  each time). Every send pays your **Sticker Power**: the worth of every sticker in the pack,
  added up. Sent stickers land in the chat two to a row, loading the way a real one does.
- **The studio:** a new sticker arrives ruined four ways. One button lights up at a time
  (Warp it, Make it AI, More offensive, Shittier): smash it a few times, then the next, before
  the time runs out. Then the same four become sliders, to ruin it again your own way, and
  Save puts it in the pack. The sliders are a toy: they never change earnings. Once every
  sticker is made, the New sticker key becomes **Edit**: all of Tal's stickers, pack by pack,
  in place of the chat, and a tap on one brings its sliders back.
- **Packs:** 20 cartoon stickers of the other friends in four packs (Good Morning, Spicy;
  tier 2: Roast Night, Daniella Said No), each sticker worth ×3 the last. A pack opens once
  enough stickers were sent.
- **The Leak:** late in tier 1 Tal's real sticker packs leak (a news flash, Tal's line,
  Daniella's panic) and the Leaked pack opens: the group's real stickers, each worth 1.5× a
  cartoon of the same price. Their sliders bend the photo itself: Fisheye, Skew, Blender and
  Shittier.
- **Temporary boost (the spam meter):** tapping fills it, and it drains when you stop
  (Determination raises its floor). Full, the phone's send button turns green: **SPAM!**
  floods the screen for 30 seconds at ×2, then a 20-second break. It stands in for the shared
  boost button: a session is earned by tapping, not by waiting out a cooldown.
- **Upgrades (gentle):** Iron Dome Food (+25% per tap per level), Overflexibility (two-handed
  sending: one more sticker per tap), Bolder Fashion Choices (six suits, about ×1.5 each, every
  one with its own backdrop behind Tal, and the phone's wallpaper in the same colours; with all
  six bought, a tap on the backdrop puts him back in any of them, for the look only), Group
  Admin (longer sessions, and messages worth more); tier 2 adds the Sticker Antenna (×1.5 per
  level) and Broadcast Lists (stronger sessions).
- **Automation:** the **WhatsApp API** Sticker Bot (Starter → Enterprise) sends by itself,
  offline too; Faster Internet speeds it up (and stickers stop having to load). **AI
  (Artificial Indian)** taps for you, slowly at first: his taps count like yours and fill the
  spam meter, and from level 3 he sends Tal's messages too. Your own thumbs always beat the bot.
- **The deal with Daniella:** Office Supplies for Daniella Corp (stapler → shredder → corner
  office) are legal cover: ×1.5 to every send per level, and the same ×1.5 to Daniella's Law
  Firm (§6).
- **Tal's message:** a thin line runs round the message box as it fills up, always in half
  a minute (no upgrade hurries it). Full, the box glows: one press and
  Tal types one of his four catchphrases to the group, worth 15 taps at once (+4 per Group
  Admin level), and a friend answers. The stickers wait while it can be read, then pour out
  together. He also sends a line after every Spam Session.
- **How to play:** the **?** beside the title walks through the screen again, one card at a
  time (six cards, the ringer included). In it and in the first-time tutorial, a small arrow
  hovers over whatever the card is talking about.
- **Tiers:** 1. *Group Chat Menace* (villa stage 12, Build the Vine Pergola). 2. *Seven Life
  Sentences* (villa stage 13, Install the Iron Dome).
- **Global upgrades:** Viral Status (Villa Coins), Scheduled Messages (offline efficiency),
  Chat Backup (offline time).
- **Exports:** the standard lifetime export, plus the deal above.

### 5.14 Yanna: Evil Eye Removal (salt on the stove) · **Blessings** · nazar cobalt · *unlocks 14th*

- **Core loop:** Yanna removes the evil eye the old way: salt straight on a hot burner, and the shapes it
  burns into. A client sits down with a complaint (Benel's computer crashed, Skuchi lost at his
  own casino…). **Pinch the salt** onto the burner cap (three taps), then **catch the pops**: as the burner heats,
  grains jump out one by one and each has to be tapped before it lands (a miss leaves a black
  spot). Then **read the shape** the burnt salt made (an eye, a fish, a snake, a hamsa, a broken
  heart, a ring, a car, an old woman): pick the right reading from three cards. **Sweep it away**
  (down the toilet, three flushes) and the client pays. Every pop caught and the right card make
  a **Clear** reading (worth 2), one slip a **Cloudy** one (1.4), more a **Burnt** one (1).
  About 4 seconds a reading.
- **Heavy Eye:** about 1 client in 6 is really cursed: 5 pops instead of 3, and triple the pay.
- **Streaks:** every 5 Clear readings in a row by hand: "Tfu tfu tfu!", and that one pays ×1.5.
- **Yanna's Notebook:** a page for every shape read Clear 10 times by hand; every page and every
  reader's tricks add +5% to every reading.
- **Installing a service:** buying one doesn't open it. Yanna's teacher watches her first:
  three Clear readings of it in 30 seconds.
- **Services:** Evil Eye, Newborn Blessing, Bride Before the Wedding, Shop Cleansing, New Car
  Protection; then (tier 2) Breaking a Curse, House Cleansing, **Banishing Spirits**, **Dybbuk
  Removal** and The Great Exorcism. Each pays ×4 the last; **Word of Mouth** per service is the
  endless sink (milestone doublings). From House Cleansing on, Yanna pours a **salt circle**
  around the burner before lighting it (hold, and let go just before it closes; a gap makes the reading
  Cloudy at best). Dybbuks fight back: they throw **fake red grains**, and tapping one counts as
  a miss.
- **Upgrades (gentle):** the salt (table salt → coarse sea salt → Dead Sea → Himalayan
  pink → Atlantic grey → Savta's blessed salt, ×1.5 each), Nazar Beads and Hamsa on the Door
  (+25% per level), Sprig of Rue (pops hang longer), Red String (forgives a missed pop), Hotter
  Burner (faster heating), Turkish Coffee (faster readers); tier 2 adds Savta's Old Stove (×1.5
  per level) and Seven Candles (Clear readings pay more).
- **Automation (the kitchen table):** readers read every service on their own at their own pace
  and grade: Doda Ruti (the neighbour, Cloudy every 12s), Savta Simcha (Clear every 20s),
  Rebbetzin Malka (Cloudy every 15s, double for brides), Cousin Lior (Burnt every 6s, learned it
  on TikTok) and, in tier 2, the Kabbalist from Tzfat (Cloudy every 10s, and every reader reads a
  grade better). Their salt goes into a bucket that someone has to pour away: **the Neighbour's
  Kid** does that, and only that. Yanna's own burner is never automated: every pinch, pop, card and
  sweep there is the player's. With a reader and the kid, the table runs offline; Yanna's own Clear
  readings still beat theirs. (A Salt Jar that pinched for her was taken out; old saves got its price back.)
- **Temporary boost:** **Wedding Season**: the bride got the eye and the whole wedding hall lines
  up outside, so for 30 seconds every reading pays ×2 and the table reads twice as fast, then a
  2½-minute cooldown.
- **Tiers:** 1. *Salt on the Stove* (villa stage 13, Install the Iron Dome). 2. *Spirits &
  Dybbuks* (villa stage 14, Hang the Hamsa Gate).
- **Global upgrades:** Hamsa Over the Villa Door (Villa Coins), Red String on Every Wrist
  (offline efficiency), Salt Stockpile (offline time).
- **Exports:** the standard lifetime export.

### 5.15 Idan: Chaos Factory (eat, argue, repeat) · **Chaos** · blood-pressure red · *unlocks 15th*

- **Core loop:** Idan eats protein all day and turns it into Chaos by driving up everyone's
  blood pressure. The screen is his kitchen: a tall **fridge, standing open**, and he eats
  everything in it by himself: every item at its own pace, with its own bar, and it pays Chaos
  for as long as there is some of it left. When an item **runs out, tap it to reorder**: it's
  back at once. With a full fridge that is a lot of tapping.
- **The fridge:** nine items, the drinks in the door and the rest on three shelves, nothing
  quite lined up. Bought in order, each worth ×4 the last: Hummus Achla (free), Pro Drink 25g
  Protein, Challah with Mayo and Egg, Pro Drink 40g Protein, White Monster, Box of Halva; then
  (tier 2) Supplements, a Cheesecake Factory Slice and the golden Hummus Pro 100g Protein,
  which burns with a golden fire. A place that's still empty shows the item's shape, and the
  next one's shape carries its price; the golden one is only a question mark until it is his.
  Bites show on an item as it goes.
- **Focus:** the fridge and the phone share the screen, and the eye is on one of them at a
  time, as through a camera: touch the phone and the fridge and the room go soft behind it;
  touch the fridge and the phone does. A touch on the blurred one still does what it touched.
- **Finding an item:** buying one doesn't stock it: nobody knows where anything is. It's a
  **hunt through drawn places**, one screen each, each drawn like the kind of shop it is: an
  AM:PM wall of fridges, a Tiv Taam shelf and deli counter, a kiosk crammed to the ceiling, a
  health shop, the iHerb website, the Wolt app. In each, spot the item among lookalikes (the
  wrong colour, the wrong label) and tap it. He takes all of it (a big "+42" bursts out and
  flies into the basket), so on to the next place, and the camera whips over to it in a blur:
  two places for the first item, up to five for the last. A wrong pick costs nothing, and
  there is no clock. The golden hummus is on no shelf until it is the one being hunted.
- **The phone:** pulled over at an angle, with Idan's thumb on Send. The whole phone is the
  button. Every press types a message in a blink, sends it, and pours red juice into the Send
  button (it drains when you stop). **Full, it catches fire: every bite pays ×2 for as long as
  you keep pressing.** The fire has under a second in it, and a press tops it up, so about two
  presses a second keep it going; stop and it's out, with half the juice left. While it burns
  the chat fills with how the fight goes (a 9-minute voice note, somebody muting the group),
  never with what anyone thinks. What he types is a fixed list: how a fight sounds, plus his
  own lines for each arena, word for word, and he will send the same one two or three times.
  At World Level he uses the lines from every arena.
- **Arenas:** Geography Class (Rinat, the geography teacher; the group chat is Amal), Cyber Defender
  Course (the officer), South America (the Lahatz Dam group); then (tier 2) Hightech (Ido) and
  World Level (the whole world). Each is about ×1.5, with its own backdrop (an army classroom
  with a network on the whiteboard, a turquoise mountain lake under a glacier, a warm oak and
  terracotta open space, a wood-panelled office with two flags) and its own look: an army
  shirt and a strong moustache, a poncho, a company hoodie and a beard, a suit and a bigger
  beard. With all five bought, a tap on the backdrop shows any of them again (backdrop, look,
  target, group chat and its lines); the pay stays at World Level.
- **The top bar** says whose blood pressure it is, on a gauge that is a glass tube filling
  with blood exactly as the Send button does (with the reading beside it: 120/80 and up), then
  what the fridge makes a second, and right after it what that is multiplied by: a red ×1, or
  the fire's ×2 and up. Chaos itself is a small purple monster (👾); its numbers stay red.
- **Idan himself** is the blue-pen doodle a friend once drew of him: only the pen lines of his
  head, chest and arms, cut out of the page and come to life. Three frames of the same lines,
  each bent a little differently, so he never holds still. The clothes are coloured in on top,
  as with a marker. His mouth works while he eats, his
  jaw drops and his brows come down while the button burns. About every 40 presses he starts a
  sentence ("Yoamashit...") and never finishes it.
- **Upgrades (gentle):** Bigger Bites (+25% a bite), Bigger Fridge (every shelf holds 30% more,
  so it lasts longer), Voice Notes (the button fills in fewer presses); tier 2 adds Forward to
  All Groups (the fire pays more) and **More Protein in the Name**: three levels of ×1.5 that
  put Creatine, then Protein, then Very in front of everything in the fridge.
- **Speed and automation:** **Bulking Season** (Snacking → Bulking → Dirty Bulk → Competitive
  Eater) makes him eat faster: everything pays faster and runs out sooner. The **Tiv Taam
  Weekly Order** reorders an empty shelf by itself after a wait (10 s, then 6, then 3), offline
  too; without it an empty shelf stays empty. A tap is always at once, so being there beats
  Tiv Taam, and the fire is only ever by hand.
- **Endless sink:** **Protein per Serving** opens once the fridge, every Upgrade and the
  factory's Globals are bought, as an upgrade card right under the kitchen: +10% a level with
  milestone doublings, shown as a percentage that starts at 25% and passes 100%.
- **Tiers:** 1. *Local Chaos* (villa stage 14, Hang the Hamsa Gate). 2. *World-Level Chaos*
  (villa stage 15, Install the Protein Fridge).
- **Global upgrades:** Employee of the Month (Villa Coins), Chevrolet Camaro (offline
  efficiency), PassportCard Insurance (offline time).
- **Exports:** the standard lifetime export, and one deal: the **Channel 14 Subscription**
  (×1.5 per level here, and ×1.5 to Eli's Cabbage Farm).

### 5.16 Future slots (1)

Reserved for the rest of the group. Each one must follow the template above (including
at least 4 tiers with new mechanics), declare its exports and imports, and fit the
balance contract (§8).

## 6. Synergies: why juggling pays

There is no separate "play many games" multiplier, and boosts don't expire. The reward
for juggling comes from the shape of the economy:

- **One mini game alone slows down.** Inside a mini game, prices grow faster than the
  income they buy. For example, each ×2 of income might make prices ×4. Push one game
  on its own and it naturally grinds down.
- **The other mini games make up the gap.** Progress in the other mini games grants
  **permanent** boosts to this one's income (exports, plus their global upgrades).
  Progressing them together supplies most of the missing factor. In the example, the
  other games add about ×1.97, so income grows ×3.95 against prices ×4 and the pace
  barely drops. The numbers are only illustrative. Upgrades come in many sizes, so
  real play will vary a lot.
- **The rule that matters:** the boosts from other mini games are big enough that it's
  worth switching to another mini game *before* the current one starts to feel slow.
  That's the whole "stay busy" reward.
- **Exports scale with the source's progress.** Each export is a permanent multiplier
  that grows with the source mini game's progress (generators, tiers, upgrades). It is
  never a timed buff.
- **No "game that's behind".** The game never tells you which mini game to play next.
  How you rotate between them is up to you.
- **Every mini game must export to at least 2** others and **import from at least 1**.
  The matrix is a data table, so new mini games plug straight in.
- **Deals.** A mini game can also sell a boost to one particular game: Tal's Office Supplies
  for Daniella Corp multiply Daniella's Law Firm ×1.5 per level, and Idan's Channel 14
  Subscription does the same for Eli's Cabbage Farm. A deal sits on top of the
  other game's strongest-8 imports (§8), so it stays as gentle as an internal upgrade.

| From \ To      | Otaku Shop       | Casino           | Battlestation     | Influencer Hub   | Gallery          | Villa   |
|----------------|------------------|------------------|-------------------|------------------|------------------|---------|
| Otaku Shop     | –                | + high rollers   | + gacha luck      | + cosplay posts  | + inspiration    | Coins   |
| Casino         | + spending spree | –                | + bits burst      | + VIP guests     | + collectors     | Coins+  |
| Battlestation  | + customers      | + customers      | –                 | + stream setup   | + visitors       | Coins   |
| Influencer Hub | + shoutouts      | + shoutouts      | + shoutouts       | –                | + shoutouts      | Coins   |
| Gallery        | + hype length    | + decor bonus    | + rank bonus      | + photo ops      | –                | Decor   |

### "Always busy" in general

- **Short timers:** most actions finish within seconds to a few minutes. Long timers
  appear only on big milestone purchases.
- **Short challenges:** "Win 3 ranked matches and restock 20 shelves in 10 minutes"
  style quests that cross mini games.

## 7. Offline progress

Offline progress starts out stingy and is upgraded over the course of the game:

| Stage | Offline efficiency | Max offline time |
|-------|--------------------|------------------|
| Start | **1%** | **10 minutes** |
| Mid-game (upgrades in several mini games and villa stages) | grows step by step | grows step by step |
| Late Act I (fully upgraded) | **100%** | **72 hours** |

- Offline upgrades are spread across mini games' global upgrades and villa stages, so
  getting a better offline cap means progressing everywhere.
- Offline time covers passive generators only; active mechanics and incoming boosts
  don't run offline.
- When you come back you see a "while you were away" summary.

## 8. Balance contract (designed for 16 mini games)

The game must stay balanced as mini games are added from 4 up to 16.

1. **The global multiplier budget is shared.** Global upgrades from all mini games
   together aim at a fixed total power curve. With N mini games, each one's global
   upgrades are worth about 1/N of that budget, so adding games doesn't stack into a
   runaway.
2. **Global prices never jump.** Cost of the k-th level: `base × 10^k` (power) or
   `base × 5^k` (utility), fixed numbers, so neither opening nor adding a mini game ever
   re-prices upgrades a player is already climbing, and deep progress in one game keeps
   buying globals. (A steep `1.5^(2N)` rule was tried and walled off players who had gone
   far in the first games.) Power globals and exports both feed income back into itself.
   Every "all income ×1.5" global has a flat cap of 20 levels (Waifu Motivation alone has
   21: that one extra ×1.5, fed through the exports, makes every villa stage after the third
   come about 1.5× sooner; saves that had already maxed it at 20 got the 21st level free on
   load), so the loop is always finite and an old game's tab never turns into "check back for one more ×1.5". Once
   a game's globals are maxed, growth has to come from the newer games' own content
   (celeb ladder, Battlestation tiers), which is priced for that. A cap that rose with
   each villa stage was tried and dropped for exactly that reason. The simulator must
   show the loop staying below break-even whenever a game is added.
3. **Exports have a fixed strength per source.** Each export grows as lifetime^(1/12).
   It never weakens when a new mini game arrives (that would undo progress), so each
   new game adds one more source. Keeping the total in check is the job of the capped
   globals in rule 2, and of re-pricing villa stages with the simulator.
4. **The villa needs breadth.** Villa stages (Hub Upgrades) need currencies from
   multiple mini games. Later stages need *every* unlocked one, so all of them stay
   relevant.
5. **All tuning lives in config.** Every number is in data files. A **headless
   simulator** (a bot playing at different activity levels) checks that time to
   villa stays about the same at N = 4, 8 and 16. **The standard pace is a player in an
   active group:** signed in (every game's income ×3, §9), and the bots also play with
   friend boosts at their cap (Villa Coins ×2, §9) the whole time. The
   stage targets are set at that pace.
6. **Target pacing (Act I):**
   - Casual (about 30 min a day, spread out): roughly 5 weeks.
   - Engaged (1–2 h a day, active): roughly 3 weeks.
   - No one should finish in under about 10 days.

Big numbers: use a big-number library (for example `break_infinity.js`) from day one.

### 8.1 Hub Upgrades: the balance checkpoints

Hub Upgrades are big, rare purchases made on the hub. They are the fixed points the
rest of the balance is built around.

- **Each Hub Upgrade multiplies all income by ×20.** This is the default and the main
  balancing knob, and it can differ per Hub Upgrade. (Stages 6 and 7 give ×18 and ×15 to absorb the Quantum
  Lattice.)
- **Each one unlocks new gameplay:** new tiers inside mini games, the next mini game,
  and so on.
- **Hub Upgrades are the villa's construction stages** (rooms and features). Buying
  one builds that part of the villa, and the last one of Act I completes the Perfect
  Villa.

**The "era" model.** Era *n* is the stretch between buying Hub Upgrade *n* and Hub
Upgrade *n+1*.

1. **Assumption:** when a player buys Hub Upgrade *n*, they also own (or quickly buy)
   everything priced below it. After a ×20 jump in income, the older and cheaper
   upgrades are easy to clean up.
2. **Baseline:** that gives a known income at the start of each era:
   `B(n) = B(n−1) × H(n) × E(n−1)`, where `H(n)` is the Hub Upgrade's multiplier
   (×20) and `E(n−1)` is the product of every permanent multiplier available in the
   previous era, from all mini games.
3. **Pricing rule:** prices in era *n* are set relative to `B(n)`. Roughly, each era's
   price curve is the previous era's curve scaled by the same jump
   `S(n) = H(n) × E(n−1)`, with a length factor on top if later eras should run longer.
   So every mini game gets a price jump in step with the income jump. The first
   purchases of a new era take about as long as the first purchases of the last one.
4. **Hub Upgrade price:** set from `B(n)` and the target length of era *n*, assuming
   the player buys the era's content along the way.
5. **Tuning:** to make an era faster or slower, change its `H(n)` or its length factor.
   Nothing else needs to be re-derived, because everything inside an era is priced
   relative to its baseline.

**Pacing sketch for Act I (to be tuned in the simulator):** about 10–15 Hub Upgrades.
The early eras last minutes (that's the tutorial and the first unlocks); the later
eras last a day or more.

## 9. The social layer

Progression is fully personal. The social layer has two parts, **viewing** and
**boosts**:

- **View-only friend profiles:** look at any friend's villa, mini-game tiers,
  achievements and recent activity ("Skuchi just opened the VIP Floor 🎰"). Nobody
  can change another player's game.
- **Friend boost (high five):** when two friends are online at once, each can press
  *Boost* on the other. Both get +100% Villa Coins for 10 minutes, and the boost has a
  cooldown. Boosting the friend whose mini game you're playing
  gives a bonus ("you're playing Skuchi's casino *and* Skuchi is online").
- **Group buffs:** some individual achievements, and hours played, fire a **buff for
  everyone in the group** (for example "Amit finished the Art Wing → everyone gets
  ×1.5 Inspiration for 24 h", or "the group played 40 hours this week → +10% all
  output for a week"). This is how one person's play helps everyone and pushes people
  to log in. Buffs are temporary or small, so nobody is carried. Today: each villa stage
  a friend builds gives everyone +25% Villa Coins for 24 h.
- **Signing in triples every game:** a signed-in player earns ×3 in every game, offline
  time included, just for being with the group (launch week, when stage buffs kept the whole
  group at the old ×3 cap, felt right; when they faded the game felt slow).
- **Boosts are for Villa Coins only:** on top of that, friends' boosts
  multiply the Villa Coins every game makes, so a friend's help is felt where the villa
  is built without anyone's mini games depending on it.
- **Boosts add, they don't multiply:** two +25% make ×1.5, and the total is capped at ×2
  (a high five alone reaches it). Multiplying them made a group of two reach ×7.
- **The cap is the standard:** the game is balanced for a player whose boosts sit at ×2
  (the balance simulator plays that way, §8). Below the cap, the villa comes slower than the
  targets; the social layer is what brings a player up to the intended pace.
- **Phone notifications:** a player can turn on pushes for a device; when a friend builds
  a villa stage, everyone else's phones hear about it (and get that stage's +25%).
- **No PvP and no stealing.** Every interaction is positive-sum.

## 10. Acts

- **Act I: The Perfect Villa.** Build your villa with the 4 launch mini games, adding
  friends' mini games as they are designed.
- **Act II and beyond:** new goals (for example *the Yacht*, *the Island*), new mini
  games, new tiers for existing ones, maybe a prestige layer ("Renovation") that resets
  mini games for permanent bonuses. We design these once Act I is fun.

## 11. Technical direction

### Client (the source of truth for game state)

- TypeScript + Vite and a light UI framework (Preact or React), installable as a PWA,
  built mobile-first.
- A deterministic tick-based simulation kept separate from rendering, so the headless
  balance simulator reuses the same code.
- Content as data: mini games, tiers, upgrades, synergies, villa stages (Hub Upgrades) and offline
  upgrades are defined in typed config files. Adding a friend means adding a config
  module plus that game's mechanic components.
- The full game state runs and lives **on the client**. It saves locally all the time
  (IndexedDB) and pushes to the server on save/exit and every so often.

### Backend: Supabase only

The backend doesn't run the game and doesn't hold currencies authoritatively. It has
three jobs:

1. **Permanent save storage.** It stores each player's save blob (versioned) and
   returns it on login or on a new device. Conflicts are resolved with last-write-wins
   plus a timestamp and a save version check.
2. **Shared buffs and boosts.** It relays friend boosts, tracks presence (who's online),
   and records group buffs fired by achievements or playtime so every client can
   apply them.
3. **Friend views.** It stores a small public summary per player (villa stages, tiers,
   achievements, recent events) that friends can read.

Stack:

- **Supabase:** Postgres and **Auth with Google sign-in**. There's no app server: the
  client calls a few Postgres functions (`SECURITY DEFINER`, behind row-level security)
  that hold the rules for saves, boosts, group buffs and friend summaries. An
  `allowed_emails` table keeps it to the group. (We started with FastAPI; it was dropped
  because a free container host sleeps when idle and Supabase covers every job.)
- Light anti-cheat only (it's a friend group): rate-limit boosts, sanity-check
  summaries.

### Hosting

GitHub Pages for the client and Supabase's hosted project. Nothing else.

## 12. Open questions

- Names, currencies and themes for the remaining 12 friends.
- Exact tuning for the unlock gates and offline-upgrade curve. The simulator will
  set these.
- Which group buffs, and how strong. Keep them fun but not mandatory.

## 13. First milestones

1. Project scaffold (client + Supabase), game loop, local saves, a hub.
2. Otaku Shop tiers 1–2 plus the tutorial (proves out the template and onboarding).
3. Casino, then Battlestation, then Gallery, each with its first tiers, plus the
   synergy matrix.
4. Villa Coins, global upgrades, villa stages (Hub Upgrades), and offline progress with its upgrades.
5. The balance simulator and a first tuning pass.
6. Google sign-in, cloud saves, friend views, friend boosts, group buffs.
7. Playtest with the group, then add more tiers.
