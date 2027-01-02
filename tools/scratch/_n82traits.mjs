// _n82traits.mjs - the traits each RACER BEHAVIOUR kind gives (mean over 11 drivers, 20 seeds), node only.
//   LINK=ai node --import ./tools/lib/linkflags.mjs tools/scratch/_n82traits.mjs [diff]
import { aiTraits } from '../../src/ai/traits.ts';
import { tuneOf } from '../../src/ai/tune.ts';
import { KIND_DIALS } from '../../src/story/eventmix.ts';
const diff = +(process.argv[2] ?? 2), N = 11, SEEDS = 20;
const keys = ['skill', 'risk', 'mistake', 'aggression', 'defence', 'pace', 'kBrake', 'wander'];
const mean = (l) => l.reduce((a, b) => a + b, 0) / l.length;
const rows = {};
for (const kind of ['TODAYS', ...Object.keys(KIND_DIALS)]) {
  const base = tuneOf(diff), tune = kind === 'TODAYS' ? base : { ...base, kinds: Array(N).fill(KIND_DIALS[kind]) };
  rows[kind] = Object.fromEntries(keys.map((k) => [k, mean(Array.from({ length: SEEDS * N }, (u, n) =>
    aiTraits(diff, n % N, N, 1 + Math.floor(n / N), tune)[k] ?? 0))]));
}
console.log('kind'.padEnd(11) + keys.map((k) => k.padStart(10)).join(''));
for (const [kind, r] of Object.entries(rows)) console.log(kind.padEnd(11) + keys.map((k) => r[k].toFixed(3).padStart(10)).join(''));
