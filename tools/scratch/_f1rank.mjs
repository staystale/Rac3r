// _f1rank.mjs - the F1 teams' pecking order from AI FIELD RACES (scratch): the ten team cars on one
// grid, dealt round it ten times (so every team meets every persona), 4 laps each, contact on; per
// team the mean of the clean laps (lap 1, the start, and any lap 15 % over the field's median
// dropped). node tools/scratch/_f1rank.mjs <level> [laps] [seed]
import { spawnSync } from 'node:child_process';

const [level = 'thruston', laps = '4', seed = '7'] = process.argv.slice(2);
const all = {};
for (let rot = 0; rot < 10; rot++) {
  const run = spawnSync(process.execPath, ['tools/scratch/_f1field.mjs', level, 'f1t-freeari', '2',
    '10', seed, laps], { env: { ...process.env, F1TEAMS: '1', ROT: String(rot) }, encoding: 'utf8',
  maxBuffer: 1 << 26 });
  const line = (run.stdout || '').split('\n').find((text) => text.startsWith('TEAMLAPS '));
  if (!line) { console.log('rotation', rot, 'no result', (run.stderr || '').slice(0, 200)); continue; }
  for (const entry of JSON.parse(line.slice(9))) {
    (all[entry.team] ||= []).push(...entry.laps.slice(1));
  }
}
const flat = Object.values(all).flat().sort((a, b) => a - b);
const median = flat[Math.floor(flat.length / 2)];
const rows = Object.entries(all).map(([team, times]) => {
  const clean = times.filter((time) => time < median * 1.15);
  const mean = clean.reduce((sum, time) => sum + time, 0) / clean.length;
  const sd = Math.sqrt(clean.reduce((sum, time) => sum + (time - mean) ** 2, 0) / (clean.length - 1));
  return { team, laps: clean.length, mean, ci: 1.96 * sd / Math.sqrt(clean.length) };
}).sort((a, b) => a.mean - b.mean);
const best = rows[0].mean;
for (const row of rows) {
  console.log(`${level} ${row.team.padEnd(14)} ${row.mean.toFixed(3)} s  +${((row.mean / best - 1) * 100).toFixed(2)} %  (${row.laps} clean laps, 95% CI +-${row.ci.toFixed(3)} s = +-${(row.ci / best * 100).toFixed(2)} %)`);
}
console.log(`${level} spread first to last ${((rows[rows.length - 1].mean / best - 1) * 100).toFixed(2)} %`);
