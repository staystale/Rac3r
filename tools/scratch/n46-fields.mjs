// n46-fields.mjs - SIX SEEDED FIELDS of an event (seasons 1-6, first round, at the event's rep), as
// game/grid.ts deals them: each rival's car, levels over stock (E B S D) and pace figure; per field
// the spread of lap times (best to worst, % of a lap) and how far the front runners stand from the
// rest. Same seeds with and without OWNLIMITS=1.
//   node tools/scratch/n46-fields.mjs EVENT,EVENT [REP]
import { LINK_NAMES } from './n28-link.mjs';
for (const name of [...LINK_NAMES, 'inclass', 'earlyevents', 'mixrounds', 'fieldblend', 'allblend', 'clearcards', 'clearlimits', 'statlimits', ...(process.env.OWNLIMITS ? ['onecard', 'ownlimits'] : [])]) process.env[name.toUpperCase()] = '1';
const { EVENTS, poolOf } = await import('../../src/story/events.ts');
const { stockLevels } = await import('../../src/carlevels.ts');
const { roadIdOf } = await import('../../src/raceversions.ts');
const { frontOf } = await import('../../src/story/frontrunners.ts');
const { frontLevelsFor, carsByDriver } = await import('../../src/game/aiupgrades.ts');
const { uniqueModels } = await import('../../src/game/gridlook.ts');
const { dealSeedOf } = await import('../../src/story/eventrun.ts');
const { withGradedCars, blendOfField } = await import('../../src/story/fieldblend.ts');
const { startSlotByRep } = await import('../../src/story/gridplace.ts');
const { canBeRival } = await import('../../src/carclass.ts');
const { groundOf, paceFigure, partsWorth } = await import('../../src/story/carpace.ts');
const { specAt } = await import('../../src/seriesspec.ts');
const { lcg } = await import('../../src/core/random.ts');
const STATS = ['engine', 'body', 'suspension', 'drivetrain'], WORTH = 0.096;
const mean = (list) => list.reduce((sum, each) => sum + each, 0) / (list.length || 1);
function deal(pool, many, seed) { const rnd = lcg(seed >>> 0), out = []; while (out.length < many) { const deck = pool.slice(); for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; } out.push(...deck); } return out.slice(0, many); }
const verbose = !process.env.QUIET;
let sumSpread = 0, fields = 0;
for (const id of process.argv[2].split(',')) {
  const event = EVENTS.find((each) => each.id === id), rep = Number(process.argv[3] ?? event.rep), ground = groundOf(event);
  let eventSpread = 0, eventFront = 0;
  const overs = [];
  for (let season = 1; season <= 6; season++) {
    const seed = dealSeedOf(event.id, season, 0), slot = startSlotByRep(event.ladder ? 'ladder' : 'lower', rep, event.rivals, seed, event.rep);
    let front = frontOf(event, season, slot, rep);
    const blend = blendOfField(event, rep, seed, front.slots);
    front = withGradedCars(event, front, blend, rep);
    const whole = front.pool ?? poolOf(event), pool = whole.filter(canBeRival).length ? whole.filter(canBeRival) : whole, quick = front.quick.filter(canBeRival), dealt = deal(pool, event.rivals, seed);
    front.slots.forEach((at, order) => { if (quick.length && at < event.rivals) dealt[at] = quick[front.pick[order] % quick.length]; });
    const ids = carsByDriver(uniqueModels(dealt, pool, front.slots), front);
    const rows = ids.map((entry, i) => {
      const car = roadIdOf(entry), stock = stockLevels(car), levels = stock && (frontLevelsFor(front, car, seed, i) ?? stock);
      const fig = paceFigure(car, specAt(car, levels).kwPerTonne, ground) * partsWorth(car, levels, ground);
      const raised = STATS.map((stat) => levels[stat] - stock[stat]);
      overs.push(...raised);
      return { car, over: raised.join(''), fig, rank: blend[i].rank, isFront: front.slots.includes(i) };
    });
    const best = Math.max(...rows.map((row) => row.fig)), lap = (row) => ((row.fig / best) ** -WORTH - 1) * 100;
    const spread = Math.max(...rows.map(lap)), frontMean = mean(rows.filter((row) => row.isFront).map(lap)), restMean = mean(rows.filter((row) => !row.isFront).map(lap));
    eventSpread += spread; eventFront += restMean - frontMean; sumSpread += spread; fields++;
    if (verbose) console.log(id, 'season', season, 'spread', spread.toFixed(1) + '%', 'rest behind front', (restMean - frontMean).toFixed(1) + '% |', rows.map((row) => (row.isFront ? '*' : '') + row.car + ' ' + row.over + ' ' + lap(row).toFixed(1)).join(', '));
  }
  console.log('LEVELS OVER STOCK per part, rivals of', id, 'mean', mean(overs).toFixed(2), 'most', Math.max(...overs));
  console.log('EVENT', id, 'rep', rep, 'mean spread best to worst', (eventSpread / 6).toFixed(2) + '%', 'mean rest behind the front runners', (eventFront / 6).toFixed(2) + '%');
}
