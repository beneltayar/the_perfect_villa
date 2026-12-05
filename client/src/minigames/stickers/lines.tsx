/**
 * Everything people say in Tal's group chat. A .tsx file on purpose: the balance sim fingerprints
 * .ts files only, so rewording a line here never invalidates its cached checkpoints.
 *
 * House rules for this file: roast each friend's villa-game persona, never their looks; nothing
 * sexual about real people; no real tragedies, victims, war or rockets near the Iron Dome. Tal only
 * ever says the lines the group chose for him (the test locks them); a friend named in one agreed to it.
 */
import type { CurrencyId } from '../../content/roster';
import type { FriendId, FxKey } from './config';

/** Tal's lines: he types one now and then. Exactly these four; the test checks it. */
export const TAL_QUOTES: string[] = [
  "In Hagna we say, 'Balls of steel and an iron dome.'",
  "If my sticker packs leak I'll be facing about 7 life sentences.",
  "Sometimes when nobody's watching, I roll into a ball and imagine I'm an avocado.",
  // An inside joke of the group's; Haymanut is in on it.
  'Haymanut had it coming with her minimal clothes.',
];
/** The one he sends when the packs leak. */
export const QUOTE_LEAK = 1;

export const GROUP_NAME = 'The Villa (no stickers pls)';

export interface Friend {
  id: FriendId;
  name: string;
  /** Their game's currency, for the colour of their name in the chat. */
  cur: CurrencyId;
}

export const FRIENDS: Friend[] = [
  { id: 'iftach', name: 'Iftach', cur: 'sakura' },
  { id: 'skuchi', name: 'Skuchi', cur: 'chips' },
  { id: 'benel', name: 'Benel', cur: 'bits' },
  { id: 'irit', name: 'Irit', cur: 'followers' },
  { id: 'amit', name: 'Amit', cur: 'inspiration' },
  { id: 'eli', name: 'Eli', cur: 'cabbage' },
  { id: 'schneider', name: 'Schneider', cur: 'puffs' },
  { id: 'avramoon', name: 'Avramoon', cur: 'miles' },
  { id: 'ido', name: 'Ido', cur: 'vibes' },
  { id: 'daniella', name: 'Daniella', cur: 'fees' },
];
export const friendOf = (id: FriendId): Friend => FRIENDS.find((f) => f.id === id)!;

/** Cartoon sticker captions: at most 2 lines of 16 characters. Jokes from each friend's own game. */
export const CAPTIONS: Record<string, string[]> = {
  'p1-iftach': ['Irasshaimase!'],
  'p1-skuchi': ['The house', 'always wins.'],
  'p1-benel': ['RGB adds FPS.'],
  'p1-irit': ['Good morning,', 'besties! ✨'],
  'p1-amit': ['Happy little', 'line.'],
  'p2-eli': ['Grown with love.', 'Eaten instantly.'],
  'p2-schneider': ['Stay a while.', 'Pay per puff.'],
  'p2-avramoon': ['Cardboard fins.', 'Full confidence.'],
  'p2-ido': ['Playlist done.', 'No requests.'],
  'p2-daniella': ['Objection!', '(Sustained.)'],
  'p3-iftach': ["It's a", 'COLLECTIBLE.'],
  'p3-skuchi': ['Lost the rent.', 'Won a cigar.'],
  'p3-benel': ['Touched grass.', 'It lagged.'],
  'p3-irit': ['Famous for', '15 minutes.'],
  'p3-amit': ['Never finished.', 'Only sold.'],
  'p4-eli': ['Ate the whole', 'field. Again.'],
  'p4-schneider': ['Charm School', 'dropout.'],
  'p4-avramoon': ['Ego: 10⁵⁵ km', 'and counting.'],
  'p4-ido': ['Made a group', 'for the group.'],
  'p4-daniella': ['Billing you for', 'this sticker.'],
};

/**
 * Now and then somebody in the group asks Tal to stop (in character: jokes from their own game).
 * He answers with one of his lines.
 */
export const STOP_IT: Record<FriendId, string[]> = {
  iftach: ['Tal. Stop. This is the 4th sticker this minute.', 'Sakura season and you send THIS. Enough.', 'This chat was mint condition. Please stop.'],
  skuchi: ["I bet 100 chips you can't stop. Prove me wrong.", 'Even the casino has a limit, Tal.', "All in on 'Tal stops'. Lost again."],
  benel: ["Stop, my GPU can't render this many.", "You're lagging my whole rig. Enough.", 'Bro is overclocking the group chat. Stop.'],
  irit: ["Tal, stop, you're killing my engagement.", 'This sticker has more followers than me. Stop it.', "Ring light off. I'm done. Please stop."],
  amit: ['Technically this is art. Please stop making it.', 'Never finished, only sent. Stop.', "I'm inspired. Unfortunately. Stop."],
  eli: ['Stop sending these and send cabbage.', "It's harvest season, Tal. Enough.", 'Chewing loudly in protest. Stop.'],
  schneider: ['Long puff. Tal, please stop.', 'Smoke-free group, Tal. Sticker-free too.', 'My hookah has seen better stickers. Stop.'],
  avramoon: ['Houston, we have a sticker problem. Stop.', 'One small tap for Tal, one giant mute for us.', 'Rescheduling the launch. Too many stickers.'],
  ido: ['Tal, read the room. Stop.', 'Who invited the sticker guy?', 'Vibes: questionable. Please stop.'],
  daniella: ['Objection. Relevance? Stop.', 'Sustained. Please stop.', 'Cease and desist. I mean it this time.'],
};

/**
 * The "?" beside the title: how the factory works, one card at a time. `targets` are the parts of
 * the screen a card points at; `{taps}` is what a message of Tal's is worth right now.
 */
export const HELP: { text: string; auto?: string; targets: string[] }[] = [
  {
    text: '＋ New sticker makes the next sticker of the pack. It comes out ruined: smash each button as it lights up, before the time runs out. Then set the sliders your way and save it.',
    targets: ['stk-new'],
  },
  {
    text: 'Tap the sticker to send it. Every send earns 💬 Stickers Sent, and every sticker in the pack makes each send worth more.',
    targets: ['stk-sticker'],
  },
  {
    text: "Tapping fills the spam meter, and it drains when you stop. When it's full, hit SPAM! on the phone: every send pays more for a while.",
    targets: ['stk-meter', 'stk-send'],
  },
  {
    text: 'The message box fills up by itself, every half a minute. When it glows, tap it: Tal sends the group a message, worth {taps} taps at once.',
    // Once the AI sends them, the box never waits for a tap.
    auto: "The message box fills up by itself, every half a minute. Every time it is full, your AI sends Tal's message to the group for you, worth {taps} taps at once.",
    targets: ['stk-msg'],
  },
  {
    text: "The bell on Tal's bar is the phone's ringer. Tap it to go round its three modes: 🔔 sound on, 📳 vibrate only, 🔕 silent.",
    targets: ['stk-ring'],
  },
  {
    text: "Upgrades has the Sticker Bot, Tal's suits and everything else you can buy. A red dot on a tab means you can afford something there.",
    targets: ['stk-tab-upgrades'],
  },
];

/** The leak: the news line, then Daniella. */
export const LEAK_NEWS = "📰 BREAKING: Tal's sticker packs leaked";
export const LEAK_DANIELLA = "TAL. Don't say anything. Don't SEND anything.";

/** Faster Internet, by level. */
export const INTERNET_LABELS = [
  'Café Wi-Fi',
  '3G',
  '4G',
  '4G+',
  'LTE',
  'Fiber',
  '5G',
  '5G+',
  "Neighbour's Wi-Fi",
  'Office VPN',
  'Satellite',
  'Radar Uplink 📡',
  "Avramoon's Moon Link 🌙",
];

/**
 * The studio. A new sticker arrives ruined four ways; each button fixes one of them (and says a
 * gag). Then the same four become sliders, to ruin it again your own way.
 */
/** A leaked photo's sliders bend the real picture instead. */
export const PHOTO_STUDIO: Record<FxKey, { label: string; icon: string }> = {
  w: { label: 'Fisheye', icon: '🐟' },
  a: { label: 'Skew', icon: '📐' },
  o: { label: 'Blender', icon: '🌪️' },
  s: { label: 'Shittier', icon: '💩' },
};

export const STUDIO: Record<FxKey, { label: string; icon: string; gags: string[] }> = {
  w: { label: 'Warp it', icon: '🌀', gags: ['Swirl!', 'Fisheye engaged', 'Stretched to 4:3', 'Liquified'] },
  a: { label: 'Make it AI', icon: '🤖', gags: ['✨AI✨ watermark added', 'Extra finger generated 🖐️', "Autocorrected to 'Tall'", 'Enhanced. Somehow worse.'] },
  o: { label: 'More offensive', icon: '🤬', gags: ['█████', '*bleep*', 'HR has been notified', "Daniella: 'I didn't see that'"] },
  s: { label: 'Shittier', icon: '💩', gags: ['Deep fried 🍳', 'Sent from my iPhone', 'Saved as JPEG 40 times', '😂👌💯'] },
};
