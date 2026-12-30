// _n54race.mjs <level> <car> <seeds> <laps> [n 12] - whole races (aifieldcheck, full contact, damage): per rank the mean race time, mean lap and
// the spread of the mean lap across the cars of the rank; for the field touches, spins, well off, hits, put-backs, passes. One block a mode:
// MODE env label; the switches (LINKEDBENDS, LINK) come from the environment. Prints json lines per seed and a TOTAL.
import { spawnSync } from 'node:child_process';
const [level, car, seedsArg, lapsArg = '5', nArg = '12'] = process.argv.slice(2);
const ALONG = [0.2, 0.72, 0.85, 1, 1.45, 1.85], NAMES = ['ROOKIE', 'AMATEUR', 'SEMI-PRO', 'PRO', 'VETERAN', 'EXPERT'];
const seeds = seedsArg.split(',').map(Number), tot = { touch: 0, spin: 0, off: 0, hit: 0, reset: 0, passes: 0, races: 0, contactS: 0 };
const byRank = {}; for (const name of NAMES) byRank[name] = { time: [], lap: [], done: [] };
for (const seed of seeds) {
  const env = { ...process.env, DMG: '1', RANKMIX: ALONG.join(',') };
  delete env.RANKSTOP;
  const out = spawnSync('node', ['tools/aifieldcheck.mjs', level, car, '2', nArg, String(seed), lapsArg], { env, encoding: 'utf8', maxBuffer: 1e8 }).stdout;
  const head = /contact ([\d.]+) s in (\d+) events .*PASSES (\d+).*INCIDENTS (\d+) (\{[^}]*\})/.exec(out);
  if (!head) { console.log('seed', seed, 'NO RESULT'); continue; }
  const inc = JSON.parse(head[5]);
  tot.touch += +head[2]; tot.contactS += +head[1]; tot.passes += +head[3]; tot.spin += inc.spin; tot.off += inc.off; tot.hit += inc.hit; tot.reset += inc.reset; tot.races++;
  for (const line of out.split('\n')) {
    const m = /along ([\d.]+) .*laps (\d+) \[([^\]]*)\].*done ([\d.]+)/.exec(line);
    if (!m) continue;
    const rank = NAMES[ALONG.indexOf(+m[1])]; if (!rank) continue;
    const laps = m[3].split(',').map(Number).filter(Number.isFinite);
    if (+m[2] >= +lapsArg) { byRank[rank].time.push(laps.reduce((a, b) => a + b, 0)); byRank[rank].lap.push(laps.reduce((a, b) => a + b, 0) / laps.length); }
    byRank[rank].done.push(+m[4]);
  }
  console.log('seed', seed, 'touches', head[2], 'spins', inc.spin, 'off', inc.off, 'hits', inc.hit, 'put-backs', inc.reset, 'passes', head[3]);
}
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN), sd = (a) => (a.length ? Math.sqrt(mean(a.map((x) => (x - mean(a)) ** 2))) : NaN);
const f = (x, d = 2) => (Number.isFinite(x) ? x.toFixed(d) : '-');
console.log('TOTAL', level, 'per race: touches', f(tot.touch / tot.races, 1), 'spins', f(tot.spin / tot.races, 1), 'off', f(tot.off / tot.races, 1), 'big hits', f(tot.hit / tot.races, 1), 'put-backs', f(tot.reset / tot.races, 1), 'passes', f(tot.passes / tot.races, 1), 'contact s', f(tot.contactS / tot.races, 1));
for (const name of NAMES) { const r = byRank[name]; console.log('  ', name.padEnd(9), 'finished', r.time.length, '| race s', f(mean(r.time)), 'sd', f(sd(r.time)), '| lap', f(mean(r.lap)), '| mean done', f(mean(r.done))); }
