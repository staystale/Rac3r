// n32-grid.mjs - THE GRID OF EVERY EVENT, SLOT BY SLOT (?statlimits): who starts where, by rank,
// point on the climb and levels over stock E/B/S/D; as dealt, and with the rivals lined up by how
// good they are where the code has that rule (story/gridplace.ts rivalLine).
//   node tools/scratch/n32-grid.mjs [REPS] [EVENTS]
import { LINK_NAMES } from './n28-link.mjs';
for (const name of [...LINK_NAMES, 'inclass', 'earlyevents', 'mixrounds', 'fieldblend', 'allblend', 'clearcards', 'clearlimits', 'statlimits']) process.env[name.toUpperCase()] = '1';
const { EVENTS, poolOf } = await import('../../src/story/events.ts');
const { stockLevels } = await import('../../src/carlevels.ts');
const { roadIdOf } = await import('../../src/raceversions.ts');
const { frontOf } = await import('../../src/story/frontrunners.ts');
const { frontLevelsFor, carsByDriver } = await import('../../src/game/aiupgrades.ts');
const { uniqueModels } = await import('../../src/game/gridlook.ts');
const { dealSeedOf } = await import('../../src/story/eventrun.ts');
const { withGradedCars, blendOfField } = await import('../../src/story/fieldblend.ts');
const { startSlotByRep, rivalLine } = await import('../../src/story/gridplace.ts');
const { canBeRival } = await import('../../src/carclass.ts');
const { lcg } = await import('../../src/core/random.ts');
const REPS = (process.argv[2] || '5,50,100,190,259').split(',').map(Number), ONLY = process.argv[3]?.split(',');
const STATS = ['engine', 'body', 'suspension', 'drivetrain'];
const mean = (list) => (list.length ? list.reduce((sum, each) => sum + each, 0) / list.length : NaN);
function deal(pool, many, seed) { const rnd = lcg(seed >>> 0), out = []; while (out.length < many) { const deck = pool.slice(); for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; } out.push(...deck); } return out.slice(0, many); }
const thirds = {};
for (const event of EVENTS.filter((each) => !each.coming && each.rivals && each.kind !== 'hill' && each.kind !== 'rally' && (!ONLY || ONLY.includes(each.id))).sort((one, two) => one.rep - two.rep)) for (const rep of REPS) {
  if (event.rep > rep) continue;
  for (let nth = 0; nth < 4; nth++) {
    const seed = dealSeedOf(event.id, 1 + nth, 0), slot = startSlotByRep(event.ladder ? 'ladder' : 'lower', rep, event.rivals, seed, event.rep);
    let front = frontOf(event, 1 + nth, slot, rep);
    const blend = blendOfField(event, rep, seed, front.slots);
    front = withGradedCars(event, front, blend, rep);
    const whole = front.pool ?? poolOf(event), pool = whole.filter(canBeRival).length ? whole.filter(canBeRival) : whole, quick = front.quick.filter(canBeRival), dealt = deal(pool, event.rivals, seed);
    front.slots.forEach((at, order) => { if (quick.length && at < event.rivals) dealt[at] = quick[front.pick[order] % quick.length]; });
    const ids = carsByDriver(uniqueModels(dealt, pool, front.slots), front);
    const head = blend.map((each) => each.rank);
    for (const [name, line] of [['dealt', blend.map((unused, i) => i)], ...(rivalLine ? [['line', rivalLine(blend.map(({ point }) => point), seed)]] : [])]) {
      const cells = Array(event.rivals + 1).fill('YOU');
      line.forEach((place, i) => {
        const id = roadIdOf(ids[i]), stock = stockLevels(id), levels = stock && (frontLevelsFor(front, id, seed, i) ?? stock), at = place < slot ? place : place + 1;
        cells[at] = head[i][0] + blend[i].point.toFixed(2).replace(/^0/, '') + (stock ? ' ' + STATS.map((stat) => levels[stat] - stock[stat]).join('') : '');
        const key = name + ' rep ' + rep, third = Math.min(2, Math.floor(at / (event.rivals + 1) * 3));
        ((thirds[key] ||= [[], [], [], []])[third]).push(blend[i].point);
        if (head[i] === 'PRO' || (front.slots[0] === i)) thirds[key][3].push(at / event.rivals);
      });
      if (!nth) console.log('GRID ' + name + ' ' + event.id + ' rep ' + rep + ' | ' + cells.join(' | '));
    }
  }
}
for (const [key, [first, middle, last, best]] of Object.entries(thirds).sort()) console.log('MEAN point of the grid\'s front / middle / back third, ' + key + ': ' + [first, middle, last].map((each) => mean(each).toFixed(2)).join(' / ') + ' | the best drivers start at (0 pole, 1 last) ' + mean(best).toFixed(2));
