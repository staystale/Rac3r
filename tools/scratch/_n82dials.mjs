// _n82dials.mjs - RACER BEHAVIOUR sensitivity: one dial (ai/tune.ts KindDials) at a time, at a few sizes,
// on every driver, paired seeds, against no offsets. Per condition: the mean over the seeds of the
// paired difference to the base, and its standard error (mean diff +- se). Metrics: crashes (off +
// spin + hit + reset incidents), contact events, overtakes (order changes), covers (blocks), mistakes
// made, attacks started, mean lap s.
//   node tools/scratch/_n82dials.mjs <level> <seeds> <rivals> <dial:size,...> ...   (the base is added)
//   each later argument is one condition, e.g. aggression:0.15   (two dials: aggression:0.15,defence:0.1)
import { spawnSync } from 'node:child_process';

const [level, seedCount, rivals, ...conds] = process.argv.slice(2);
const mean = (list) => list.reduce((sum, each) => sum + each, 0) / (list.length || 1);
const one = (dials, seed) => {
  const run = spawnSync(process.execPath, ['--import', './tools/lib/linkflags.mjs', 'tools/aifieldcheck.mjs',
    level, 'hatch-rwd', '2', rivals, String(seed), '3'],
  { env: { ...process.env, LINK: 'ai', DIALS: dials }, encoding: 'utf8', maxBuffer: 1 << 28, timeout: 400000 });
  const text = run.stdout || '', head = text.split('\n').find((line) => line.includes('INCIDENTS'));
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
const runs = {};
for (const cond of ['', ...conds]) {
  runs[cond] = [];
  for (let seed = 1; seed <= +seedCount; seed++) {
    const began = Date.now();
    runs[cond].push(one(cond, seed));
    console.log(`  race ${cond || 'BASE'} seed ${seed} done in ${((Date.now() - began) / 1000).toFixed(0)} s`);
  }
  const base = runs[''], rows = runs[cond];
  const fmt = (key) => {
    const ok = rows.map((row, at) => (row && base[at] ? [row[key], base[at][key]] : null)).filter(Boolean);
    const diffs = ok.map(([now, was]) => now - was), m = mean(diffs);
    const se = Math.sqrt(mean(diffs.map((d) => (d - m) ** 2)) / Math.max(1, diffs.length - 1));
    return cond ? `${m >= 0 ? '+' : ''}${m.toFixed(key === 'lap' ? 2 : 1)}+-${se.toFixed(key === 'lap' ? 2 : 1)}`
      : mean(ok.map(([now]) => now)).toFixed(key === 'lap' ? 2 : 1);
  };
  console.log(`${(cond || 'BASE(means)').padEnd(22)} ` + KEYS.map((key) => `${key} ${fmt(key)}`).join(' | '));
}
