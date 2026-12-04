import type { OutfitId } from '../config';
import { TalHead } from './head';
import { Spot } from './outfits';
import { CLOTH, CLOTH_DK, GOLD, GOLD_DK, MiniSticker, OUT, Pair, SKIN, SKIN_SH, STICKER_COLORS, Sparkle, type TalMood } from './palette';

/** Sleeve colour: his tee is short-sleeved, so those forearms are bare. */
const sleeveOf = (o: OutfitId) => (o === 'tee' ? SKIN : CLOTH[o]);

/** A little pattern on a sleeve so every outfit still reads on the arms. */
function SleevePrint({ outfit, pts }: { outfit: OutfitId; pts: [number, number][] }) {
  return (
    <>
      {pts.map(([x, y], i) =>
        outfit === 'leopard' ? (
          <Spot key={`${x}${y}`} x={x} y={y} s={0.8} r={x * 7} />
        ) : outfit === 'robe' ? (
          <MiniSticker key={`${x}${y}`} x={x} y={y} s={3.2} r={i * 25 - 10} color={STICKER_COLORS[i + 1]} kind={i} />
        ) : outfit === 'sequin' ? (
          <Sparkle key={`${x}${y}`} x={x} y={y} r={1.4} fill="#ddd6fe" />
        ) : null,
      )}
    </>
  );
}

/** A phone's green screen with a couple of bubbles and a sticker, in a w × h box at (x, y). */
function Screen({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <>
      <rect x={x} y={y} width={w} height={h} rx={w * 0.1} fill="#b7f5cc" />
      <rect x={x + w * 0.08} y={y + h * 0.08} width={w * 0.55} height={h * 0.15} rx={h * 0.07} fill="#fff" />
      <rect x={x + w * 0.37} y={y + h * 0.3} width={w * 0.55} height={h * 0.15} rx={h * 0.07} fill="#22c55e" />
      <MiniSticker x={x + w * 0.32} y={y + h * 0.68} s={w * 0.36} r={-8} color="#facc15" kind={2} />
    </>
  );
}

/** Typing: one phone held at his chest in both hands, thumbs on it, his face lit green. */
export function TypingPose({ outfit }: { outfit: OutfitId }) {
  const sleeve = sleeveOf(outfit);
  return (
    <g class="tal-typing">
      <Pair>
        <path
          d="M0.6,80 C3.6,76.4 11,71.4 18.4,67.4 L21.6,73.4 C15.6,75.8 11.2,78 9.2,80 Z"
          fill={sleeve}
          stroke={OUT}
          stroke-width="1.1"
          stroke-linejoin="round"
        />
        {outfit !== 'tee' && <path d="M16.8,68.4 L19.8,73.8" stroke={CLOTH_DK[outfit]} stroke-width="2.2" />}
      </Pair>
      <SleevePrint outfit={outfit} pts={[[9.4, 76.4]]} />
      {/* the phone */}
      <rect x="22.4" y="59" width="15.2" height="19.6" rx="2.6" fill="#23272d" stroke={OUT} stroke-width="1.1" />
      <Screen x={23.8} y={60.8} w={12.4} h={15.4} />
      <circle cx="30" cy="60" r="0.45" fill="#5b6470" />
      <Pair>
        <path
          d="M18.6,67.4 C20.2,65 23.6,64.6 25,66.6 L25.6,74.4 C24.6,76.8 20.6,77 19,74.8 C18,72.6 17.8,69.6 18.6,67.4 Z"
          fill={SKIN}
          stroke={OUT}
          stroke-width="0.9"
          stroke-linejoin="round"
        />
        <path
          d="M23.4,67.4 C24.8,65.4 26.6,64.4 27.8,64.8 C28.6,65.4 28.2,66.6 27.2,67.6 L25.2,69.6 Z"
          fill={SKIN}
          stroke={OUT}
          stroke-width="0.8"
          stroke-linejoin="round"
        />
        <path d="M19.6,70.6 q1.4,0.6 2.6,0.2 M19.6,72.8 q1.4,0.6 2.6,0.2" stroke={SKIN_SH} stroke-width="0.6" fill="none" stroke-linecap="round" />
      </Pair>
      <g class="tal-thumbs">
        <Pair>
          <path
            d="M25.6,63.2 q1.2,-1.2 2.8,-0.8 M26.6,61.6 q0.8,-0.6 1.8,-0.4"
            stroke="#fff"
            stroke-width="0.7"
            fill="none"
            stroke-linecap="round"
            opacity="0.85"
          />
        </Pair>
      </g>
    </g>
  );
}

/** Two-handed: a phone in each hand, arms out, stickers flying off both screens. */
export function TwoHandPose({ outfit }: { outfit: OutfitId }) {
  const sleeve = sleeveOf(outfit);
  return (
    <g class="tal-twohand">
      <Pair>
        <path
          d="M-1,73 C1.4,70.2 3,67 4,63.6 L10.4,65 C9.6,69.6 8.2,74.8 7.4,80 L-1,80 Z"
          fill={sleeve}
          stroke={OUT}
          stroke-width="1.1"
          stroke-linejoin="round"
        />
        {outfit !== 'tee' && <path d="M3.8,64.6 L10.2,66.2" stroke={CLOTH_DK[outfit]} stroke-width="2" />}
        <g transform="rotate(-16 8.4 58)">
          <rect x="3.4" y="50.2" width="10" height="15.6" rx="1.8" fill="#23272d" stroke={OUT} stroke-width="1" />
          <Screen x={4.4} y={51.6} w={8} h={12.6} />
        </g>
        <g transform="translate(0 -4)">
          <path
            d="M3.4,66.6 C4.4,64.6 8.6,64 10.6,65.8 C11.6,67.2 11.4,69.6 10.2,70.8 C8.2,72 4.8,71.8 3.6,70.2 C2.9,69.1 2.9,67.8 3.4,66.6 Z"
            fill={SKIN}
            stroke={OUT}
            stroke-width="0.9"
            stroke-linejoin="round"
          />
          <path
            d="M9.4,66 C10,63.8 11.2,62.4 12.2,62.6 C12.9,63 12.7,64.2 12,65.4 L10.8,67.6 Z"
            fill={SKIN}
            stroke={OUT}
            stroke-width="0.8"
            stroke-linejoin="round"
          />
        </g>
        <g class="tal-thumbs">
          <path
            d="M1.2,52.4 q-1,3.2 0.2,6.4 M14,53.8 q1,-1.2 2.4,-1.4 M14.6,56.6 q1.2,-0.6 2.4,-0.4"
            stroke="#fff"
            stroke-width="0.8"
            fill="none"
            stroke-linecap="round"
            opacity="0.8"
          />
          <MiniSticker x={3.2} y={45} s={3.4} r={-18} color="#4ade80" kind={1} />
          <MiniSticker x={7.4} y={40.6} s={2.8} r={14} color="#f472b6" kind={0} />
        </g>
      </Pair>
      <SleevePrint outfit={outfit} pts={[[4.4, 75.6]]} />
    </g>
  );
}

/** The ball tinted by his outfit, still an avocado-pit brown. */
const PIT: Record<OutfitId, string> = {
  tee: '#7a4a28',
  irondome: '#86602f',
  leopard: '#875424',
  pink: '#7f3f4c',
  sequin: '#5f3a63',
  robe: '#7a4a28',
};

const AVO = 'M30,-5.4 C37.6,-5.4 41.4,2.6 44.2,12.4 C47,22 56.4,32 56.4,51 C56.4,67.8 44.6,79 30,79 C15.4,79 3.6,67.8 3.6,51 C3.6,32 13,22 15.8,12.4 C18.6,2.6 22.4,-5.4 30,-5.4 Z';

/**
 * "Sometimes when nobody's watching, I roll into a ball and imagine I'm an avocado": Tal curled
 * up as the pit of half an avocado, hugging his knees, his face peeking out (blissful when neutral).
 */
export function AvocadoPose({ mood, outfit }: { mood: TalMood; outfit: OutfitId }) {
  const sleeve = sleeveOf(outfit);
  return (
    <g class="tal-avocado">
      <path d={AVO} fill="#2f5a1f" stroke={OUT} stroke-width="1.3" stroke-linejoin="round" />
      <path
        d="M12,40 l0.5,-0.4 M48,40 l-0.5,-0.4 M8.6,58 l0.4,0.5 M51.4,58 l-0.4,0.5 M20,4 l0.5,-0.3 M40,4 l-0.5,-0.3"
        stroke="#4d7f2f"
        stroke-width="0.9"
        stroke-linecap="round"
      />
      <path d={AVO} transform="translate(30 44) scale(0.9) translate(-30 -44)" fill="#9ccb5c" />
      <path d={AVO} transform="translate(30 46) scale(0.84) translate(-30 -46)" fill="#e6efa8" />
      <circle cx="30" cy="52" r="20.6" fill="#d2df88" />
      {/* the pit: Tal, curled up */}
      <circle cx="30" cy="52" r="18.6" fill={PIT[outfit]} stroke={OUT} stroke-width="1.2" />
      <path d="M44.8,61.4 C41.4,67.4 35.8,70.4 30,70.4 C37.4,68.4 42.6,63.6 44.4,56.4 Z" fill="#000" opacity="0.14" />
      {outfit === 'leopard' && (
        <>
          <Spot x={15.6} y={60} s={0.9} r={30} />
          <Spot x={44.6} y={60.4} s={0.9} r={-20} />
          <Spot x={20.6} y={66.6} s={0.8} r={70} />
          <Spot x={40} y={66.4} s={0.85} r={10} />
          <Spot x={14.8} y={48} s={0.7} r={-40} />
          <Spot x={45.6} y={48.4} s={0.7} r={50} />
        </>
      )}
      {outfit === 'sequin' && (
        <g class="tal-sequins">
          <Sparkle x={16.4} y={58.6} r={1.6} fill="#ddd6fe" />
          <Sparkle x={44} y={62} r={1.9} fill="#fde68a" />
          <Sparkle x={21} y={67} r={1.2} />
          <Sparkle x={41.4} y={47} r={1.2} fill="#ddd6fe" />
        </g>
      )}
      {outfit === 'robe' && (
        <>
          <MiniSticker x={15.8} y={58.6} s={3.6} r={-14} color={STICKER_COLORS[1]} kind={0} />
          <MiniSticker x={44.4} y={60.4} s={3.8} r={12} color={STICKER_COLORS[2]} kind={1} />
          <MiniSticker x={38.6} y={67.4} s={3.2} r={-6} color={STICKER_COLORS[3]} kind={2} />
          <MiniSticker x={21.4} y={67.4} s={3.2} r={18} color={STICKER_COLORS[0]} kind={1} />
        </>
      )}
      <path d="M16.6,47.4 C17.4,42 21,37.6 26,35.8" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.3" />
      {/* bare feet poking out of the bottom */}
      <Pair>
        <g transform="rotate(-14 24.6 70)">
          <ellipse cx="24.6" cy="70" rx="3.8" ry="2.2" fill={SKIN} stroke={OUT} stroke-width="0.9" />
          <path d="M22,69 v1.2 M23.6,68.6 v1.2 M25.2,68.6 v1.1" stroke={SKIN_SH} stroke-width="0.6" stroke-linecap="round" />
        </g>
      </Pair>
      {/* knees tucked under his chin */}
      <Pair>
        <ellipse cx="25.4" cy="57.6" rx="4.6" ry="3.8" fill="#46557a" stroke={OUT} stroke-width="0.9" />
      </Pair>
      <g transform="translate(30 40.6) scale(0.6) translate(-30 -30)">
        <TalHead mood={mood} outfit={outfit} look="bliss" />
      </g>
      {outfit === 'leopard' && (
        <>
          <path d="M24.4,54 C25.4,56.8 27.6,58 30,58 C32.4,58 34.6,56.8 35.6,54" stroke="#6e510d" stroke-width="2.1" fill="none" stroke-linecap="round" />
          <path d="M24.4,54 C25.4,56.8 27.6,58 30,58 C32.4,58 34.6,56.8 35.6,54" stroke={GOLD} stroke-width="1.4" fill="none" stroke-linecap="round" />
          <path d="M24.4,54 C25.4,56.8 27.6,58 30,58 C32.4,58 34.6,56.8 35.6,54" stroke={GOLD_DK} stroke-width="1.4" fill="none" stroke-dasharray="0.4 0.9" />
        </>
      )}
      {/* arms hugging the knees, hands clasped in front */}
      <Pair>
        <path
          d="M11.8,50 C11.6,57.8 17.4,63.4 26.4,63.6 L27,58.8 C20.6,58.6 16.8,55.4 16.4,49.6 Z"
          fill={sleeve}
          stroke={OUT}
          stroke-width="0.9"
          stroke-linejoin="round"
        />
        <ellipse cx="27.6" cy="61.2" rx="2.8" ry="2.4" fill={SKIN} stroke={OUT} stroke-width="0.8" />
      </Pair>
      <SleevePrint outfit={outfit} pts={[[15.4, 56.2]]} />
      <path d="M29.2,60 v2.4 M30.8,60 v2.4" stroke={SKIN_SH} stroke-width="0.6" stroke-linecap="round" />
      {mood === 'neutral' && (
        <>
          <Sparkle x={14.6} y={33.6} r={1.5} fill="#fffbe0" />
          <Sparkle x={45.6} y={34.8} r={1.9} fill="#fffbe0" />
          <Sparkle x={24} y={12} r={1.2} fill="#fffbe0" />
          <Sparkle x={36.8} y={9.4} r={1.6} fill="#fffbe0" />
        </>
      )}
    </g>
  );
}
