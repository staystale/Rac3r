// n32-ranks.mjs - WHO IS ON EVERY EVENT'S GRID BY REP (?statlimits): the ranks of its field, how
// many cars are at stock, the levels over stock by rank, builds over the limit or out of the class;
// then the street races' (STREETS=1 only those).
//   node tools/scratch/n32-ranks.mjs [REPS]
import { LINK_NAMES } from './n28-link.mjs';
for (const name of [...LINK_NAMES, 'inclass', 'earlyevents', 'mixrounds', 'fieldblend', 'allblend', 'clearcards', 'clearlimits', 'statlimits']) process.env[name.toUpperCase()] = '1';
const { FIX } = await import('../../src/core/fixes.ts');
if (!FIX.statlimits) { console.log('statlimits is off'); process.exit(1); }
const { EVENTS, poolOf, limitOf } = await import('../../src/story/events.ts');
const { stockLevels } = await import('../../src/carlevels.ts');
const { roadIdOf } = await import('../../src/raceversions.ts');
const { frontOf } = await import('../../src/story/frontrunners.ts');
const { frontLevelsFor, carsByDriver, carRangeOf } = await import('../../src/game/aiupgrades.ts');
const { uniqueModels } = await import('../../src/game/gridlook.ts');
const { dealSeedOf } = await import('../../src/story/eventrun.ts');
const { withGradedCars, blendOfField, blendStreet, streetRanks } = await import('../../src/story/fieldblend.ts');
const { CAR_CLASSES, classLabel, canBeRival, racingClassOf } = await import('../../src/carclass.ts');
const { bandKeyOf } = await import('../../src/story/eventladder.ts');
const { rampTune } = await import('../../src/story/careerramp.ts');
const { paceFigure, partsWorth, groundOf } = await import('../../src/story/carpace.ts');
const { specAt } = await import('../../src/seriesspec.ts');
const { lcg } = await import('../../src/core/random.ts');
const REPS = (process.argv[2] || '5,50,100,190,259').split(',').map(Number), SEASONS = 4;
const STATS = ['engine', 'body', 'suspension', 'drivetrain'], RANKS = ['ROOKIE', 'AMATEUR', 'SEMI-PRO', 'PRO', 'VETERAN', 'EXPERT'];
const mean = (list) => list.reduce((sum, each) => sum + each, 0) / (list.length || 1), middle = (list) => list.slice().sort((one, two) => one - two)[list.length >> 1];
function deal(pool, many, seed) { const rnd = lcg(seed >>> 0), out = []; while (out.length < many) { const deck = pool.slice(); for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; } out.push(...deck); } return out.slice(0, many); }
const rivalsOf = (pool) => (pool.filter(canBeRival).length ? pool.filter(canBeRival) : pool);
const figureOf = (id, levels, ground) => paceFigure(id, specAt(id, levels)?.kwPerTonne ?? 0, ground) * partsWorth(id, levels, ground);
/** The cars of a field: each one's rank, steps over stock and figure. */
function carsOf(front, entries, ranks, seed, ground) {
  return entries.map((entry, i) => {
    const id = roadIdOf(entry), stock = stockLevels(id), levels = stock && (frontLevelsFor(front, id, seed, i) ?? stock);
    return stock && { id, levels, rank: ranks[i], ups: STATS.map((stat) => levels[stat] - stock[stat]), figure: figureOf(id, levels, ground), drive: specAt(id, levels)?.drive !== specAt(id, stock)?.drive };
  }).filter(Boolean);
}
const stockShare = (cars) => (mean(cars.map((car) => (car.ups.some((up) => up > 0) ? 0 : 1))) * 100).toFixed(0) + '%';
const byRank = (cars) => RANKS.map((rank) => { const own = cars.filter((car) => car.rank === rank); return own.length ? rank + ' ' + own.length + ' cars, stock ' + stockShare(own) + ', ' + STATS.map((unused, at) => mean(own.map((car) => car.ups[at])).toFixed(1)).join('/') : ''; }).filter(Boolean).join(' | ');
const rankCount = (ranks) => RANKS.map((rank) => ranks.filter((each) => each === rank).length).slice(0, 4).join('/') + (ranks.some((rank) => RANKS.indexOf(rank) > 3) ? '+' + ranks.filter((rank) => RANKS.indexOf(rank) > 3).length : '');
if (process.env.NORANKCARS) { const { RANK_CARS } = await import('../../src/story/rankcars.ts'); for (const rank of Object.keys(RANK_CARS)) delete RANK_CARS[rank]; }
let over = 0, out = 0, wheels = 0;
if (!process.env.STREETS) {
  const all = Object.fromEntries(REPS.map((rep) => [rep, []])), odd = Object.fromEntries(REPS.map((rep) => [rep, []])), folk = Object.fromEntries(REPS.map((rep) => [rep, []]));
  console.log('ROOKIE/AMATEUR/SEMI-PRO/PRO (+above) of the first round at rep ' + REPS.join(', ') + ' (- not open)');
  for (const event of EVENTS.filter((each) => !each.coming && each.rivals).sort((one, two) => one.rep - two.rep)) {
    const limit = limitOf(event), ground = groundOf(event), cells = [];
    for (const rep of REPS) {
      if (event.rep > rep) { cells.push('-'); continue; }
      let first = '', mine = [];
      for (let nth = 0; nth < SEASONS; nth++) {
        const seed = dealSeedOf(event.id, 1 + nth, nth % event.venues.length);
        let front = frontOf(event, 1 + nth, undefined, rep);
        const blend = blendOfField(event, rep, seed, front.slots), ranks = blend.map((each) => each.rank);
        front = withGradedCars(event, front, blend, rep);
        const pool = rivalsOf(front.pool ?? poolOf(event)), quick = front.quick.filter(canBeRival), dealt = deal(pool, event.rivals, seed);
        front.slots.forEach((slot, order) => { if (quick.length && slot < event.rivals) dealt[slot] = quick[front.pick[order] % quick.length]; });
        const cars = carsOf(front, carsByDriver(uniqueModels(dealt, pool, front.slots), front), ranks, seed, ground);
        if (!nth) first = rankCount(ranks);
        for (const each of [1, 2, 3].slice(0, event.rivals >= 6 ? 3 : 0)) if (!ranks.some((rank) => RANKS.indexOf(rank) === each)) { odd[rep].push(event.id + ' no ' + RANKS[each]); }
        mine.push(...cars);
        for (const car of cars) {
          if (limit && STATS.some((stat) => car.levels[stat] > limit[stat])) over++;
          const own = racingClassOf(car.id, car.levels);
          if (event.bands.length && !event.roadCars && !(own && event.bands.includes(bandKeyOf(own)))) { out++; const base = racingClassOf(car.id, stockLevels(car.id)); console.log('OUT ' + event.id + ' rep ' + rep + ' ' + car.rank + ' ' + car.id + ' ' + STATS.map((stat) => car.levels[stat]).join('/') + ' is ' + (own ? bandKeyOf(own) : 'none') + ', at stock ' + (base ? bandKeyOf(base) : 'none') + ', event ' + event.bands.join('+')); }
          if (car.drive) wheels++;
        }
      }
      (event.roadCars ? folk : all)[rep].push(...mine);
      cells.push(first + ' ' + stockShare(mine) + (rep === REPS.at(-1) ? ' x' + (Math.max(...mine.map((car) => car.figure)) / Math.min(...mine.map((car) => car.figure))).toFixed(2) + ' ups ' + STATS.map((unused, at) => mean(mine.map((car) => car.ups[at])).toFixed(1)).join('/') : ''));
    }
    console.log('EVENT ' + event.rep + ' ' + event.id + ' (' + event.rivals + (event.roadCars ? ', folk' : '') + ') | ' + cells.join(' | '));
  }
  for (const rep of REPS) console.log('REP ' + rep + ' at stock ' + stockShare(all[rep]) + ' of ' + all[rep].length + ' | ' + byRank(all[rep]) + (folk[rep].length ? ' || FOLK at stock ' + stockShare(folk[rep]) + ' figure ' + mean(folk[rep].map((car) => car.figure)).toFixed(1) + ' | ' + byRank(folk[rep]) : ''));
  for (const rep of REPS) console.log('SPREAD rep ' + rep + ' fields of 6+ short of a rank (of 4 seasons each):', odd[rep].length, [...new Set(odd[rep])].slice(0, 12).join(', '));
  console.log('OVER A LIMIT', over, 'OUT OF CLASS', out, 'OTHER DRIVEN WHEELS', wheels);
}
over = out = wheels = 0;
const kinds = CAR_CLASSES.filter((one) => one.family === 'road');
for (const rep of [...REPS, 600, 1000]) {
  const cars = [], lows = [], tops = [], backs = [], limits = [], words = [];
  for (const each of kinds) {
    const mates = [...each.cars, ...(each.builds || [])], base = middle(rivalsOf(mates).map((entry) => figureOf(roadIdOf(entry), stockLevels(roadIdOf(entry)), 'tarmac')));
    const free = { slots: [], quick: [], pick: [], engine: 10, body: 10, restEngine: 10, restBody: 10, suspension: 10, drivetrain: 10, bands: [bandKeyOf(each)], ground: 'tarmac' };
    limits.push(middle(rivalsOf(mates).map((entry) => carRangeOf(free, entry)?.[1]).filter(Boolean)) / base);
    for (const [seed, rivals] of [[3, 3], [11, 8], [23, 14]]) {
      const race = { key: seed, rivals, rampRep: rep, tune: rampTune(2, rep, seed) }, { front } = blendStreet(race, 2, mates, bandKeyOf(each)), ranks = streetRanks(race);
      const own = carsOf(front, carsByDriver(deal(rivalsOf(front.pool), rivals, seed), front), ranks, seed, 'tarmac');
      if (rivals === 8 && !words.length) words.push(rankCount(ranks));
      tops.push(Math.max(...own.map((car) => car.figure)) / base); backs.push(Math.min(...own.map((car) => car.figure)) / base); lows.push(mean(own.map((car) => car.figure)) / base);
      for (const car of own) { if (racingClassOf(car.id, car.levels) !== each) { out++; if (out < 4) console.log('OUT', classLabel(each), car.id, JSON.stringify(car.levels)); } if (car.drive) wheels++; }
      cars.push(...own);
    }
  }
  console.log('STREET rep ' + rep + ' field of 8 ' + words[0] + ' | at stock ' + stockShare(cars) + ' | figure x middle stock: back ' + mean(backs).toFixed(2) + ' mean ' + mean(lows).toFixed(2) + ' front ' + mean(tops).toFixed(2) + ', a car at 10 in all in its class ' + mean(limits).toFixed(2) + ' | ups ' + STATS.map((unused, at) => mean(cars.map((car) => car.ups[at])).toFixed(1)).join('/') + ' | ' + byRank(cars));
}
// a normally upgraded car of yours against them: all four parts so many levels over stock, held in
// its class; and the owner's two. Lap time by the figure's worth (-0.096), + = you are quicker
{
  const { heldInClass } = await import('../../src/game/aiupgrades.ts'), PACE = 0.096;
  const raised = (id, by) => { const levels = { ...stockLevels(id) }; for (const stat of STATS) levels[stat] = Math.min(10, levels[stat] + by); return heldInClass(id, levels); };
  const versus = (each, id, levels, rep) => { const mates = [...each.cars, ...(each.builds || [])], mine = figureOf(id, levels, 'tarmac'), out = [];
    for (const [seed, rivals] of [[3, 8], [11, 8], [23, 8], [42, 8]]) { const { front } = blendStreet({ key: seed, rivals, rampRep: rep, tune: rampTune(2, rep, seed) }, 2, mates, bandKeyOf(each)), figures = carsOf(front, carsByDriver(deal(rivalsOf(front.pool), rivals, seed), front), [], seed, 'tarmac').map((car) => car.figure).sort((one, two) => one - two); out.push([figures[0], mean(figures), figures.at(-1)].map((one) => ((one / mine) ** -PACE - 1) * 100)); }
    return [0, 1, 2].map((at) => mean(out.map((one) => one[at]))); };
  const show = (list) => ['last', 'mean', 'front'].map((word, at) => word + ' ' + (mean(list.map((one) => one[at])) >= 0 ? '+' : '') + mean(list.map((one) => one[at])).toFixed(1) + '%').join(', ');
  for (const [rep, by] of [[50, 1], [190, 2], [400, 3]]) {
    const all = kinds.map((each) => { const pool = rivalsOf([...each.cars, ...(each.builds || [])]).map(roadIdOf).filter(stockLevels).sort((one, two) => figureOf(one, stockLevels(one), 'tarmac') - figureOf(two, stockLevels(two), 'tarmac')), id = pool[pool.length >> 1]; return id && [versus(each, id, raised(id, 0), rep), versus(each, id, raised(id, by), rep)]; }).filter(Boolean);
    console.log('YOU rep ' + rep + ' | the class\'s middle car, mean of ' + all.length + ' classes: at stock: ' + show(all.map((one) => one[0])) + ' | all four +' + by + ': ' + show(all.map((one) => one[1])));
    for (const [id, given] of [['coarsa-c', [4, 4, 4, 5, 5]], ['fjord-kar', [6, 4, 6, 5, 6]]]) { const levels = Object.fromEntries([...STATS, 'quality'].map((stat, at) => [stat, given[at]])), own = racingClassOf(id, levels); console.log('YOU rep ' + rep + ' | ' + id + ' ' + given.slice(0, 4).join('/') + ' in ' + classLabel(own) + ': ' + show([versus(own, id, levels, rep)])); }
  }
}
console.log('STREETS OUT OF CLASS', out, 'OTHER DRIVEN WHEELS', wheels);
