// fd-stale.mjs - round 4: is src/carstats.ts stale? Measures every car now (tools/carstats.mjs, printed only) and
// prints gripG and brake100 stored against measured, with the % difference: node tools/scratch/fd-stale.mjs [id,id,...]
import { execFileSync } from 'node:child_process';
import { CAR_STATS } from '../../src/carstats.ts';
const ids = process.argv[2] ? process.argv[2].split(',') : Object.keys(CAR_STATS);
const out = execFileSync('node', ['tools/carstats.mjs', ids.join(',')], { encoding: 'utf8', maxBuffer: 1e8 });
const pct = (a, b) => ((b - a) / a * 100).toFixed(1);
for (const line of out.split('\n').filter(Boolean)) {
  const [id, ...rest] = line.trim().split(/\s+/), now = JSON.parse(rest.join(' ')), was = CAR_STATS[id];
  if (!was) continue;
  console.log(`${id.padEnd(14)} gripG ${was.gripG} -> ${now.gripG} (${pct(was.gripG, now.gripG)} %) | brake100 ${was.brake100} -> ${now.brake100} m (${pct(was.brake100, now.brake100)} %) | top ${was.topKph} -> ${now.topKph}`);
}
