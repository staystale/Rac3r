// n25-evtraits.mjs: the traits an event's field is dealt (node only). CAREERRAMP=1 node tools/scratch/n25-evtraits.mjs [diff=2]
import { EVENTS } from '../../src/story/events.ts';
import { dealSeedOf } from '../../src/story/eventrun.ts';
import { rampTune } from '../../src/story/careerramp.ts';
import { tuneOf } from '../../src/ai/tune.ts';
import { aiTraits } from '../../src/ai/traits.ts';
const diff = +(process.argv[2] ?? 2);
const keys = ['skill', 'pace', 'aggression', 'risk', 'defence', 'mistake'];
const sum = (id, label, tune, n, seed) => {
  const ds = Array.from({ length: n }, (_, i) => aiTraits(diff, i, n, seed, tune));
  const cell = (k) => { const v = ds.map((d) => d[k]); const m = v.reduce((a, b) => a + b, 0) / n; return `${m.toFixed(3)} [${Math.min(...v).toFixed(3)}-${Math.max(...v).toFixed(3)}]`; };
  console.log(`${id.padEnd(15)} ${label.padEnd(10)} ` + keys.map((k) => k + ' ' + cell(k)).join(' | '));
};
for (const id of ['banger-bash', 'mud-monday', 'squalls-sprint', 'folk-friday', 'cheap-hatch-cup']) {
  const e = EVENTS.find((x) => x.id === id), seed = dealSeedOf(id, 0, 0);
  for (const rep of [0, 100, 300, 1000]) sum(id, 'rep ' + rep, rampTune(diff, rep, seed), e.rivals, seed);
  sum(id, 'full d' + diff, tuneOf(diff), e.rivals, seed);
  sum(id, 'full d4', tuneOf(4), e.rivals, seed);
}
