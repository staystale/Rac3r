// _n82dials.mjs - RACER BEHAVIOUR sensitivity: one dial (ai/tune.ts KindDials) at a time, at a few sizes,
// on every driver, paired seeds, against no offsets. Per condition: the mean over the seeds of the
// paired difference to the base, and its standard error (mean diff +- se). Metrics: crashes (off +
// spin + hit + reset incidents), contact events, overtakes (order changes), covers (blocks), mistakes
// made, attacks started, mean lap s. CONC=2 races at a time.
//   node tools/scratch/_n82dials.mjs <level> <seeds> <rivals> <dial:size,...> ...   (the base is added)
//   each later argument is one condition, e.g. aggression:0.15   (two dials: aggression:0.15,defence:0.1)
import { spawn } from 'node:child_process';

const [level, seedCount, rivals, ...conds] = process.argv.slice(2);
const CONC = +(process.env.CONC || 2);
const mean = (list) => list.reduce((sum, each) => sum + each, 0) / (list.length || 1);
const race = (dials, seed) => new Promise((done) => {
  const began = Date.now();
  const child = spawn(process.execPath, ['--import', './tools/lib/linkflags.mjs', 'tools/aifieldcheck.mjs',
    level, 'hatch-rwd', '2', rivals, String(seed), '3'],
  { env: { ...process.env, LINK: 'ai', DIALS: dials }, timeout: 400000 });
  let text = '';
  child.stdout.on('data', (chunk) => { text += chunk; });
  child.on('close', () => {
    console.log(`  race ${dials || 'BASE'} seed ${seed} done in ${((Date.now() - began) / 1000).toFixed(0)} s`);
    done(parse(text));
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
for (const cond of ['', ...conds]) for (let seed = 1; seed <= +seedCount; seed++) jobs.push([cond, seed]);
const runs = Object.fromEntries(['', ...conds].map((cond) => [cond, []]));
let next = 0;
await Promise.all(Array.from({ length: CONC }, async () => {
  while (next < jobs.length) {
    const [cond, seed] = jobs[next++];
    runs[cond][seed - 1] = await race(cond, seed);
  }
}));
for (const cond of ['', ...conds]) {
  const base = runs[''], rows = runs[cond];
  const fmt = (key) => {
    const ok = rows.map((row, at) => (row && base[at] ? [row[key], base[at][key]] : null)).filter(Boolean);
    const diffs = ok.map(([now, was]) => now - was), m = mean(diffs);
    const se = Math.sqrt(mean(diffs.map((d) => (d - m) ** 2)) / Math.max(1, diffs.length - 1));
    const dp = key === 'lap' ? 2 : 1;
    return cond ? `${m >= 0 ? '+' : ''}${m.toFixed(dp)}+-${se.toFixed(dp)}` : mean(ok.map(([now]) => now)).toFixed(dp);
  };
  console.log(`${(cond || 'BASE(means)').padEnd(22)} ` + KEYS.map((key) => `${key} ${fmt(key)}`).join(' | '));
}
