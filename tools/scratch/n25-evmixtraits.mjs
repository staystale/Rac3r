// n25-evmixtraits.mjs: an event's field traits at rep 100, plain ramp vs with the mix dealt (?eventmix); CAREERRAMP=1 node ...
import { EVENTS } from '../../src/story/events.ts';
import { dealSeedOf } from '../../src/story/eventrun.ts';
import { rampTune } from '../../src/story/careerramp.ts';
import { kindDialsOfField, kindsOfField } from '../../src/story/eventmix.ts';
import { aiTraits } from '../../src/ai/traits.ts';
const diff = 2, keys = ['skill', 'pace', 'aggression', 'risk', 'defence', 'mistake'];
const row = (label, tune, n, seed) => { const ds = Array.from({ length: n }, (_, i) => aiTraits(diff, i, n, seed, tune));
  console.log(label.padEnd(26) + keys.map((k) => { const v = ds.map((d) => d[k]); return k + ' ' + (v.reduce((a, b) => a + b, 0) / n).toFixed(3) + ' [' + Math.min(...v).toFixed(2) + '-' + Math.max(...v).toFixed(2) + ']'; }).join(' | ')); };
for (const id of ['banger-bash', 'mud-monday', 'squalls-sprint', 'folk-friday', 'cheap-hatch-cup']) {
  const e = EVENTS.find((x) => x.id === id), seed = dealSeedOf(id, 0, 0), t = rampTune(diff, 100, seed);
  console.log(id, JSON.stringify(e.mix), 'kinds', kindsOfField(e.mix, e.rivals, seed).map((k) => k[0]).join(''));
  row('  rep100 plain', t, e.rivals, seed); row('  rep100 + mix', { ...t, kinds: kindDialsOfField(e.mix, e.rivals, seed) }, e.rivals, seed);
}
