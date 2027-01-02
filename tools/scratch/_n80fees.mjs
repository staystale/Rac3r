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

// THE CAP QUESTION: a bust's fine against what the cheapest cars would sell for (an impounded car
// whose fine is over its sale value: what a cap at the sale value would forgive)
const { bustFineAt } = await import('../../src/story/runcosts.ts');
const { offerFor } = await import('../../src/story/sell.ts');
const { ROSTER } = await import('../../src/cars.ts');
for (const rep of [0, 300, 1000]) {
  console.log('rep', rep, 'bust fines by stars', [1, 2, 3].map((stars) => bustFineAt(stars, rep))
    .join(' / '));
}
const sales = [];
for (const row of ROSTER) {
  const levels = stockLevels(row.id);
  if (!levels || row.id.includes('#')) continue;
  for (const condition of ['tired', 'good']) {
    const offer = offerFor({ id: 'x', carId: row.id, condition, levels });
    if (offer > 0) sales.push([offer, row.id, condition]);
  }
}
sales.sort((one, two) => one[0] - two[0]);
const at = (share) => sales[Math.floor(sales.length * share)];
console.log('sale offers (stock levels), cars x conditions:', sales.length, '| cheapest 5:',
  sales.slice(0, 5).map((each) => each[0] + ' ' + each[1] + '/' + each[2]).join(', '),
  '| 10th percentile', at(0.1)[0], 'median', at(0.5)[0]);
