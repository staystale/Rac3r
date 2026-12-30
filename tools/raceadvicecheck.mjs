// raceadvicecheck.mjs - node test of menu/raceadvice.ts (?raceadvice): over every event and several
// builds of the cars of its pool: the OVER LIMIT line names exactly the parts limitsOf says are
// over, by exactly how much; CAN UPGRADE never names a part that is over, never says more than the
// event allows, and where the event sets no limit never says more than the rivals' usual level;
// QUALITY is never named; the wrong class and a damaged car get no lines 2 and 3; each row fits
// ROW_CHARS. Then the named cases are printed. node tools/raceadvicecheck.mjs
Object.assign(process.env, { STORYEVENTS: '1', STORYMONEY: '1', STORYBANK: '1', STORYHUB: '1',
  STORY: '1', STORYCOSTS: '1', DAMAGELOOK: '1', EVENTLIMIT: '1', MOREEVENTS: '1',
  MORECIRCUITS: '1', CLEARCARDS: '1', CLEARLIMITS: '1', RACEADVICE: '1' });
for (const name of ['CAREERRAMP', 'FRONTRUNNERS', 'RIVALMIX2', 'FIELDBLEND', 'ALLBLEND',
  'STATLIMITS', 'ONECARD', 'OWNLIMITS', 'EARLYEVENTS', 'INCLASS', 'EVENTFORECAST']) {
  if (process.env.PLAIN !== '1') process.env[name] = '1';
}
const { EVENTS, rawPoolOf, specOf, LIMIT_STATS, carLimitOf, isFolkLimited } = await import(
  '../src/story/events.ts');
const { stockLevels, LEVEL_MAX } = await import('../src/carlevels.ts');
const { roadIdOf } = await import('../src/raceversions.ts');
const { limitsOf } = await import('../src/story/carlimits.ts');
const { adviceOf, eventAdviceOf, layoutRow, MAX_ROWS } = await import('../src/menu/raceadvice.ts');
const { wrongTyreOf, tyreWarningOf } = await import('../src/menu/tyrewarn.ts');
const { ROSTER } = await import('../src/cars.ts');

let failed = 0, checked = 0;
const check = (what, ok, detail = '') => {
  checked++;
  if (!ok) { failed++; console.log('FAIL ' + what + (detail ? ' - ' + detail : '')); }
};
const NAMES = { engine: 'ENGINE', body: 'BODY', suspension: 'SUSPENSION', drivetrain: 'DRIVETRAIN' };
const SHORT = { engine: 'ENG', body: 'BODY', suspension: 'SUSP', drivetrain: 'DRIVE' };
/** Parses a row's "NAME +n" parts into a map by part (long or short names). */
function parts(row) {
  const out = {};
  for (const [, name, figure] of row.parts.join(' ').matchAll(/(ENGINE|ENG|BODY|SUSPENSION|SUSP|DRIVETRAIN|DRIVE) ?([+-]\d+)/g)) {
    const stat = Object.keys(NAMES).find((key) => NAMES[key] === name || SHORT[key] === name);
    out[stat] = Math.abs(Number(figure));
  }
  return out;
}
const events = EVENTS.filter((each) => !each.coming && each.rivals > 0);
const rain = { kind: 'rain', pct: 80 };
let seed = 7;
const random = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
let overSeen = 0, roomSeen = 0, freeSeen = 0;
for (const event of events) {
  const pool = rawPoolOf(event).filter((id) => stockLevels(roadIdOf(id))
    && ROSTER.some((row) => row.id === id));
  for (let trial = 0; trial < 6 && pool.length; trial++) {
    const carId = pool[Math.floor(random() * pool.length)];
    const stock = stockLevels(roadIdOf(carId));
    const levels = { ...stock };
    for (const stat of LIMIT_STATS) {
      levels[stat] = Math.min(LEVEL_MAX, stock[stat] + Math.floor(random() * 7));
    }
    const car = { carId, levels };
    const advice = eventAdviceOf(event, car, { forecast: rain, tyreId: 'road-sport' }, true);
    const limits = limitsOf(event, carId, levels), rule = specOf(event);
    const tag = event.id + ' ' + carId + ' ' + JSON.stringify(levels);
    check(tag + ': tyres line', advice.tyres === 'RAIN · DRY TYRES ON', advice.tyres);
    if (!limits) {
      check(tag + ': no limits, no lines 2 and 3', !advice.over.parts.length && !advice.room.parts.length);
      continue;
    }
    const over = LIMIT_STATS.filter((stat) => limits.take[stat] !== null);
    const got = parts(advice.over);
    overSeen += over.length ? 1 : 0;
    check(tag + ': over parts', JSON.stringify(Object.keys(got).sort())
      === JSON.stringify([...over].sort()), JSON.stringify(advice.over));
    over.forEach((stat) => check(tag + ': over ' + stat, got[stat] === levels[stat]
      - limits.take[stat], JSON.stringify(advice.over)));
    const room = parts(advice.room);
    roomSeen += advice.room.parts.length ? 1 : 0;
    for (const stat of Object.keys(room)) {
      const limit = carLimitOf(event, carId)?.[stat] ?? LEVEL_MAX;
      check(tag + ': room not on an over part ' + stat, !over.includes(stat));
      check(tag + ': room within the allowed ' + stat, room[stat] <= limits.more[stat]);
      const isHeld = isFolkLimited(event) && (stat === 'engine' || stat === 'body');
      if (limit >= LEVEL_MAX && !isHeld) {
        freeSeen++;
        const top = rule?.[stat]?.aiTop ?? 0;
        check(tag + ': free part ' + stat + ' only to the rivals', levels[stat] + room[stat] <= top,
          JSON.stringify(advice.room) + ' rivals ' + top);
      }
    }
    for (const row of [advice.over, advice.room]) {
      check(tag + ': no QUALITY', !/QUALIT/.test(row.parts.join(' ')));
      check(tag + ': full names only', row.parts.every((part) => /^(ENGINE|BODY|SUSPENSION|DRIVETRAIN) [+-]\d+$/
        .test(part)));
      // (a row laid out at 34 characters: nothing lost, never more than two lines of four parts)
      const lines = layoutRow(row, (words) => words.length <= 34);
      check(tag + ': layout keeps every part', !row.parts.length ? !lines.length
        : lines.join(' · ').split(' · ').length === row.parts.length + 1, lines.join(' | '));
      check(tag + ': four parts in two lines at most', lines.length <= 2, lines.join(' | '));
    }
    const damaged = eventAdviceOf(event, car, { forecast: rain, tyreId: 'road-sport' }, false);
    check(tag + ': damaged keeps the tyres and gets no 2 or 3', damaged.tyres
      && !damaged.over.parts.length && !damaged.room.parts.length);
  }
}
// the tyre rule is the old one: the line and the new lines agree on every forecast and tyre
const { TYRES } = await import('../src/cars.ts');
for (const tyre of TYRES.map((each) => each.id)) {
  for (const forecast of [undefined, { kind: null, pct: 80 }, rain, { kind: 'snow', pct: 70 },
    { kind: 'rain', pct: 30 }]) {
    check('tyre rule ' + tyre, !!tyreWarningOf(forecast, tyre) === !!wrongTyreOf(forecast, tyre));
  }
}
const base = { levels: { engine: 5, body: 5, suspension: 5, drivetrain: 5, quality: 5 },
  isPlain: true };
const cases = {
  'nothing wrong': adviceOf({ ...base, take: {}, more: {} }),
  'tyres alone (rain, dry tyres)': adviceOf({ ...base, forecast: rain, tyreId: 'road-sport' }),
  'dry forecast, damp tyres': adviceOf({ ...base, forecast: { kind: null, pct: 80 },
    tyreId: 'yk-damp' }),
  'snow, no snow tyres': adviceOf({ ...base, forecast: { kind: 'snow', pct: 80 },
    tyreId: 'road-sport' }),
  'over in two parts': adviceOf({ ...base, take: { engine: 3, suspension: 4 }, more: {} }),
  'can upgrade in two parts': adviceOf({ ...base, take: {}, more: { engine: 2, body: 1 } }),
  'all three': adviceOf({ ...base, forecast: rain, tyreId: 'road-sport', take: { engine: 3,
    suspension: 4 }, more: { body: 1, drivetrain: 2 } }),
  'four over': adviceOf({ ...base, take: { engine: 3, body: 4, suspension: 4, drivetrain: 3 } }),
  'four room': adviceOf({ ...base, more: { engine: 2, body: 1, suspension: 1, drivetrain: 1 } }),
  'no limit, rivals at 8 and 5': adviceOf({ ...base, more: { engine: 5, body: 5 },
    rivalTop: { engine: 8, body: 5 } }),
  'damaged': adviceOf({ ...base, isPlain: false, take: { engine: 3 }, more: { body: 2 } }),
};
for (const [name, advice] of Object.entries(cases)) console.log(name.padEnd(32), JSON.stringify(advice));
check('no limit: room stops at the rivals', cases['no limit, rivals at 8 and 5'].room.parts.join()
  === 'ENGINE +3');
check('damaged: nothing', !cases.damaged.over.parts.length && !cases.damaged.room.parts.length);
check('over part gets no room', !/ENGINE/.test(cases['all three'].room.parts.join()));
const four = layoutRow(cases['four over'].over, (words) => words.length <= 34);
check('four parts over go on two lines in full', four.length === 2
  && four[0] === 'OVER LIMIT · ENGINE -2 · BODY -1' && four[1] === 'SUSPENSION -1 · DRIVETRAIN -2',
  four.join(' | '));
console.log(four.join(' | '), '| max rows', MAX_ROWS);
console.log(checked + ' checks, ' + failed + ' failed; events with an over car ' + overSeen
  + ', with room ' + roomSeen + ', free parts ' + freeSeen);
process.exit(failed ? 1 : 0);
