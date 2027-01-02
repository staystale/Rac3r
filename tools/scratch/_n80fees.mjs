// _n80fees.mjs - the money scale a track day price would sit in: the entry fees of the events and
// the prizes at some reps, the repair bill of a wrecked stock car. node tools/scratch/_n80fees.mjs
import { EVENTS, eventMoney } from '../../src/story/events.ts';
import { repairCost } from '../../src/story/repairbill.ts';
import { stockLevels } from '../../src/carlevels.ts';
import { LEVELS } from '../../src/world/levels/index.ts';
import { LAP_METRES } from '../../src/world/levels/laplengths.ts';

const list = (values) => values.sort((one, two) => one - two);
for (const rep of [0, 100, 300, 600, 1000]) {
  const fees = list(EVENTS.filter((each) => !each.coming && each.rep <= rep)
    .map((each) => eventMoney(each, rep).fee).filter((fee) => fee > 0));
  const prizes = list(EVENTS.filter((each) => !each.coming && each.rep <= rep)
    .map((each) => eventMoney(each, rep).pay?.ladder[0] ?? 0).filter((pay) => pay > 0));
  console.log('rep', rep, 'events open', fees.length, '| fee min', fees[0], 'median',
    fees[fees.length >> 1], 'max', fees[fees.length - 1], '| first prize median',
    prizes[prizes.length >> 1], 'max', prizes[prizes.length - 1]);
}
for (const id of ['hatch-fwd', 'saloon-rwd', 'nissun-gtarr']) {
  const stock = stockLevels(id);
  if (stock) console.log(id, 'stock car wrecked (all parts hurt 100%):', repairCost(id, stock,
    [1, 1, 1, 1]), '| half:', repairCost(id, stock, [0.5, 0.5, 0.5, 0.5]));
}
const laps = Object.values(LAP_METRES).filter((metres) => metres > 0).sort((one, two) => one - two);
console.log('tracks with a lap length', laps.length, 'shortest', Math.round(laps[0]), 'median',
  Math.round(laps[laps.length >> 1]), 'longest', Math.round(laps[laps.length - 1]),
  '| levels', LEVELS.length);
