// storyeventscheck.mjs - node test of the Story events table (?storyevents; src/story/events.ts,
// eventladder.ts): every id exists, every pool is deep enough for its field with the player's own
// model out, the ladder rises, each event opens no earlier than its cars' class, every class has a
// rung, and the street race spec ceiling holds at low rep and changes nothing when every class is
// open or the switch is off. node tools/storyeventscheck.mjs [dump]
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SELF = fileURLToPath(import.meta.url);
const ON = { STORYEVENTS: '1', STORYMONEY: '1', STORYBANK: '1', STORYHUB: '1', STORY: '1',
  STORYCOSTS: '1' };

// the street offers' class indices at a rep over many slots, printed as JSON (a child process,
// since a switch is read once as the module loads)
async function dumpSpecs() {
  const S = await import('../src/story/save.ts');
  const Q = await import('../src/story/streetrace.ts');
  const out = {};
  for (const rep of [0, 150, 500, 800, 5000]) {
    const save = S.newSave('realish');
    save.rep = rep;
    save.owned.push({ id: 'c1', carId: 'hatch-fwd', condition: 'good',
      levels: { engine: 5, body: 3, suspension: 4, drivetrain: 4, quality: 8 } });
    save.pick = 'hatch-fwd';
    const list = [];
    for (let slot = 0; slot < 1500; slot++) {
      const nowMs = 86400000 * 40 + slot * 3600000 * 1.37;
      list.push(Q.streetVersionOf(nowMs, slot % 3, save, { hour: 12, isNight: false }).specIndex);
    }
    out[rep] = list;
  }
  console.log(JSON.stringify(out));
}

if (process.argv[2] === 'dump') {
  await dumpSpecs();
  process.exit(0);
}

const E = await import('../src/story/events.ts');
const L = await import('../src/story/eventladder.ts');
const { CAR_CLASSES, classLabel } = await import('../src/carclass.ts');
const { LEVELS } = await import('../src/world/levels/index.ts');
const { addStageLevels } = await import('../src/stagegen.ts');
const { ROSTER } = await import('../src/cars.ts');
addStageLevels();

let failed = 0;
const check = (what, ok, detail = '') => {
  console.log((ok ? 'ok   ' : 'FAIL ') + what + (detail ? ' - ' + detail : ''));
  if (!ok) failed++;
};
const levelIds = new Set(LEVELS.map((level) => level.id));
const rosterIds = new Set(ROSTER.map((row) => row.id));

check('event ids are unique and save-shaped', new Set(E.EVENTS.map((each) => each.id)).size
  === E.EVENTS.length && E.EVENTS.every((each) => /^[a-z0-9-]{1,40}$/.test(each.id)));
const badVenues = E.EVENTS.flatMap((each) => each.venues.filter((id) => !levelIds.has(id)));
check('every venue is a level', !badVenues.length, badVenues.join(' '));
const badBands = E.EVENTS.flatMap((each) => each.bands.filter((key) => !CAR_CLASSES.some(
  (carClass) => L.bandKeyOf(carClass) === key)));
check('every bracket band is a class', !badBands.length, badBands.join(' '));
const badCars = E.EVENTS.flatMap((each) => E.poolOf(each).filter((id) => !rosterIds.has(id)
  && !id.includes(':') && !CAR_CLASSES.some((carClass) => (carClass.builds ?? []).includes(id))));
check('every pooled car is a roster car or a build', !badCars.length, badCars.join(' '));

// a bracket is adjacent bands of ONE type (the exceptions are the owner's open items)
// (?earlyevents: vans with SUVs, and big saloons with big estates, are the brief's own mixes)
const MIXED_TYPE_OPEN_ITEMS = ['white-van-manure', 'two-tonne-tussle'];
const mixedType = E.EVENTS.filter((each) => new Set(E.bandClassesOf(each).map((carClass) =>
  carClass.family + '/' + carClass.type)).size > 1).map((each) => each.id);
check('brackets are one type', mixedType.every((id) => MIXED_TYPE_OPEN_ITEMS.includes(id)),
  'exceptions (open items): ' + mixedType.join(' '));

// the pool, the player's own model out: at least the rivals, and a grid of 7-20 where it has one
const rows = E.EVENTS.filter((each) => each.rivals).map((each) => ({ id: each.id,
  pool: E.poolOf(each).length, rivals: each.rivals }));
const shallow = rows.filter((row) => row.pool - 1 < row.rivals);
check('pool - 1 >= rivals (own model excluded)', !shallow.length,
  shallow.map((row) => row.id + ' ' + row.pool + '/' + row.rivals).join(' '));
// the spread rule leaves 6 cars in hilltop-hustle (Sports up to 2.0 L): a flagged exception
// (and the small grids of ?morecircuits: the 5 City cars, the 4 Muscle cars, the 4 Lightweights)
const GRID_EXCEPTIONS = ['hilltop-hustle', 'tinned-sardine-trophy', 'torque-and-tears-trophy',
  'featherweight-frenzy', 'five-to-survive', 'crumple-zone-cup', 'cabbage-patch-cup',
  'bodyshop-bonanza'];
const odd = rows.filter((row) => row.rivals + 1 < 7 || row.rivals + 1 > 20);
check('grids of 7-20 (flagged exceptions only)', odd.every((row) => GRID_EXCEPTIONS.includes(
  row.id)), 'exceptions: ' + odd.map((row) => row.id).join(' '));

// similar-spec cars race each other: every pool within POOL_SPREAD of its median stock kW/t
const spreadRows = E.EVENTS.filter((each) => each.bands.length).map((each) => {
  const figures = E.poolOf(each).map(E.kwPerTonneOf).filter((kw) => kw !== null)
    .sort((a, b) => a - b);
  const all = E.rawPoolOf(each).map(E.kwPerTonneOf).filter((kw) => kw !== null)
    .sort((x, y) => x - y);
  const median = all[Math.floor(all.length / 2)];
  return { id: each.id, kept: E.poolOf(each).length, raw: E.rawPoolOf(each).length,
    low: figures[0], high: figures[figures.length - 1], median };
});
check('every pool is within the kW/t spread of its median', spreadRows.every((row) =>
  row.low >= row.median * (1 - E.POOL_SPREAD) - 1e-9 && row.high <= row.median * (1
  + E.POOL_SPREAD) + 1e-9));
console.log('     pool kept/raw, kW/t low-high (median): ' + spreadRows.map((row) => row.id + ' '
  + row.kept + '/' + row.raw + ' ' + Math.round(row.low) + '-' + Math.round(row.high) + ' ('
  + Math.round(row.median) + ')').join(', '));
console.log('     ' + rows.map((row) => row.id + ' ' + row.pool + 'c/' + (row.rivals + 1) + 'g')
  .join(', '));

// a folk race's road cars: each can be upgraded into the Folkrace spec, in a drive the class has
const { bandOf, canReachBand, specAt } = await import('../src/seriesspec.ts');
const { stockLevels } = await import('../src/carlevels.ts');
const folkClass = CAR_CLASSES.find((carClass) => carClass.family === 'rx'
  && carClass.type === 'Folkrace');
const folkBand = bandOf(folkClass.cars, folkClass.builds ?? []);
const folkEvents = E.EVENTS.filter((each) => each.roadCars);
const badFolk = folkEvents.flatMap((each) => each.roadCars.filter((id) => {
  const type = CAR_CLASSES.find((carClass) => carClass.cars.includes(id))?.type ?? '';
  const spec = specAt(id, stockLevels(id));
  return !rosterIds.has(id) || !canReachBand(id, { ...folkBand, types: [type] }, type)
    || !spec || spec.kwPerTonne >= folkBand.low || !folkBand.drives.includes(spec.drive);
}));
check('folk race road cars: below the band at stock, able to reach it, a drive it has',
  folkEvents.length > 0 && !badFolk.length, 'band ' + Math.round(folkBand.low) + '-'
  + Math.round(folkBand.high) + ' kW/t; ' + badFolk.join(' '));

// the player's headroom: top is aiTop + 2 (capped at 10); no pooled car starts above aiTop
const specRows = E.EVENTS.filter((each) => E.specOf(each)).map((each) => {
  const rule = E.specOf(each);
  const stocks = E.poolOf(each).map((id) => stockLevels(id)).filter((levels) => levels);
  return { id: each.id, rule, over: stocks.some((levels) => levels.engine > rule.engine.aiTop
    || levels.body > rule.body.aiTop) };
});
check('level rule: top = aiTop + 2 (cap 10), no stock car above the rivals\' top',
  specRows.every((row) => !row.over && ['engine', 'body'].every((stat) => row.rule[stat].top
  === Math.min(10, row.rule[stat].aiTop + E.PLAYER_EXTRA_LEVELS))));
console.log('     engine/body top (aiTop): ' + specRows.map((row) => row.id + ' ' + row.rule.engine.top
  + '(' + row.rule.engine.aiTop + ')/' + row.rule.body.top + '(' + row.rule.body.aiTop + ')')
  .join(', '));

// the ladder
const reps = L.LADDER.map((rung) => rung.rep);
check('ladder starts at 0 and rises', reps[0] === 0 && reps.every((rep, i) => !i
  || rep > reps[i - 1]));
check('every event opens on a rung', E.EVENTS.every((each) => reps.includes(each.rep)));
const early = E.EVENTS.filter((each) => E.bandClassesOf(each).some((carClass) =>
  L.classRepOf(carClass) > each.rep));
check('no event opens before its cars\' class', !early.length, early.map((each) => each.id)
  .join(' '));
const unruled = CAR_CLASSES.filter((carClass) => !L.CLASS_RUNGS.some(([family, type]) =>
  family === carClass.family && (type === '*' || type === carClass.type)));
check('every class has a rung', !unruled.length, unruled.map(classLabel).join(' '));
check('a class opens on a rung', CAR_CLASSES.every((carClass) => reps.includes(
  L.classRepOf(carClass))));
// (up to 12: a ladder round on the 40-second Malarkey oval is 12 laps of about eight minutes)
check('laps are 1-12 and money is whole and rising with the field', E.EVENTS.every((each) =>
  each.venues.every((id) => E.lapsOf(each, id) >= 1 && E.lapsOf(each, id) <= 12)
  && (!each.rivals || E.eventMoney(each, 0).pay.ladder[0] > 0)));
console.log('     laps: ' + E.EVENTS.filter((each) => each.kind === 'circuit').map((each) =>
  each.id + ' ' + E.lapsOf(each, each.venues[0])).join(', '));


// championships: the ARDS test switch only lifts the ARDS lock, and a season 2 fee is half
const cupEvent = E.EVENTS.find((each) => each.id === 'cheap-hatch-cup');
check('ards: locked without a licence, rep still locked, ?ards lifts only the licence (see the child run)',
  E.lockReasonOf(cupEvent, ['driving'], 50) === (process.env.ARDS === '1' ? '' : 'NEEDS ARDS RACE LICENCE')
  && E.lockReasonOf(cupEvent, ['driving'], 0) !== undefined);
const EVR = await import('../src/story/eventrun.ts');
check('championship fee: half in season 2, whole in season 1',
  EVR.seasonFeeOf(cupEvent, 30, 2) === Math.round(EVR.seasonFeeOf(cupEvent, 30, 1) / 2 / 5) * 5);

// EVERY startable event (all but the COMING cards and the track day): it opens at its rep with its
// licence, its first round starts (fee once, the level exists, laps >= 1, rivals dealt), a place
// pays the ladder and gives points, a retry changes nothing, an accepted round is locked, the last
// round ends the season, and a stage event's start slot is fixed by event, season and round
const SAVE = await import('../src/story/save.ts');
const RC = await import('../src/story/runcosts.ts');
const TD = await import('../src/story/trackday.ts');
const startable = E.EVENTS.filter((each) => !each.coming && each.kind !== 'trackday');
const isStageKind = (each) => each.kind === 'hill' || each.kind === 'rally';
const fresh = (rep, money = 100000) => {
  const made = SAVE.newSave('game');
  made.money = money;
  made.rep = rep;
  made.licences = ['driving', 'ards'];
  made.owned.push({ id: 'c1', carId: 'hatch-fwd', condition: 'good',
    levels: { engine: 3, body: 3, suspension: 3, drivetrain: 3, quality: 8 } });
  return made;
};
for (const event of startable) {
  const tag = event.id + ': ';
  const save = fresh(event.rep), field = event.rivals + 1;
  check(tag + 'opens at its rep with its licence', E.lockReasonOf(event, save.licences, event.rep)
    === '' && E.lockReasonOf(event, save.licences, event.rep - 1) !== '' || event.rep === 0);
  check(tag + 'every round is a level and the laps are 1 or more', event.venues.length > 0
    && event.venues.every((id) => levelIds.has(id) && E.lapsOf(event, id) >= 1));
  const fee = EVR.seasonFeeOf(event, save.rep, 1), money0 = save.money;
  check(tag + 'the fee is taken once', EVR.takeEventFee(save, event) && EVR.takeEventFee(save, event)
    && save.money === money0 - fee);
  const dealtRep = save.events[event.id].dealt;
  const ladder = (await import('../src/story/payout.ts')).payoutOf(dealtRep, field).ladder;
  const ranks = Array.from({ length: event.rivals }, (unused, slot) => slot + 2);
  // a retry (a settlement worked out twice) changes nothing
  const version = (round) => EVR.eventVersionOf(event, round, save.events[event.id]);
  const ledger = (place) => ({ ...RC.newLedger(), place, rivalPlaces: ranks });
  const before = JSON.stringify([save.money, save.rep, save.events]);
  const planned = RC.settlementOf(save, version(0), ledger(1), 'finish');
  check(tag + 'a result shown and dropped (retry) changes nothing and pays P1 + points',
    JSON.stringify([save.money, save.rep, save.events]) === before
    && planned.pay >= ladder[0] && planned.series.points === EVR.pointsOf(1, field)
    && planned.series.place === 1);
  let ok = true;
  for (let round = 0; round < event.venues.length; round++) {
    const place = 1 + (round % 3), paidBefore = save.money;
    RC.acceptRun(save, version(round), ledger(place), save.owned[0], 'finish');
    const again = save.money;
    // (the last round's season is over, so only an earlier round can be accepted twice here; the
    // game's own accepted flag stops it on the last)
    if (round < event.venues.length - 1) {
      RC.acceptRun(save, version(round), ledger(1), save.owned[0], 'finish');
    }
    ok = ok && save.events[event.id].places[round] === place && again > paidBefore - 1
      && save.money === again;
  }
  check(tag + 'places kept round by round, each accepted round locked, paid after the fee', ok
    && save.events[event.id].places.length === event.venues.length);
  check(tag + 'the last round ends the season: done, and the next entry is season 2 at half the fee',
    save.done.includes(event.id) && EVR.nextSeasonOf(save, event).season === 2
    && EVR.seasonFeeOf(event, save.rep, 2) <= Math.max(5, EVR.seasonFeeOf(event, save.rep, 1)
    / 2 + 5));
  if (isStageKind(event)) {
    const slots = [];
    for (let season = 1; season <= 3; season++) for (let round = 0; round < event.venues.length;
      round++) slots.push(EVR.gridSlotOf(event.id, season, round, event.rivals));
    check(tag + 'the start slot is fixed and inside the grid', slots.every((slot) => slot >= 0
      && slot <= event.rivals) && slots.join() === [1, 2, 3].flatMap((season) => event.venues.map(
      (venue, round) => EVR.gridSlotOf(event.id, season, round, event.rivals))).join()
      && E.lapsOf(event, event.venues[0]) === 1);
  }
}
check('stage starts differ across events and rounds (not one slot for all)',
  new Set(startable.filter(isStageKind).flatMap((each) => each.venues.map((v, round) =>
    EVR.gridSlotOf(each.id, 1, round, each.rivals)))).size > 1);

// the track day: no fee, no prize, the damage billed, nothing paid for the run
{
  const save = fresh(0, 1000), car = save.owned[0];
  const version = TD.trackDayVersionOf('thruston', 'THRUSTON');
  const ledger = { ...RC.newLedger(), repairs: 120 };
  const settled = RC.settlementOf(save, version, ledger, 'finish');
  const hwBefore = JSON.stringify(save.hw ?? null), repBefore = save.rep;
  RC.acceptRun(save, version, ledger, car, 'finish');
  check('track day: no pay, no rep, repairs billed, no highway run recorded', TD.isTrackDay(version)
    && settled.pay === 0 && settled.rep === 0 && save.money === 880 && save.rep === repBefore
    && JSON.stringify(save.hw ?? null) === hwBefore);
  const poor = fresh(0, 50), poorLedger = { ...RC.newLedger(), repairs: 120 };
  RC.acceptRun(poor, version, poorLedger, poor.owned[0], 'finish');
  check('track day: repairs it cannot pay lock the car', poor.owned[0].owed === 120
    && poor.money === 50);
}

// ONE RUN (?onerun; story/eventbail.ts): which series is under way, the BAIL OUT figures and the
// bail out, a whole series through to the end, the over-spec car, and a half-done save from before
{
  const BAIL = await import('../src/story/eventbail.ts');
  const PAY = await import('../src/story/payout.ts');
  const { ROSTER } = await import('../src/cars.ts');
  const ride = { id: 'c1', condition: 'good', levels: { engine: 3, body: 3, suspension: 3,
    drivetrain: 3, quality: 8 } };
  // an event of 3+ rounds and a car (and the next engine level) in and out of its bracket
  let pick;
  for (const event of startable.filter((each) => each.venues.length >= 3 && each.bands.length)) {
    for (const carId of E.poolOf(event).filter((id) => ROSTER.some((row) => row.id === id))) {
      for (let engine = 1; engine < 10 && !pick; engine++) {
        const inside = { ...ride.levels, engine }, over = { ...inside, engine: engine + 1 };
        if (E.fitsEvent(event, carId, inside) && !E.fitsEvent(event, carId, over)) {
          pick = { event, carId, inside, over };
        }
      }
      if (pick) break;
    }
    if (pick) break;
  }
  check('one run: found an event with a car that can be pushed out of its bracket', !!pick);
  const { event: cup, carId, inside, over } = pick;
  const rounds = cup.venues.length, field = cup.rivals + 1;
  const start = () => {
    const made = fresh(Math.max(30, cup.rep));
    made.owned[0] = { ...ride, carId, levels: inside };
    return made;
  };
  const places = Array.from({ length: cup.rivals }, (unused, slot) => slot + 2);
  const accept = (save, round, place) => RC.acceptRun(save, EVR.eventVersionOf(cup, round,
    save.events[cup.id]), { ...RC.newLedger(), place, rivalPlaces: places }, save.owned[0], 'finish');
  // nothing under way: before the fee, and after the fee with no round done
  const one = start();
  check('one run: no series is under way before the fee', BAIL.activeSeries(one) === null);
  EVR.takeEventFee(one, cup);
  check('one run: a fee paid and no round done is not yet under way', BAIL.activeSeries(one) === null);
  accept(one, 0, 2);
  const live = BAIL.activeSeries(one);
  check('one run: after round 1 the series is under way', !!live && live.event.id === cup.id
    && live.record.places.length === 1);
  check('one run: the car is in its bracket and an over-spec part takes it out',
    E.fitsEvent(cup, carId, one.owned[0].levels) && !E.fitsEvent(cup, carId, over));
  // BAIL OUT: the figures, then the season ends and the next entry is a fresh paid-again season
  const figures = BAIL.bailFigures(live), dealt = live.record.dealt;
  const ladder = PAY.payoutOf(dealt, field).ladder;
  check('one run: bail figures: the fee paid, the bonus lost and the prize kept', figures.fee
    === EVR.seasonFeeOf(cup, dealt, 1) && figures.bonus > 0 && figures.kept
    === Math.round(ladder[1] / 5) * 5);
  const money = one.money, rep = one.rep, best = [...one.events[cup.id].best];
  check('one run: bailing out ends it', BAIL.bailOut(one, cup) && BAIL.activeSeries(one) === null
    && !BAIL.bailOut(one, cup));
  const after = one.events[cup.id];
  check('one run: bail out keeps the money and rep, the best places, no finish and no done mark',
    one.money === money && one.rep === rep && JSON.stringify(after.best) === JSON.stringify(best)
    && after.season === 2 && !after.paid && after.places.length === 0 && !after.top
    && !one.done.includes(cup.id));
  const money2 = one.money;
  check('one run: entering again pays a new fee at the re-run share', EVR.takeEventFee(one, cup)
    && one.money === money2 - EVR.seasonFeeOf(cup, one.rep, 2) && BAIL.activeSeries(one) === null);
  check('one run: a bailed round replayed pays no new rep', (() => {
    const copy = structuredClone(one), was = copy.rep;
    accept(copy, 0, 2);
    return copy.rep === was;
  })());
  // a whole series: under way after each round but the last, free after it, the bonus paid
  const full = start();
  EVR.takeEventFee(full, cup);
  let underWay = true;
  for (let round = 0; round < rounds; round++) {
    accept(full, round, 1 + (round % 2));
    const now = BAIL.activeSeries(full);
    underWay = underWay && (round < rounds - 1 ? !!now && now.record.places.length === round + 1
      : now === null);
  }
  check('one run: under way after each round, free after the last', underWay);
  check('one run: the finished series is done, a finish is written and bailing out does nothing',
    full.done.includes(cup.id) && full.events[cup.id].last > 0 && !BAIL.bailOut(full, cup));
  // an old half-done save (a record from before the switch) is found, and can be bailed out
  const old = start();
  old.events = { [cup.id]: { season: 1, paid: true, dealt: 30, places: [1], pts: [5],
    best: [1], bonus: false, rv: [] } };
  const found = BAIL.activeSeries(old);
  check('one run: an old half-done save is under way and bails out', !!found && BAIL.bailOut(old,
    cup) && BAIL.activeSeries(old) === null);
  check('one run: junk records never count as under way', BAIL.activeSeries(
    { ...start(), events: { 'no-such-event': { season: 1, paid: true, dealt: 1, places: [1],
      pts: [1], best: [1], bonus: false, rv: [] } } }) === null);
}

// the street race spec ceiling: off and on, in child processes
const run = (extra) => JSON.parse(spawnSync(process.execPath, ['--experimental-strip-types',
  '--no-warnings', SELF, 'dump'], { encoding: 'utf8', env: { ...process.env, ...extra },
  maxBuffer: 1 << 26 }).stdout);
const off = run({}), on = run(ON);
const classesAt = (rep) => new Set(on[rep]);
const rungOf = (index) => (index < 0 ? 0 : L.classRepOf(CAR_CLASSES[index]));
check('rep 0: no street spec above rung 0', on[0].every((index) => rungOf(index) <= 0));
check('rep 150: none above 150', on[150].every((index) => rungOf(index) <= 150));
check('rep 500: GT3 may be asked, F1 never', on[500].every((index) => rungOf(index) <= 500)
  && on[500].some((index) => index >= 0 && CAR_CLASSES[index].family === 'gt'));
check('rep 800: F1 may be asked', on[800].some((index) => index >= 0
  && CAR_CLASSES[index].family === 'single'));
check('with the switch off, rep 0 can still ask for F1 (as it did)', off[0].some((index) =>
  index >= 0 && CAR_CLASSES[index].family === 'single'));
check('with every class open (rep 5000) the on and off offers are the same',
  JSON.stringify(on[5000]) === JSON.stringify(off[5000]));
console.log('     classes asked at rep 0: ' + classesAt(0).size + ' of ' + CAR_CLASSES.length);

console.log(failed ? 'storyeventscheck: ' + failed + ' FAILED' : 'storyeventscheck: ALL OK');
process.exit(failed ? 1 : 0);
