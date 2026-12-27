// n30-facts.mjs - EVERY STORY FIELD, DEALT AND READ, NOT RACED: the drivers' pace, the builds' kW per
// tonne, the biggest hole between neighbours, what the class allows at most, and the same field with
// a front figure tried. Street races by class. As the game deals them (n28-race.mjs deal).
//   node tools/scratch/n30-facts.mjs [RULE,RULE]   RULE: x1.5 (times the pool's middle stock figure),
//     s0.6 (share of the strongest legal build), m1 (share of the models' middle legal build),
//     b1.5 (the more of x1.5 and m1); a g in front (gb1.5): the drivers graded evenly, six ranks
// (four processes share the events)
import { spawn } from 'node:child_process';
import { LINK_NAMES } from './n28-link.mjs';
for (const name of [...LINK_NAMES, 'inclass', 'earlyevents', 'mixrounds', 'fieldblend']) process.env[name.toUpperCase()] = '1';
const SHARE = process.env.SHARE, SHARES = 4;
if (SHARE === undefined) {
  await Promise.all(Array.from({ length: SHARES }, (unused, at) => new Promise((done) => {
    const child = spawn(process.execPath, process.argv.slice(1), { env: { ...process.env, SHARE: String(at) }, stdio: 'inherit' });
    child.on('exit', (code) => { console.log('SHARE', at, code ? 'FAILED ' + code : 'done'); done(); });
  })));
  process.exit(0);
}
const { EVENTS, poolOf, kwPerTonneOf, specOf, fitsEvent, bandClassesOf } = await import('../../src/story/events.ts');
const { bandKeyOf } = await import('../../src/story/eventladder.ts');
const { frontOf, frontClimbAt } = await import('../../src/story/frontrunners.ts');
const { frontLevelsFor, carsByDriver } = await import('../../src/game/aiupgrades.ts');
const { uniqueModels } = await import('../../src/game/gridlook.ts');
const { dealSeedOf, gridSlotOf } = await import('../../src/story/eventrun.ts');
const { startSlotByRep } = await import('../../src/story/gridplace.ts');
const { heatOf, rivalDialsOfField } = await import('../../src/story/rivalmix2.ts');
const { isBlended, blendStreet, withBlendCars, withGradedCars, blendWords, blendDials, blendOfField } = await import('../../src/story/fieldblend.ts');
const { strongestBuild } = await import('../../src/story/legalbuild.ts');
const { rampTune } = await import('../../src/story/careerramp.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const { stockLevels } = await import('../../src/carlevels.ts');
const { roadIdOf } = await import('../../src/raceversions.ts');
const { CAR_CLASSES, canBeRival, bandOfClass, classLabel, racingClassOf } = await import('../../src/carclass.ts');
const { careerPoint } = await import('../../src/story/repscale.ts');
const { specAt } = await import('../../src/seriesspec.ts');
const { lcg } = await import('../../src/core/random.ts');
const RULES = (process.argv[2] || '').split(',').filter(Boolean), DIFF = 2, POWER_LAP = 0.096;
const { paceFigure, groundOf } = await import('../../src/story/carpace.ts');
const middle = (list) => list.slice().sort((one, two) => one - two)[Math.floor(list.length / 2)] ?? NaN;
const mean = (list) => list.reduce((sum, each) => sum + each, 0) / list.length;
/** The biggest step between neighbours, % (and the whole spread). */
const holeOf = (list) => { const sorted = list.slice().sort((one, two) => two - one); return [Math.max(0, ...sorted.slice(1).map((each, i) => (sorted[i] / each - 1) * 100)), (sorted[0] / sorted.at(-1) - 1) * 100]; };
function deal(pool, many, seed) { const rnd = lcg(seed >>> 0), out = []; while (out.length < many) { const deck = pool.slice(); for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; } out.push(...deck); } return out.slice(0, many); }
/** The strongest legal build at most this strong (kW per tonne), or the weakest legal one over it. */
function buildFor(event, entry, most) {
  const id = roadIdOf(entry), stock = stockLevels(id), rule = specOf(event);
  if (!stock) return null;
  if (rule) return strongestBuild(id, stock, { bands: event.bands, engine: rule.engine.top, body: rule.body.top, most }) ?? null;
  let best = null, least = null;
  for (let engine = stock.engine; engine <= 10; engine++) for (let body = stock.body; body <= 10; body++) {
    const levels = { ...stock, engine, body };
    if (!fitsEvent(event, id, levels)) continue;
    const kwPerTonne = specAt(id, levels)?.kwPerTonne ?? 0;
    if (kwPerTonne <= most && kwPerTonne > (best?.kwPerTonne ?? 0)) best = { levels, kwPerTonne };
    if (kwPerTonne < (least?.kwPerTonne ?? Infinity)) least = { levels, kwPerTonne };
  }
  return best ?? least;
}
// THE SIX RANKS, even stretches of 0.45 to 1, and the graded field: the drivers behind the front
// runners stand evenly from the slowest to the quickest, both ends rising with the career
const RANKS = ['ROOKIE', 'AMATEUR', 'SEMI-PRO', 'PRO', 'VETERAN', 'EXPERT'];
const rankAt = (point) => RANKS[Math.min(5, Math.floor((point - 0.45) / 0.55 * 6 + 1e-9))];
// (rises: the weakest rank in a field goes up with the event's rep: 400 AMATEUR, 700 SEMI-PRO, 900 PRO)
function graded(event, rep, seed, fronts, rises) {
  const along = Math.min(1, careerPoint(rep) / 1000), low = rises ? 0.455 + 0.55 / 6 * [400, 700, 900].filter((each) => rep >= each).length : 0.45 + 0.1 * along, high = 0.9 + 0.07 * along, rnd = lcg((seed * 69621 + 17) >>> 0);
  const open = Array.from({ length: event.rivals }, (unused, i) => i).filter((i) => !fronts.includes(i));
  for (let i = open.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [open[i], open[j]] = [open[j], open[i]]; }
  const field = Array.from({ length: event.rivals }, () => ({ level: 'PROS', point: 1, manner: null }));
  open.forEach((place, i) => { field[place] = { level: 'LOCALS', point: open.length < 2 ? (low + high) / 2 : low + (high - low) * Math.min(1, Math.max(0, (i + (rnd() - 0.5) * 0.3) / (open.length - 1))), manner: null }; });
  return field;
}
const rankWords = (field) => RANKS.map((rank) => [rank, field.filter((each) => rankAt(each.point) === rank).length]).filter((each) => each[1]).map(([rank, count]) => count + ' ' + rank).join(' ');
function read(event, front, kinds, seed, tuneRep) {
  const all = front.pool ?? poolOf(event), pool = all.filter(canBeRival).length ? all.filter(canBeRival) : all, dealt = deal(pool, event.rivals, seed), quick = front.quick.filter(canBeRival);
  front.slots.forEach((slot, order) => { if (quick.length && slot < event.rivals) dealt[slot] = quick[front.pick[order] % quick.length]; });
  const ids = carsByDriver(uniqueModels(dealt, pool, front.slots), front), tune = { ...rampTune(DIFF, tuneRep, seed, 0, true), kinds };
  let over = 0;
  const cars = ids.map((entry, i) => {
    const id = roadIdOf(entry), levels = (front.folkAims ? buildFor(event, entry, front.folkAims[i])?.levels : frontLevelsFor(front, id, seed, i)) ?? stockLevels(id), traits = aiTraits(DIFF, i, event.rivals, seed, tune);
    if (levels && !fitsEvent(event, id, levels)) over++;
    return { figure: levels ? paceFigure(id, specAt(id, levels)?.kwPerTonne ?? NaN, groundOf(event)) : NaN, kw: levels ? (specAt(id, levels)?.kwPerTonne ?? NaN) : NaN, pace: traits.pace * traits.paceK, skill: traits.skill, isFront: front.slots.includes(i) };
  });
  return { cars, over, models: new Set(ids.map(roadIdOf)).size };
}
const words = (reads) => {
  const cars = reads.flatMap((each) => each.cars), known = reads.map((each) => each.cars.filter((car) => car.kw)), has = known.every((each) => each.length > 1);
  const fronts = cars.filter((car) => car.isFront && car.kw).map((car) => car.kw), rest = cars.filter((car) => !car.isFront && car.kw).map((car) => car.kw), paces = reads.map((each) => holeOf(each.cars.map((car) => car.pace)));
  const both = known.map((each) => holeOf(each.map((car) => car.pace * (car.figure ?? car.kw) ** POWER_LAP)));
  return ['kW/t front ' + (fronts.length ? mean(fronts).toFixed(0) : '-'), 'rest ' + (rest.length ? Math.min(...rest).toFixed(0) + '-' + Math.max(...rest).toFixed(0) : '-'), 'car hole ' + (has ? mean(known.map((each) => holeOf(each.map((car) => car.kw))[0])).toFixed(0) + '%' : '-'),
    'skill ' + Math.min(...cars.map((car) => car.skill)).toFixed(2) + '-' + Math.max(...cars.map((car) => car.skill)).toFixed(2), 'pace spread ' + mean(paces.map((each) => each[1])).toFixed(0) + '% hole ' + mean(paces.map((each) => each[0])).toFixed(0) + '%', 'both spread ' + (has ? mean(both.map((each) => each[1])).toFixed(0) + '% hole ' + mean(both.map((each) => each[0])).toFixed(0) : '-') + '%', 'over ' + reads.reduce((sum, each) => sum + each.over, 0)].join(' | ');
};
// (a street race of each road class, put through the same rule: 8 rivals, early and late)
const STREETS = CAR_CLASSES.filter((each) => each.family === 'road').flatMap((each) => [100, 600].map((rep) => ({ id: 'STREET-' + rep + ' ' + classLabel(each), kind: 'street', venues: ['a', 'b', 'c', 'd'], bands: [bandKeyOf(each)], rivals: 8, rep, mix: { base: 'LOCALS', extra: [] } })));
/** ?allblend's street field of every class, 3 to 20 rivals: over class, spread and hole; and the elusive race's builds. */
async function streets() {
  const { stepUp, heldInClass } = await import('../../src/game/aiupgrades.ts');
  let nth = 0, all = 0, over = 0, elusive = 0, elusiveOver = 0;
  if (+SHARE === 0) {
    // where the street offers' drivers stand on the ranks' scale, and what each rank's own pace would be
    const { rankAt, RIVAL_RANKS } = await import('../../src/story/ranks.ts'), { climbDials } = await import('../../src/story/careerramp.ts');
    const paceAt = (tune) => mean([1, 2, 3, 4, 5, 6, 7, 8].flatMap((seed) => Array.from({ length: 8 }, (unused, i) => { const traits = aiTraits(DIFF, i, 8, seed, tune(seed)); return traits.pace * traits.paceK; })));
    const middles = RIVAL_RANKS.map(({ rank, from }, i) => [rank, i ? (from + (RIVAL_RANKS[i + 1]?.from ?? 2)) / 2 : 0.585]);
    for (const rep of [20, 214, 400, 700, 1000]) { const at = Math.min(1, careerPoint(rep) / 1000), now = paceAt((seed) => rampTune(DIFF, rep, seed)); console.log('OFFER rep', rep, '| climb', at.toFixed(2), rankAt(at), '| pace', now.toFixed(3), '|', middles.map(([rank, climb]) => rank + ' ' + ((paceAt(() => ({ ...climbDials(DIFF, climb), spread: 0.25 })) / now - 1) * 100).toFixed(0) + '%').join(', ')); }
  }
  // (a rally or RX class keeps its own builds: menu/storystreet.ts gradedField)
  for (const each of CAR_CLASSES.filter((one) => one.family === 'road')) {
    if (nth++ % SHARES !== +SHARE) continue;
    const mates = [...each.cars, ...(each.builds || [])], pool = mates.filter(canBeRival).length ? mates.filter(canBeRival) : mates, home = racingClassOf(roadIdOf(pool[0]), stockLevels(roadIdOf(pool[0])));
    const outs = [];
    for (const rep of [20, 350, 700, 1000]) {
      const holes = [];
      for (const [seed, rivals] of [[3, 3], [11, 8], [23, 14], [42, 20]]) {
        const { tune, front } = blendStreet({ key: seed, rivals, rampRep: rep, tune: rampTune(DIFF, rep, seed) }, DIFF, mates, bandKeyOf(each));
        const cars = carsByDriver(deal(front.pool.filter(canBeRival).length ? front.pool.filter(canBeRival) : pool, rivals, seed), front).map((entry, i) => {
          const id = roadIdOf(entry), stock = stockLevels(id), levels = frontLevelsFor(front, id, seed, i) ?? stock, own = levels ? racingClassOf(id, levels) : null, traits = aiTraits(DIFF, i, rivals, seed, tune);
          if (levels) { all++; if (own !== each) { over++; if (over < 6) console.log('OUT', classLabel(each), id, JSON.stringify(levels), own && own.family + ' ' + classLabel(own), 'its stock:', classLabel(racingClassOf(id, stock))); } }
          return { pace: traits.pace * traits.paceK, kw: levels ? specAt(id, levels)?.kwPerTonne ?? NaN : NaN };
        });
        if (rivals === 8) holes.push(holeOf(cars.map((car) => car.pace)), holeOf(cars.map((car) => car.pace * car.kw ** POWER_LAP)), [Math.min(...cars.map((car) => car.kw)), Math.max(...cars.map((car) => car.kw))]);
      }
      outs.push(rep + ': pace ' + holes[0].map((one) => one.toFixed(0)).reverse().join('/') + ' both ' + holes[1].map((one) => one.toFixed(0)).reverse().join('/') + ' kW/t ' + holes[2].map((one) => one.toFixed(0)).join('-'));
    }
    if (each.family === 'road') for (const entry of pool) for (let steps = 1; steps <= 7; steps++) { const id = roadIdOf(entry), raised = stepUp(id, steps); if (!raised) continue; elusive++; if (racingClassOf(id, heldInClass(id, raised)) !== each) elusiveOver++; }
    console.log('GRADED', each.family, classLabel(each), home === each ? '' : '(race builds: at stock another class)', '|', outs.join(' | '));
  }
  console.log('STREETS over class', over, 'of', all, '| elusive over', elusiveOver, 'of', elusive);
}
let many = 0;
if (process.env.STREETS) await streets();
for (const event of (process.env.STREETS ? [] : process.env.STREET ? STREETS : EVENTS)) {
  if (many++ % SHARES !== +SHARE) continue;
  if (!event.rivals || event.coming || !event.venues.length) { console.log('EVENT', event.id, '|', event.kind, '| no field'); continue; }
  const pool = poolOf(event), rule = specOf(event), rep = event.rep, stocks = pool.map(kwPerTonneOf).filter((each) => each !== null), low = middle(stocks);
  const legal = pool.map((entry) => ({ entry, kw: buildFor(event, entry, Infinity)?.kwPerTonne ?? null })), tops = legal.map((each) => each.kw).filter(Boolean).sort((one, two) => two - one);
  const whys = [];
  if (!rule) whys.push('no level rule (road-car band)');
  if (legal.some((each) => each.kw === null)) whys.push(legal.filter((each) => each.kw === null).length + ' of ' + pool.length + ' cars have no legal build or no levels');
  if (new Set(pool.map(roadIdOf)).size <= 2) whys.push('one or two models');
  if (event.lapSeconds) whys.push('ladder laps');
  if (event.kind === 'hill' || event.kind === 'rally') whys.push('runs alone');
  if (event.rivals <= 4) whys.push('small field');
  console.log('EVENT', event.id, '|', event.kind, '|', event.bands.join(' + '), '| rep', rep, '| rivals', event.rivals, event.boost ? '| boost ' + event.boost : '', '| models', new Set(pool.map(roadIdOf)).size, '| stock', stocks.length ? Math.min(...stocks).toFixed(0) + '-' + Math.max(...stocks).toFixed(0) + ' middle ' + low.toFixed(0) : '-', '| legal tops', tops.map((each) => each.toFixed(0)).slice(0, 6).join(' '), 'middle', middle(tops)?.toFixed(0), 'least', tops.at(-1)?.toFixed(0), '| limit', rule ? rule.engine.top + '/' + rule.body.top : event.roadCars ? 'band ' + ['low', 'high'].map((key) => bandOfClass(bandClassesOf(event)[0])[key].toFixed(0)).join('-') : '-', '|', whys.join('; ') || 'can be graded');
  const seeds = []; for (let nth = 0; nth < 4; nth++) seeds.push([1 + Math.floor(nth / event.venues.length), nth % event.venues.length]);
  const settings = [...(event.kind === 'street' ? [] : [['today', null]]), ...RULES.map((each) => [each, each])];
  for (const [label, given] of settings) {
    const rises = given?.[0] === 'r', even = rises || given?.[0] === 'g', tried = even ? given.slice(1) : given, band = event.roadCars ? bandOfClass(bandClassesOf(event)[0]) : null;
    let ranks = '', left = 0;
    const figure = tried === null ? undefined : band ? band.high : tried[0] === 'b' ? Math.max(low * +tried.slice(1), middle(tops)) : tried[0] === 'x' ? low * +tried.slice(1) : tried[0] === 's' ? tops[0] * +tried.slice(1) : middle(tops) * +tried.slice(1);
    const reads = seeds.map(([season, round]) => {
      const seed = dealSeedOf(event.id, season, round), isStage = event.kind === 'hill' || event.kind === 'rally';
      const slot = isStage ? gridSlotOf(event.id, season, round, event.rivals) : startSlotByRep(event.ladder ? 'ladder' : 'lower', rep, event.rivals, seed, event.rep);
      let front = frontOf(event, season, slot, rep);
      const blend = even ? graded(event, rep, seed, front.slots, rises) : tried || isBlended(event) ? blendOfField(event, rep, seed, front.slots) : null;
      if (even) ranks = rankWords(blend);
      const isRule = blend && !given && process.env.ALLBLEND;
      if (blend) front = isRule ? withGradedCars(event, front, blend, rep) : withBlendCars(event, front, blend, tried ? { front: figure } : undefined);
      if (isRule) { left = pool.length - (front.pool ?? pool).length; ranks = blendWords(blend); }
      if (blend && band && !isRule) front.folkAims = blend.map((each, at) => (front.slots.includes(at) ? band.high : band.low + (band.high - band.low) * each.point));
      const kinds = blend ? blendDials(event, DIFF, rep, blend) : rivalDialsOfField(event, rep, seed);
      if (!isRule) front.slots.forEach((at) => { kinds[at] = { ceiling: frontClimbAt(rep), ...heatOf(event, rep) }; });
      return read(event, front, kinds, seed, rep);
    });
    console.log('SET', event.id, '|', label, figure ? 'figure ' + figure.toFixed(0) : '', words(reads), ranks && '| ' + ranks, left ? '| left out ' + left + ' of ' + pool.length : '');
  }
}
console.log('EVENTS', many);
// street races: the class's cars at stock, the street dials (story/streetrace.ts rampPart)
let classes = 0;
for (const each of process.env.STREET ? CAR_CLASSES : []) {
  if (classes++ % SHARES !== +SHARE) continue;
  const pool = [...each.cars, ...(each.builds || [])], rivals = 8, stocks = pool.map(kwPerTonneOf).filter((kw) => kw !== null);
  const tops = pool.map((entry) => { const id = roadIdOf(entry), stock = stockLevels(id); return stock ? strongestBuild(id, stock, { bands: [bandKeyOf(each)], engine: 10, body: 10, most: Infinity })?.kwPerTonne ?? null : null; }).filter(Boolean).sort((one, two) => two - one);
  const outs = [0, 100, 350, 600, 900].map((rep) => { const holes = [3, 11, 23, 42].map((seed) => { const ids = deal(pool.filter(canBeRival).length ? pool.filter(canBeRival) : pool, rivals, seed), tune = rampTune(DIFF, rep, seed); const cars = ids.map((entry, i) => { const traits = aiTraits(DIFF, i, rivals, seed, tune); return { pace: traits.pace * traits.paceK, kw: kwPerTonneOf(entry) ?? NaN }; }); return [holeOf(cars.map((car) => car.pace)), holeOf(cars.map((car) => car.pace * car.kw ** POWER_LAP))]; }); return rep + ': pace ' + mean(holes.map((one) => one[0][1])).toFixed(0) + '/' + mean(holes.map((one) => one[0][0])).toFixed(0) + ' both ' + mean(holes.map((one) => one[1][1])).toFixed(0) + '/' + mean(holes.map((one) => one[1][0])).toFixed(0); });
  console.log('STREET', classLabel(each), '|', each.family, '| models', new Set(pool.map(roadIdOf)).size, '| stock', stocks.length ? Math.min(...stocks).toFixed(0) + '-' + Math.max(...stocks).toFixed(0) + ' middle ' + middle(stocks).toFixed(0) : '-', '| legal tops', tops.map((kw) => kw.toFixed(0)).slice(0, 5).join(' '), 'middle', middle(tops)?.toFixed(0), '| 8 rivals at rep, spread/hole %', outs.join(', '), racingClassOf(roadIdOf(pool[0]), stockLevels(roadIdOf(pool[0]))) === each ? '' : '(its first car at stock is another class)');
}
