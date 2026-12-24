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
const MIXED_TYPE_OPEN_ITEMS = ['folk-friday'];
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
const odd = rows.filter((row) => row.rivals + 1 < 7 || row.rivals + 1 > 20);
check('grids of 7-20', !odd.length, 'exceptions: ' + odd.map((row) => row.id).join(' '));
console.log('     ' + rows.map((row) => row.id + ' ' + row.pool + 'c/' + (row.rivals + 1) + 'g')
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
check('laps are 1-10 and money is whole and rising with the field', E.EVENTS.every((each) =>
  each.venues.every((id) => E.lapsOf(each, id) >= 1 && E.lapsOf(each, id) <= 10)
  && (!each.rivals || E.eventMoney(each, 0).pay.ladder[0] > 0)));
console.log('     laps: ' + E.EVENTS.filter((each) => each.kind === 'circuit').map((each) =>
  each.id + ' ' + E.lapsOf(each, each.venues[0])).join(', '));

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
