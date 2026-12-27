// n28-overall.mjs - RIVALS OVER THEIR EVENT'S CLASS, every event (node, nothing raced): each round of
// the first seasons dealt as game/grid.ts deals it, each rival's build as game/aiupgrades.ts sets
// it, put to the card's own test (story/events.ts fitsEvent).
//   node tools/scratch/n28-overall.mjs [SEASONS=3] [REP: the rep it opens at]   BLEND=1: ?fieldblend
import { LINK_NAMES } from './n28-link.mjs';
for (const name of [...LINK_NAMES, ...(process.env.BLEND ? ['fieldblend'] : [])]) process.env[name.toUpperCase()] = '1';
const { EVENTS, poolOf, fitsEvent, fitsBracket, specOf } = await import('../../src/story/events.ts');
const { frontOf } = await import('../../src/story/frontrunners.ts');
const { frontLevelsFor, carsByDriver } = await import('../../src/game/aiupgrades.ts');
const { uniqueModels } = await import('../../src/game/gridlook.ts');
const { dealSeedOf } = await import('../../src/story/eventrun.ts');
const { startSlotByRep } = await import('../../src/story/gridplace.ts');
const { aimsOfField, blendOfField } = await import('../../src/story/fieldblend.ts');
const { stockLevels } = await import('../../src/carlevels.ts');
const { roadIdOf } = await import('../../src/raceversions.ts');
const { canBeRival } = await import('../../src/carclass.ts');
const { specAt } = await import('../../src/seriesspec.ts');
const { lcg } = await import('../../src/core/random.ts');
const seasons = +(process.argv[2] || 3), atRep = process.argv[3];
let allDealt = 0, allOver = 0, hit = 0;
const MAY = new Map(), LEGAL = new Map();
const mayEnter = (event, car, levels) => { const key = [event.id, car, ...Object.values(levels)].join('/'); if (!MAY.has(key)) MAY.set(key, fitsEvent(event, car, levels)); return MAY.get(key); };
/** The strongest build of a car that may enter, kW per tonne (0: none). */
function legalOf(event, spec, car, levels, stock) {
  const key = event.id + '/' + car;
  if (!LEGAL.has(key)) {
    let legal = 0;
    for (let engine = stock.engine; engine <= (spec?.engine.top ?? 10); engine++) for (let body = stock.body; body <= (spec?.body.top ?? 10); body++) { const tried = { ...levels, engine, body }; if (fitsEvent(event, car, tried)) legal = Math.max(legal, specAt(car, tried)?.kwPerTonne ?? 0); }
    LEGAL.set(key, legal);
  }
  return LEGAL.get(key);
}
console.log('event | opens | refused but NOT over (too weak or another kind) | rivals over the class of all dealt | front runners over of all | worst: car, build, kW/t, its strongest build that may enter');
for (const event of EVENTS) {
  if (!event.rivals || event.coming || !event.venues.length) continue;
  const rep = Math.max(event.rep, +(atRep ?? 0)), whole = poolOf(event), rivals = whole.filter(canBeRival), pool = rivals.length ? rivals : whole, spec = specOf(event);
  let dealt = 0, over = 0, weak = 0, fronts = 0, frontsOver = 0, worst = null;
  for (let season = 1; season <= seasons; season++) event.venues.forEach((unused, round) => {
    const seed = dealSeedOf(event.id, season, round), slot = startSlotByRep(event.ladder ? 'ladder' : 'lower', rep, event.rivals, seed, event.rep), isStage = event.kind === 'hill' || event.kind === 'rally';
    let front = frontOf(event, season, isStage ? undefined : slot, rep);
    if (process.env.BLEND && front) { const aims = aimsOfField(event, front, blendOfField(event, rep, seed, front.slots)); if (aims) front = { ...front, aims }; }
    const rnd = lcg(seed >>> 0), out = [];
    while (out.length < event.rivals) { const deck = pool.slice(); for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; } out.push(...deck); }
    let field = out.slice(0, event.rivals);
    const quick = front ? front.quick.filter(canBeRival) : [];
    front?.slots.forEach((at, order) => { if (quick.length && at < event.rivals) field[at] = quick[front.pick[order] % quick.length]; });
    field = uniqueModels(field, pool, front?.slots ?? []);
    if (front?.aims) field = carsByDriver(field, front);
    field.forEach((entry, at) => {
      const car = roadIdOf(entry), stock = stockLevels(car);
      if (!stock) return;
      const levels = (front && frontLevelsFor(front, car, seed, at)) ?? stock, isFront = !!front?.slots.includes(at), isOver = event.bands.length && !mayEnter(event, car, levels);
      dealt++; if (isFront) fronts++;
      if (!isOver) return;
      const kw = specAt(car, levels)?.kwPerTonne ?? 0, legal = legalOf(event, spec, car, levels, stock);
      if (kw <= legal) { weak++; return; }
      over++; if (isFront) frontsOver++;
      const by = legal ? kw / legal : kw;
      if (!worst || by > worst.by) worst = { by, text: `${car} E${levels.engine} B${levels.body} ${kw.toFixed(0)} kW/t, ${legal ? 'legal ' + legal.toFixed(0) + ' (+' + Math.round((by - 1) * 100) + ' %)' : 'no build of it may enter'}, says ${fitsBracket(event, car, levels) ? 'TOO FAST FOR THIS ONE' : 'NO SUITABLE CAR'}` };
    });
  });
  allDealt += dealt; allOver += over; if (over) hit++;
  console.log([(over ? 'OVER ' : 'ok   ') + event.id, event.rep, weak, over + ' of ' + dealt, frontsOver + ' of ' + fronts, worst?.text ?? '-'].join(' | '));
}
console.log('ALL', allOver, 'of', allDealt, 'rivals over their class, in', hit, 'events');
