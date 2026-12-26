// earlyeventscheck.mjs - node test of ?earlyevents (src/story/earlyevents.ts, eventladder.ts,
// highwayrun.ts offerTiming, repscale.ts streetRep): twelve sound new events (six at the start,
// six at 50 rep, two upgraded with rivals built to match), every class that had none now has one
// at the start, the step at 50 moves no pay, five street offers whose old keys mean what they
// did, a street win gives three quarters, and the switch off is the table as before.
// node tools/earlyeventscheck.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SELF = fileURLToPath(import.meta.url);
const ON = { STORYEVENTS: '1', STORYMONEY: '1', STORY: '1', MORECIRCUITS: '1', MOREEVENTS: '1',
  REPLADDER: '1', FIRSTRUN: '1', EARLYEVENTS: '1', EVENTLIMIT: '1', ARDS: '1' };

if (process.argv[2] === 'dump') {
  const E = await import('../src/story/events.ts');
  const L = await import('../src/story/eventladder.ts');
  const H = await import('../src/story/highwayrun.ts');
  const R = await import('../src/story/repscale.ts');
  console.log(JSON.stringify({ events: E.EVENTS.map((each) => [each.id, each.rivals, each.rep]),
    rungs: L.RUNGS.map((rung) => rung.rep), career: L.CAREER_RUNGS.map((rung) => rung.rep),
    slots: H.STREET_SLOTS, point50: R.careerPoint(50), streetWin: R.streetRep(10),
    hwWin: R.offTrackRep(10), start: L.RUNG_START, ards: L.RUNG_ARDS }));
  process.exit(0);
}
const dump = (env) => JSON.parse(spawnSync(process.execPath, [SELF, 'dump'], { encoding: 'utf8',
  env: { ...process.env, ...env } }).stdout);
Object.assign(process.env, ON);
const E = await import('../src/story/events.ts');
const M = await import('../src/story/earlyevents.ts');
const L = await import('../src/story/eventladder.ts');
const H = await import('../src/story/highwayrun.ts');
const Q = await import('../src/story/streetrace.ts');
const { LEVELS } = await import('../src/world/levels/index.ts');
const { addStageLevels } = await import('../src/stagegen.ts');
const { CAR_CLASSES, classLabel, canBeRival } = await import('../src/carclass.ts');
const { roadIdOf } = await import('../src/raceversions.ts');
const { stockLevels } = await import('../src/carlevels.ts');
const { CAR_VALUES } = await import('../src/carvalues.ts');
addStageLevels();

let failed = 0;
const check = (what, ok, detail = '') => {
  console.log((ok ? 'ok   ' : 'FAIL ') + what + (detail ? ' - ' + detail : ''));
  if (!ok) failed++;
};
const rows = M.EARLY_EVENTS, ids = new Set(LEVELS.map((level) => level.id));
const others = E.EVENTS.filter((each) => !rows.includes(each));
check('twelve rows, six at the start and six at 50, in the table once', rows.length === 12
  && rows.filter((each) => each.rep === L.RUNG_START).length === 6
  && rows.filter((each) => each.rep === L.RUNG_EARLY).length === 6
  && rows.every((each) => E.EVENTS.includes(each)));
check('ids and names are new', rows.every((each) => !others.some((other) => other.id === each.id
  || other.name === each.name)) && new Set(rows.map((each) => each.name)).size === 12);
check('grass and stock in both tiers', [L.RUNG_START, L.RUNG_EARLY].every((rep) =>
  ['grass', 'stock'].every((kind) => rows.some((each) => each.rep === rep && each.kind === kind))));
check('driving licence, existing tracks, 2 or 3 rounds, bands are classes', rows.every((each) =>
  each.licence === 'driving' && each.venues.every((id) => ids.has(id))
  && each.venues.length >= 2 && each.venues.length <= 3
  && E.bandClassesOf(each).length === each.bands.length));
check('the rep 50 step is a rung and the start rung is 5', L.LADDER.some((rung) =>
  rung.rep === L.RUNG_EARLY) && L.RUNG_START === 5);
const models = (each) => new Set(E.poolOf(each).filter(canBeRival).map(roadIdOf)).size;
const bad = rows.filter((each) => each.rivals < 5 || each.rivals % 2 === 0
  || each.rivals > models(each) - 1 && each.rivals > 5);
check('grids: 5 or more rivals, an even field, no repeat while the pool lasts', !bad.length,
  bad.map((each) => each.id + ' ' + each.rivals + '/' + models(each)).join(' '));
check('mixes fit their grids', rows.every((each) => each.mix.extra.reduce((sum, [, count]) =>
  sum + count, 0) <= each.rivals));
check('no event opens before its class', rows.every((each) => E.bandClassesOf(each).every(
  (carClass) => L.classRepOf(carClass) <= each.rep)));

// upgraded events: the limit and the rivals' builds are higher than the same bracket's usual
const boosted = rows.filter((each) => each.boost);
const plain = (each) => ({ ...each, boost: 0, id: each.id + '-plain' });
check('two upgraded events (one grass, one stock) for small hatches', boosted.length === 2
  && new Set(boosted.map((each) => each.kind)).size === 2
  && boosted.every((each) => each.bands.every((key) => /Hatch (up to 1.2|1.3-1.4) L$/.test(key))));
check('upgraded: the limit and the rivals\' top are over the usual, the bracket words say so',
  boosted.every((each) => {
    const rule = E.specOf(each), usual = E.specOf(plain(each));
    return rule.engine.aiTop > usual.engine.aiTop && rule.body.aiTop > usual.body.aiTop
      && rule.engine.top > usual.engine.top && E.limitOf(each).engine > E.limitOf(plain(each)).engine
      && E.bracketWords(each).endsWith('UPGRADED');
  }));
const small = CAR_CLASSES.find((each) => classLabel(each) === 'Hatch up to 1.2 L').cars
  .find((id) => stockLevels(id));
const tuned = { ...stockLevels(small), engine: 8, body: 8 };
check('a small hatch tuned over the usual limit is refused by the usual event, takes the upgraded',
  boosted.every((each) => E.fitsEvent(each, small, tuned) && !E.fitsEvent(plain(each), small,
    tuned)));

// the classes: each road class with a car under 12000 pounds that had no event now has one at the start
const start = rows.filter((each) => each.rep === L.RUNG_START);
const covered = new Set(start.flatMap((each) => E.bandClassesOf(each)));
const want = ['Hatch 1.7-1.9 L', 'Hatch 2.0 L', 'Saloon 2.0 L', 'Saloon over 2.0 L', 'Estate 1.5-1.6 L',
  'Estate 1.7-1.9 L', 'Estate 2.0 L', 'Estate over 2.0 L', 'Van', 'SUV 2.0 L'];
check('the classes that had none have one at the start', want.every((label) => [...covered].some(
  (carClass) => classLabel(carClass) === label)));
const none = CAR_CLASSES.filter((carClass) => carClass.family === 'road'
  && carClass.cars.some((id) => stockLevels(id) && (CAR_VALUES[id]?.used ?? 1e9) <= 12000)
  && !E.EVENTS.some((each) => each.rivals && !E.lockReasonOf(each, ['driving'], 100)
    && E.bandClassesOf(each).includes(carClass)));
console.log('     still none at rep 100 (driving licence): ' + none.map(classLabel).join(', '));

// street races: five offers, the old ones as they were, two for the car at home
const now = { hour: 12, isNight: false, day: 3 }, t0 = 1_800_000_000_000;
const save = { diff: 'game', rep: 5, owned: [], licences: ['driving'], done: [], money: 500,
  street: { done: [], paid: [] }, hw: { done: [] } };
const offers = Q.streetOffers(t0, save, now), keys = offers.map((each) => each.key);
check('five street offers, five different keys, the highway runs stay at 3', offers.length === 5
  && H.STREET_SLOTS === 5 && new Set(keys).size === 5 && H.OFFER_SLOTS === 3
  && H.offersNow(t0, save, now).length === 3);
let kept = true, mine = 0;
for (let window = 0; window < 200; window++) {
  const at = t0 + window * H.OFFER_WINDOW_MS;
  for (let slot = 0; slot < 3; slot++) {
    const was = Math.floor((at + slot * H.OFFER_WINDOW_MS / 3) / H.OFFER_WINDOW_MS) * 3 + slot;
    if (H.offerTiming(at, slot).key !== was) kept = false;
  }
  mine += [0, 1, 2, 3, 4].filter((slot) => H.offerTiming(at, slot).key % 3 === 0).length;
}
check('slots 0-2 keep their keys (an old done or paid key is the same offer)', kept);
check('two of every five offers are the car at home\'s class (key % 3 = 0)', mine === 400);
check('extra keys are far from the old and the elusive keys', keys.filter((key) => key > 1e7)
  .every((key) => key < 1e8));
check('the extra offers time out between the others', offers.every((each) => each.expires > t0
  && each.expires <= t0 + H.OFFER_WINDOW_MS));
check('a street win gives three quarters of the old rep, a highway run half', E.EVENTS.length > 0
  && dump({}).streetWin === 8 && dump({}).hwWin === 5);

// the switch off: today's table, ladder, slots and rep
const off = dump({ EARLYEVENTS: '' }), on = dump({});
check('?earlyevents off = nothing new: 3 slots, no rung 50, half rep, the same events', off.slots
  === 3 && !off.rungs.includes(50) && off.streetWin === 5 && !off.events.some(([id]) =>
    rows.some((each) => each.id === id)) && off.events.length === on.events.length - 12);
check('the step at 50 is no step of the career: the same career rungs and the same point',
  JSON.stringify(on.career) === JSON.stringify(off.rungs) && on.point50 === off.point50
  && on.rungs.length === off.rungs.length + 1);
console.log(failed ? failed + ' FAILED' : 'ALL OK');
process.exit(failed ? 1 : 0);
