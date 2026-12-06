import type { ArenaId, ChaosUpgId, StoreId } from './config';

/**
 * Every word in Idan's Chaos Factory. (A .tsx file on purpose: the balance sim only fingerprints
 * .ts files, so rewording a line never costs a replay.)
 *
 * Three lists here are locked by a test (test/chaos.test.ts), so nothing can be added to them
 * without the test changing too:
 * - IDAN_LINES: Idan has exactly one line. He never finishes the sentence.
 * - SESSION_LINES: what the group chat shows while the Send button burns. They describe how the
 *   fight goes (voice notes, muting, leaving), never what anyone thinks. No friend is given an opinion.
 * - SPAM_LINES and SPAM_ARENA: what he types. The arena lines are Idan's own, word for word.
 */
export const IDAN_LINES: string[] = ['Yoamashit...'];

/** A speech bubble with Idan's line pops after this many presses on Send. */
export const LINE_EVERY = 40;

/**
 * What Idan types on the phone, one message per press. Locked by the same test: how a group fight
 * sounds (and his one line), never what it is about.
 */
export const SPAM_LINES: string[] = [
  'Yoamashit...',
  '???',
  'SOURCE??',
  'no.',
  'NO.',
  'wrong',
  'read it again',
  'scroll up',
  'I already answered this',
  'that is not what I said',
  'answer the question',
  'and another thing',
  'I am calm',
  'YOU are shouting',
  'voice note coming',
  'ok so you admit it',
  'screenshot taken',
  'per my last 14 messages',
  'YOAMASHIT',
  'yoamashit??',
];

/**
 * What he types in each arena, on top of the lines above: his own words for each stage of his
 * life (locked by the same test). `*like this*` is shown bold, as the chat app would.
 */
export const SPAM_ARENA: Record<ArenaId, string[]> = {
  class: [
    'i will never cut my hair',
    'i was not eating, look at it, its whole',
    'your sister is a t-rex',
    'You are racist for allowing iftach to eat and not me',
    'liav hit me first',
    'yoni hit my leg with his head',
  ],
  cyber: [
    'I did not cheat. FAKE NEWS.',
    'ciberseguridadtyum',
    '1 0 0 0 1 1 1\u00a0\u00a0\u00a0\u00a00 0 1',
    'Doc said i had a kile. I must receive sunglasses approval',
    'I will never shave',
    '*I did not burn that firewall, it combusted on its own*. It has fire in the name.',
  ],
  lahatz: ['*she aint preggers she just a cheesecake*', 'I died twice yesterday, so you dont bother me'],
  hightech: ['Everything good is me. Everything bad is claude', 'I stopped thinking. I started ClaudeMaxing', 'Codexmaxing is not cheating, Claude is ok with it', 'Work from home? Yeah I am available'],
  world: ['tuctuc instead of train.', 'Water? Yeah right put protein and stfu', 'annex that thanks', 'YOAMASHITTTTT'],
};

/** How often a message is one of the arena's own, and how often he just sends the last one again (up to three in a row). */
export const SPAM_OWN = 0.5;
export const SPAM_AGAIN = 0.3;
/** What he can type in an arena: its own lines, and at World Level every line from every arena on the way there too. */
export const arenaLines = (arena: ArenaId): string[] => (arena === 'world' ? ([] as string[]).concat(...Object.values(SPAM_ARENA)) : SPAM_ARENA[arena]);

export const SESSION_COMMON: string[] = [
  'Idan is typing…',
  'Idan sent a 9-minute voice note',
  'Idan sent 14 messages',
  'Idan is recording…',
  'Idan forwarded a Channel 14 clip',
  'Idan replied to a message from 2019',
  'Idan pinned his own message',
  'This message was deleted',
];

export const SESSION_ARENA: Record<ArenaId, string[]> = {
  class: ['Rinat asked Idan to wait outside', 'Rinat is taking a deep breath'],
  cyber: ['The officer muted the course group', 'The officer scheduled a talk with Idan'],
  lahatz: ['Or muted the group for 8 hours', 'Or left the group', 'Idan added Or back'],
  hightech: ['Ido left the group', 'Idan added Ido back', 'Ido set his status to Busy'],
  world: ['The whole world is typing…', 'The whole world muted Idan for 8 hours'],
};

export const SESSION_LINES: string[] = [...SESSION_COMMON, ...Object.values(SESSION_ARENA).flat()];

// ---------- the fridge ----------

export const ITEM_NAMES: Record<string, string> = {
  achla: 'Hummus Achla',
  pro25: 'Pro Drink 25g Protein',
  challah: 'Challah with Mayo and Egg',
  pro40: 'Pro Drink 40g Protein',
  monster: 'White Monster',
  halva: 'Box of Halva',
  supps: 'Supplements',
  cheesecake: 'Cheesecake Factory Slice',
  goldhummus: 'Hummus Pro 100g Protein',
};

/** The words the tier-2 upgrade puts in front of every item, one more per level. */
export const WORDS: string[] = ['Creatine', 'Protein', 'Very'];

/** An item's name with `level` words in front: "Very Protein Creatine Hummus Achla" at level 3. */
export const itemName = (id: string, level = 0): string => [...WORDS.slice(0, level).reverse(), ITEM_NAMES[id] ?? id].join(' ');

export const STORES: Record<StoreId, { name: string; icon: string }> = {
  ampm: { name: 'AM:PM', icon: '🏪' },
  tivtaam: { name: 'Tiv Taam', icon: '🛒' },
  iherb: { name: 'iHerb', icon: '📦' },
  wolt: { name: 'Wolt', icon: '🛵' },
};

export interface FindText {
  /** What Gemini had to say about where to find it: three answers, exactly one `ok` (it isn't nonsense, so it isn't shown). */
  gemini: { text: string; ok?: boolean }[];
  /** Three replies in the group: exactly one is `ok` (it says where to go, and is kept for the last place). */
  group: { who: string; text: string; ok?: boolean }[];
}

/** What everybody says while an item is hunted from place to place (places.tsx picks one line per place). */
export const FIND: Record<string, FindText> = {
  achla: {
    gemini: [
      { text: 'Hummus was invented in 1987 by a man named Achla.' },
      { text: 'It is a chickpea dip. Try a shop near you.', ok: true },
      { text: "I can't help with hummus. Would you like a poem about it?" },
    ],
    group: [
      { who: 'Or', text: 'Tiv Taam? ana aref' },
      { who: 'Ido', text: 'AM:PM downstairs, bottom shelf', ok: true },
      { who: 'Eli', text: 'Have you tried cabbage instead?' },
    ],
  },
  pro25: {
    gemini: [
      { text: 'One bottle, from the fridge at any kiosk.', ok: true },
      { text: 'Protein is found in the Negev, mostly at night.' },
      { text: 'As an AI I recommend 0g of protein.' },
    ],
    group: [
      { who: 'Eli', text: 'Ana aref, I drink water' },
      { who: 'Ido', text: 'Bring me one too. Actually six.' },
      { who: 'Or', text: 'AM:PM, the fridge by the till', ok: true },
    ],
  },
  challah: {
    gemini: [
      { text: 'Challah with mayo is illegal in four countries.' },
      { text: 'Did you mean: a balanced meal?' },
      { text: 'That is three items. A big supermarket has all three.', ok: true },
    ],
    group: [
      { who: 'Ido', text: 'Who hurt you' },
      { who: 'Eli', text: 'Tiv Taam, they have everything', ok: true },
      { who: 'Or', text: "I'm on a mountain, ask someone else" },
    ],
  },
  pro40: {
    gemini: [
      { text: '40g is not possible. Protein stops at 25.' },
      { text: 'It exists. Look for the bigger bottle in a big store.', ok: true },
      { text: 'Have you considered two 20g drinks and a nap?' },
    ],
    group: [
      { who: 'Ido', text: 'Tiv Taam, top shelf, I saw it', ok: true },
      { who: 'Or', text: 'Tiv Taam? ana aref' },
      { who: 'Eli', text: 'Is that the one that tastes like chalk' },
    ],
  },
  monster: {
    gemini: [
      { text: 'A white monster is a yeti. They live in Nepal.' },
      { text: 'Energy drinks are a myth invented by Big Sleep.' },
      { text: 'A white can of energy drink. Any kiosk open at night.', ok: true },
    ],
    group: [
      { who: 'Eli', text: "It's 3 am, Idan" },
      { who: 'Or', text: 'AM:PM never closes, go', ok: true },
      { who: 'Ido', text: 'Ana aref, I only drink at parties' },
    ],
  },
  halva: {
    gemini: [
      { text: 'Sold by the box at delis and big supermarkets.', ok: true },
      { text: 'Halva is a city in Finland.' },
      { text: 'A whole box? I must ask you to reconsider.' },
    ],
    group: [
      { who: 'Ido', text: 'A BOX?' },
      { who: 'Or', text: "Ana aref, there's no halva here" },
      { who: 'Eli', text: 'Tiv Taam, by the deli counter', ok: true },
    ],
  },
  supps: {
    gemini: [
      { text: 'Supplements grow on the supplement tree.' },
      { text: 'Order them online. They ship in about a week.', ok: true },
      { text: 'You are already enough. No supplements needed.' },
    ],
    group: [
      { who: 'Or', text: 'Tiv Taam? ana aref' },
      { who: 'Ido', text: 'Which ones? All of them?' },
      { who: 'Eli', text: 'iHerb, use my code', ok: true },
    ],
  },
  cheesecake: {
    gemini: [
      { text: 'The Cheesecake Factory is a factory. It makes cars.' },
      { text: 'Cheesecake has 3g of protein. I am telling your trainer.' },
      { text: 'It is a restaurant. Try a delivery app.', ok: true },
    ],
    group: [
      { who: 'Ido', text: "That's in America, habibi" },
      { who: 'Or', text: 'Wolt it. Everything is on Wolt', ok: true },
      { who: 'Eli', text: 'Ana aref, is there cabbage in it' },
    ],
  },
  goldhummus: {
    gemini: [
      { text: 'It should not exist. One listing online says otherwise.', ok: true },
      { text: '100g of protein in hummus violates physics.' },
      { text: 'Hummus Pro is a phone. It has three cameras.' },
    ],
    group: [
      { who: 'Eli', text: "That's not a real thing" },
      { who: 'Ido', text: "iHerb has one tub left. It's gold", ok: true },
      { who: 'Or', text: 'Tiv Taam? ana aref' },
    ],
  },
};

// ---------- arenas ----------

/** Each arena: its name, whose blood pressure it raises, and the moustache Idan grows for it. */
/**
 * An arena: its name, whose blood pressure goes up there (`target`), what the group chat on the
 * phone is called (`chat`), and what Idan wears and grows there (`look`).
 */
export const ARENA_TEXT: Record<ArenaId, { name: string; icon: string; target: string; chat: string; look: string }> = {
  class: { name: 'Geography Class', icon: '🗺️', target: 'Rinat', chat: 'Amal', look: 'as drawn' },
  cyber: { name: 'Cyber Defender Course', icon: '🪖', target: 'The officer', chat: 'Cyber Course', look: 'uniform and a strong moustache' },
  lahatz: { name: 'South America', icon: '🏔️', target: 'Lahatz Dam', chat: 'Lahatz Dam', look: 'poncho and a wild moustache' },
  hightech: { name: 'Hightech', icon: '💻', target: 'Ido', chat: 'Hightech', look: 'company hoodie and a beard' },
  world: { name: 'World Level', icon: '🌍', target: 'The whole world', chat: 'The Whole World', look: 'suit, tie and a serious beard' },
};

// ---------- upgrades ----------

export const BULK_TEXT: Record<string, { name: string; icon: string }> = {
  none: { name: 'Not Bulking', icon: '🥗' },
  snacking: { name: 'Snacking', icon: '🥨' },
  bulking: { name: 'Bulking', icon: '💪' },
  dirty: { name: 'Dirty Bulk', icon: '🍔' },
  competitive: { name: 'Competitive Eater', icon: '🏆' },
};

/** Tiv Taam Weekly Order: what each rung is called (index 0: no order yet). */
export const TIV_TEXT: string[] = ['No order', 'Weekly Order', 'Twice a Week', 'Daily Order'];

/** Channel 14 Subscription: what each level is called. */
export const CHANNEL_TEXT: string[] = ['Basic Subscription', 'HD Package', 'A Screen in Every Room'];

export const UPG_TEXT: Record<ChaosUpgId, { name: string; icon: string; desc: string }> = {
  bites: { name: 'Bigger Bites', icon: '🍴', desc: 'Every bite pays 25% more per level.' },
  fridge: { name: 'Bigger Fridge', icon: '🧊', desc: 'Every shelf holds 30% more per level, so it lasts longer before it runs out.' },
  voice: { name: 'Voice Notes', icon: '🎙️', desc: 'Longer voice notes: the Send button fills up and catches fire in fewer presses.' },
  forward: { name: 'Forward to All Groups', icon: '📣', desc: 'A burning Send button pays 50% more per level.' },
};

export const GLOBAL_BLURB = 'Employee of the Month at Palo Bajo. He converts protein to chaos.';

// ---------- tutorial and How To Play ----------

/** The whole game in three lines: the tutorial opens with it, and so does the "?" tour. */
export const RULES = 'KEEP THE FRIDGE FULL. PROTEIN BECOMES CHAOS. SPAM THE CHAT TO DOUBLE CHAOS.';

export const TUT = {
  find: (stage: number): string => `Villa stage ${stage} opened Idan's Chaos Factory! ${RULES} The fridge is empty: tap the glowing shelf to go and find some hummus.`,
  stock: 'KEEP THE FRIDGE FULL: nobody knows where anything is. Spot the hummus on the shelf and tap it. He takes all of it, so on to the next shop.',
  spam: 'PROTEIN BECOMES CHAOS: Idan eats by himself, and every bite earns 👾. Now SPAM THE CHAT: hammer the phone until Send catches fire.',
  reorder: 'On fire, every bite pays DOUBLE while you keep spamming. KEEP THE FRIDGE FULL: when something runs out it flashes RESTOCK. Tap it.',
};

export const HOW = {
  rules: RULES,
  fridge: 'KEEP THE FRIDGE FULL. Idan eats everything in it by himself, each item at its own pace. When one runs out it flashes RESTOCK: tap it.',
  chaos: 'PROTEIN BECOMES CHAOS. Every item pays 👾 Chaos for as long as there is some of it left, and a new item pays four times the last one.',
  next: 'New stuff glows when you can afford it. Pay for it, then find it: spot it on the shelves, shop after shop.',
  serving: 'Everything is bought, so the protein goes up instead: Protein per Serving has no top. Every level, every bite pays more, and it doubles at the milestones.',
  phone: 'SPAM THE CHAT TO DOUBLE CHAOS. Every press fills Send, and a full one catches fire: every bite pays double while you keep pressing. Stop, and it goes out a couple of seconds later.',
  tabs: 'Upgrades has Bulking Season (he eats faster), Tiv Taam (shelves reorder by themselves), the arenas and the rest. Global helps the whole villa. A red dot on a tab means you can afford something there.',
};
