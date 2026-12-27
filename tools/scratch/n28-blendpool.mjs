// n28-blendpool.mjs - AN EVENT'S CARS FOR THE BLEND: each model of the pool at its stock levels and
// at the event's limit (kW per tonne), who is a front runner now, and whether at the limit it is
// still a car of the event's bracket.
//   node tools/scratch/n28-blendpool.mjs EVENT[,EVENT] [REP]
import { LINK_NAMES } from './n28-link.mjs';
for (const name of LINK_NAMES) process.env[name.toUpperCase()] = '1';
const { EVENTS, poolOf, kwPerTonneOf, specOf, limitOf, fitsEvent, fitsBracket } = await import('../../src/story/events.ts');
const { frontOf } = await import('../../src/story/frontrunners.ts');
const { stockLevels } = await import('../../src/carlevels.ts');
const { roadIdOf } = await import('../../src/raceversions.ts');
const { specAt } = await import('../../src/seriesspec.ts');
const { canBeRival } = await import('../../src/carclass.ts');
const { frontStepsAt } = await import('../../src/story/rivalmix2.ts');
const [events, rep = '102'] = process.argv.slice(2);
const MINE = { 'fjord-kar': { engine: 6, body: 4, suspension: 6, drivetrain: 5, quality: 6 }, 'coarsa-c': { engine: 4, body: 4, suspension: 4, drivetrain: 5, quality: 5 } };
for (const id of events.split(',')) {
  const event = EVENTS.find((each) => each.id === id), spec = specOf(event), front = frontOf(event, 1, 1, +rep);
  console.log('EVENT', id, 'opens at rep', event.rep, 'licence', event.licence, 'rivals', event.rivals, 'bands', event.bands.join(' + '), 'limit', JSON.stringify(limitOf(event)), 'rule', JSON.stringify(spec), 'steps', frontStepsAt(+rep));
  for (const [car, levels] of Object.entries(MINE)) console.log('  his', car, JSON.stringify(levels), 'kW/t', specAt(car, levels)?.kwPerTonne?.toFixed(1), 'in bracket', fitsBracket(event, car, levels), 'may enter', fitsEvent(event, car, levels));
  const rows = poolOf(event).map((entry) => {
    const car = roadIdOf(entry), stock = stockLevels(car), top = stock && spec && { ...stock, engine: Math.max(stock.engine, spec.engine.top), body: Math.max(stock.body, spec.body.top) };
    return { entry, stock, kw: kwPerTonneOf(entry), max: top && specAt(car, top)?.kwPerTonne, isFront: front?.quick.includes(entry), isIn: top && fitsEvent(event, car, top), rival: canBeRival(entry) };
  }).sort((one, two) => (two.max ?? 0) - (one.max ?? 0));
  // every ENGINE / BODY build that may still enter: its kW per tonne
  const ladder = (row) => { const car = roadIdOf(row.entry), out = []; for (let engine = row.stock.engine; engine <= (spec?.engine.top ?? 10); engine++) for (const body of [row.stock.body, spec?.body.top ?? 10]) { const levels = { ...row.stock, engine, body: Math.max(row.stock.body, body) }; if (fitsEvent(event, car, levels)) out.push(engine + '/' + levels.body + ' ' + specAt(car, levels)?.kwPerTonne?.toFixed(0)); } return out.join(', '); };
  for (const row of rows) console.log('  ', row.isFront ? 'FRONT' : '     ', row.entry.padEnd(24), 'stock', row.stock ? Object.values(row.stock).join('/') : '-', 'kW/t', row.kw?.toFixed(1), 'at the limit', row.max?.toFixed(1), row.isIn ? 'in' : 'NOT IN THE EVENT AT THE LIMIT', row.rival ? '' : '(never a rival)', '|', row.stock ? ladder(row) : '');
}
