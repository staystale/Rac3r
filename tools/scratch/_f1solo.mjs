// _f1solo.mjs - the F1 teams ALONE (scratch): each team one car on the grid, the same driver (persona
// slot 0, same seed), N laps, mean of laps 2+. No contact, no traffic, no noise between cars: the
// difference is the car. node tools/scratch/_f1solo.mjs <level> [laps] [seed] [diff]
import { spawnSync } from 'node:child_process';
const [level = 'thruston', laps = '4', seed = '7', diff = '2'] = process.argv.slice(2);
const rows = [];
for (let rot = 0; rot < 10; rot++) {
  const run = spawnSync(process.execPath, ['tools/scratch/_f1field.mjs', level, 'f1t-freeari', diff,
    '1', seed, laps], { env: { ...process.env, F1TEAMS: '1', ROT: String(rot) }, encoding: 'utf8',
  maxBuffer: 1 << 26 });
  const line = (run.stdout || '').split('\n').find((text) => text.startsWith('TEAMLAPS '));
  if (!line) { console.log('rot', rot, 'no result', (run.stderr || '').slice(0, 300)); continue; }
  for (const entry of JSON.parse(line.slice(9))) {
    const times = entry.laps.slice(1);
    rows.push({ team: entry.team, mean: times.reduce((sum, time) => sum + time, 0) / times.length, laps: times.length });
  }
}
rows.sort((a, b) => a.mean - b.mean);
for (const row of rows) {
  console.log(`${level} ${row.team.padEnd(14)} ${row.mean.toFixed(3)} s  +${((row.mean / rows[0].mean - 1) * 100).toFixed(3)} %  (${row.laps} laps)`);
}
