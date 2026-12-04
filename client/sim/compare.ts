/**
 * Compares a sim report (`npm run sim -- <min> report out.json`) with sim/targets.json and prints a
 * Markdown table for the PR. Exits with 1 when a villa stage lands too far from its target, isn't
 * reached at all, or has no target yet.
 *   npx tsx sim/compare.ts out.json > summary.md
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

interface Report {
  stages: { id: string; name: string; icon: string }[];
  bots: { bot: 'active' | 'semi'; name: string; ranFor: number; resumedAt: number | null; stages: { n: number; id: string; t: number }[] }[];
}
interface Targets {
  tolerance: number;
  stages: Record<string, { active: number; semi: number }>;
}

declare const process: { argv: string[]; exitCode?: number };
const report = JSON.parse(readFileSync(process.argv[2], 'utf8')) as Report;
const targets = JSON.parse(readFileSync(fileURLToPath(new URL('./targets.json', import.meta.url)), 'utf8')) as Targets;

const dur = (sec: number) => {
  const h = Math.floor(sec / 3600);
  const m = Math.round((sec % 3600) / 60);
  return h ? `${h}h${String(m).padStart(2, '0')}` : `${m}m`;
};

const problems: string[] = [];
const rows: string[] = [];
const kinds = ['active', 'semi'] as const;
report.stages.forEach((st, i) => {
  const target = targets.stages[st.id];
  const cells = kinds.map((kind) => {
    const bot = report.bots.find((b) => b.bot === kind)!;
    const hit = bot.stages.find((x) => x.id === st.id);
    if (!hit) {
      problems.push(`**${st.name}**: the ${kind} bot never got there (ran ${dur(bot.ranFor)}).`);
      return `❌ not reached`;
    }
    const prev = i > 0 ? bot.stages.find((x) => x.id === report.stages[i - 1].id) : undefined;
    const gap = prev ? ` (+${dur(hit.t - prev.t)})` : '';
    const cached = bot.resumedAt !== null && hit.n <= bot.resumedAt ? ' 💾' : '';
    if (!target) return `${dur(hit.t)}${gap}${cached}`;
    const off = hit.t / target[kind] - 1;
    const bad = Math.abs(off) > targets.tolerance;
    if (bad) problems.push(`**${st.name}**: the ${kind} bot got there in ${dur(hit.t)}, target ${dur(target[kind])} (${off > 0 ? '+' : ''}${Math.round(off * 100)}%).`);
    return `${bad ? '❌' : '✅'} ${dur(hit.t)}${gap} · target ${dur(target[kind])} (${off > 0 ? '+' : ''}${Math.round(off * 100)}%)${cached}`;
  });
  if (!target) problems.push(`**${st.name}** has no target in \`client/sim/targets.json\` yet. Add one (cumulative seconds from a fresh start, per bot).`);
  rows.push(`| ${i + 1} | ${st.icon} ${st.name} | ${cells.join(' | ')} |`);
});

const out = [
  '### 🏗️ Balance sim: time to each villa stage',
  '',
  'Two bots play the real game from a fresh start: one active (checks every second and taps), one semi-idle (checks every 30 s). ' +
    `Times are from the start of the game; (+…) is the time since the previous stage. 💾 = replayed from the cached checkpoint, unchanged by this PR. ` +
    `A stage fails when it's more than ${Math.round(targets.tolerance * 100)}% off its target.`,
  '',
  '| # | Stage | Active | Semi-idle |',
  '|---|---|---|---|',
  ...rows,
  '',
  problems.length ? `**${problems.length} problem${problems.length > 1 ? 's' : ''}:**\n\n${problems.map((p) => `- ${p}`).join('\n')}` : '✅ Every stage is within its target.',
];
console.log(out.join('\n'));
if (problems.length) process.exitCode = 1;
