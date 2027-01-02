// _n82dials.mjs - RACER BEHAVIOUR sensitivity: one dial (ai/tune.ts KindDials) at a time, at a few sizes,
// on every driver, paired seeds, against no offsets. Per condition: the mean over the seeds of the
// paired difference to the base, and its standard error (mean diff +- se). Metrics: crashes (off +
// spin + hit + reset incidents), contact events, overtakes (order changes), covers (blocks), mistakes
// made, attacks started, mean lap s. CONC=2 races at a time.
//   node tools/scratch/_n82dials.mjs <level> <seeds> <rivals> <base> <cond> ...
//   a condition is env settings joined by +, the base '-' for none: DIALS=aggression:0.15,defence:0.1
//   (ai/tune.ts KindDials on every driver), STYLE=DIRTY:3 (a pack style at a strength, MIXED:3),
//   RANKSTOP=5 (the RIVALS slider's stop 0..10: each driver's rank)
import { spawn } from 'node:child_process';

const [level, seedCount, rivals, baseArg, ...conds] = process.argv.slice(2);
const BASE = baseArg === '-' ? '' : baseArg;
const RAW = process.env.RAW === '1';   // RAW=1: print one ROW line per race (cond, seed, json); _n82table.mjs makes the table
const CONC = +(process.env.CONC || 2);
const mean = (list) => list.reduce((sum, each) => sum + each, 0) / (list.length || 1);
const race = (dials, seed) => new Promise((done) => {
  const began = Date.now();
  const child = spawn(process.execPath, ['--import', './tools/lib/linkflags.mjs', 'tools/aifieldcheck.mjs',
    level, 'hatch-rwd', '2', rivals, String(seed), '3'],
  { env: { ...process.env, LINK: 'ai', ...Object.fromEntries(dials.split('+').filter(Boolean)
      .map((each) => each.split('='))) }, timeout: 400000 });
  let text = '';
  child.stdout.on('data', (chunk) => { text += chunk; });
  child.on('close', () => {
    console.log(`  race ${dials || 'NONE'} seed ${seed} done in ${((Date.now() - began) / 1000).toFixed(0)} s`);
    const row = parse(text);
    if (RAW) console.log('ROW ' + dials + ' ' + seed + ' ' + JSON.stringify(row));
    done(row);
  });
});
const parse = (text) => {
  const head = text.split('\n').find((line) => line.includes('INCIDENTS'));
  const acts = text.split('\n').find((line) => line.startsWith('ACTS '));
  if (!head || !acts) return null;
  const inc = JSON.parse(head.match(/INCIDENTS \d+ (\{.*?\})/)[1]), cars = JSON.parse(acts.slice(5)).cars;
  const sum = (key) => cars.reduce((total, car) => total + (car[key] || 0), 0);
  const laps = [...text.matchAll(/laps \d+ \[([^\]]*)\]/g)].flatMap((found) => found[1].split(',')
    .map(Number).filter((lap) => lap > 0));
  return { crashes: inc.off + inc.spin + inc.hit + inc.reset, contacts: +head.match(/in (\d+) events/)[1],
    overtakes: +head.match(/order changes (\d+)/)[1], covers: sum('covers'), mist: sum('mist'),
    attacks: sum('atkStart'), lap: mean(laps) };
};
const KEYS = ['crashes', 'contacts', 'overtakes', 'covers', 'mist', 'attacks', 'lap'];
const jobs = [];
for (const cond of [BASE, ...conds]) for (let seed = 1; seed <= +seedCount; seed++) jobs.push([cond, seed]);
const runs = Object.fromEntries([BASE, ...conds].map((cond) => [cond, []]));
let next = 0;
await Promise.all(Array.from({ length: CONC }, async () => {
  while (next < jobs.length) {
    const [cond, seed] = jobs[next++];
    runs[cond][seed - 1] = await race(cond, seed);
  }
}));
if (!RAW) for (const cond of [BASE, ...conds]) {
  const base = runs[BASE], rows = runs[cond];
  const fmt = (key) => {
    const ok = rows.map((row, at) => (row && base[at] ? [row[key], base[at][key]] : null)).filter(Boolean);
    const diffs = ok.map(([now, was]) => now - was), m = mean(diffs);
    const se = Math.sqrt(mean(diffs.map((d) => (d - m) ** 2)) / Math.max(1, diffs.length - 1));
    const dp = key === 'lap' ? 2 : 1;
    return cond !== BASE ? `${m >= 0 ? '+' : ''}${m.toFixed(dp)}+-${se.toFixed(dp)}` : mean(ok.map(([now]) => now)).toFixed(dp);
  };
  console.log(`${(cond === BASE ? 'BASE(means) ' + BASE : cond).padEnd(22)} ` + KEYS.map((key) => `${key} ${fmt(key)}`).join(' | '));
}
