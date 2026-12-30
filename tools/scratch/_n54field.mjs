// _n54field.mjs <level> <car> [seeds 6] [n 12] - a field of n mixed ranks (rookie .. expert) 3 laps, per seed, switch off then on:
// touches (contact events), big hits, spins, well off, put-backs, field seconds off the road. Needs CAREERRAMP etc. in the env.
import { spawnSync } from 'node:child_process';
const [level, car, seedsArg = '6', nArg = '12'] = process.argv.slice(2);
const sums = {};
for (const mode of ['off', 'on']) for (let seed = 1; seed <= +seedsArg; seed++) {
  const env = { ...process.env, CAREERRAMP: '1', LOWSTAY: '1', ROLLEDIT: '1', FIELDBLEND: '1', ALLBLEND: '1', EVENPACE: '1',
    CORNERPACE: '1', ROLLSENSE: '1', RANKMIX: '0.45,0.85,1,1.45,1.85', DMG: '1', ...(mode === 'on' ? { LINKEDBENDS: '1' } : {}) };
  const out = spawnSync('node', ['tools/aifieldcheck.mjs', level, car, '2', nArg, String(seed), '3'], { env, encoding: 'utf8', maxBuffer: 1e8 }).stdout;
  const head = /contact ([\d.]+) s in (\d+) events .*PASSES (\d+).*INCIDENTS (\d+) (\{[^}]*\})/.exec(out);
  if (!head) { console.log(mode, seed, 'NO RESULT', out.slice(-200)); continue; }
  const inc = JSON.parse(head[5]), s = (sums[mode] ??= { touches: 0, contactS: 0, off: 0, spin: 0, hit: 0, reset: 0, passes: 0, n: 0, offS: 0 });
  s.touches += +head[2]; s.contactS += +head[1]; s.off += inc.off; s.spin += inc.spin; s.hit += inc.hit; s.reset += inc.reset; s.passes += +head[3]; s.n++;
  for (const m of out.matchAll(/\| off ([\d.]+) s/g)) s.offS += +m[1];
  console.log(level, mode, 'seed', seed, 'touches', head[2], 'spins', inc.spin, 'well off', inc.off, 'big hits', inc.hit, 'put-backs', inc.reset);
}
for (const [mode, s] of Object.entries(sums)) console.log('TOTAL', level, mode, 'per race: touches', (s.touches / s.n).toFixed(1), 'spins', (s.spin / s.n).toFixed(1), 'well off', (s.off / s.n).toFixed(1), 'big hits', (s.hit / s.n).toFixed(1), 'put-backs', (s.reset / s.n).toFixed(1), 'passes', (s.passes / s.n).toFixed(0), 'off-road field s', (s.offS / s.n).toFixed(0));
