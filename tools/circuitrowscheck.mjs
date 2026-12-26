// circuitrowscheck.mjs - node test of the ?morecircuits rows and the ?eventlimit rule (src/story/
// circuitrows.ts, events.ts limitOf): each row's venues are levels, its bracket has the cars (at
// least 5 roster cars fit it at stock, the one 4-car class excepted), the pool leaves no repeated
// car, the ladder rows are greyed under their rep and deal their mix without ?eventmix, a limit
// shuts out no stock car of its own event but shuts out a maxed Fiester, and with the switches
// off nothing changes. node tools/circuitrowscheck.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SELF = fileURLToPath(import.meta.url);
const ON = { MORECIRCUITS: '1', EVENTLIMIT: '1', STORYEVENTS: '1', STORY: '1' };

if (process.argv[2] === 'off') {
  const E = await import('../src/story/events.ts');
  console.log(JSON.stringify({ count: E.EVENTS.length, ids: E.EVENTS.map((each) => each.id),
    limit: E.fitsEvent(E.EVENTS.find((each) => each.id === 'cheap-hatch-cup'), 'fiester-mk7',
      { engine: 10, body: 10, suspension: 10, drivetrain: 10, quality: 10 }) }));
  process.exit(0);
}
Object.assign(process.env, ON);
const E = await import('../src/story/events.ts');
const L = await import('../src/story/eventladder.ts');
const { MORE_CIRCUITS } = await import('../src/story/circuitrows.ts');
const { LEVELS } = await import('../src/world/levels/index.ts');
const { addStageLevels } = await import('../src/stagegen.ts');
const { stockLevels } = await import('../src/carlevels.ts');
const { ROSTER } = await import('../src/cars.ts');
const { kindsOfField } = await import('../src/story/eventmix.ts');
addStageLevels();

let failed = 0;
const check = (what, ok, detail = '') => {
  console.log((ok ? 'ok   ' : 'FAIL ') + what + (detail ? ' - ' + detail : ''));
  if (!ok) failed++;
};
const LAP_M = (await import('../src/world/levels/laplengths.ts')).LAP_METRES;
const levelIds = new Set(LEVELS.map((level) => level.id));
const rosterIds = new Set(ROSTER.map((row) => row.id));
const MAX = { engine: 10, body: 10, suspension: 10, drivetrain: 10, quality: 10 };
const rows = MORE_CIRCUITS, ladder = rows.filter((each) => each.ladder);

check('15 rows: 10 lower end, 5 up the ladder', rows.length === 15 && ladder.length === 5);
check('the rows are in EVENTS with the switch on', rows.every((each) => E.EVENTS.includes(each)));
check('every venue is a level', rows.every((each) => each.venues.every((id) => levelIds.has(id))));
check('ids unique across all events', new Set(E.EVENTS.map((each) => each.id)).size
  === E.EVENTS.length);
check('every rep is on a rung and no event opens before its class', rows.every((each) =>
  L.LADDER.some((rung) => rung.rep === each.rep) && E.bandClassesOf(each).every((carClass) =>
    L.classRepOf(carClass) <= each.rep)));
check('every band is a class, one type', rows.every((each) => E.bandClassesOf(each).length
  === each.bands.length && new Set(E.bandClassesOf(each).map((carClass) => carClass.type)).size
  === 1));
check('3-5 rounds, at least 2 laps (the lower end 3 unless a lap is over 2.5 km)', rows.every(
  (each) => each.venues.length >= 3 && each.venues.length <= 5 && each.venues.every((id) =>
    E.lapsOf(each, id) >= (each.ladder || LAP_M[id] > 2500 ? 2 : 3))));

// the cars: pool minus your own model covers the field (no repeated car); at least 5 roster cars
// fit at stock (the Lightweight class has 4 cars in the game: the one exception)
for (const each of rows) {
  const pool = E.poolOf(each), fits = [...new Set(E.bandClassesOf(each).flatMap((carClass) =>
    carClass.cars))].filter((id) => rosterIds.has(id) && E.fitsEvent(each, id, stockLevels(id)));
  check(each.id + ': pool ' + pool.length + ' covers ' + each.rivals + ' rivals, ' + fits.length
    + ' roster cars fit', pool.length - 1 >= each.rivals && (fits.length >= 5
    || each.id === 'featherweight-frenzy'));
}
// the ladder rows: greyed under their rep, small or rough, kinds dealt, laps from the AI's lap
for (const each of ladder) {
  const lock = E.lockReasonOf(each, ['driving', 'ards'], each.rep - 1);
  check(each.id + ': greyed under rep ' + each.rep + ' (' + lock + '), open at it',
    lock === 'REP ' + each.rep && E.lockReasonOf(each, ['driving', 'ards'], each.rep) === '');
  const kinds = kindsOfField(each.mix, each.rivals, 5);
  check(each.id + ': its mix is dealt (' + [...new Set(kinds)].join('+') + ')',
    kinds.length === each.rivals && new Set(kinds).size > 1);
  check(each.id + ': laps follow the AI lap, round about 8 minutes', each.venues.every((id) =>
    each.lapSeconds?.[id] > 0 && E.lapsOf(each, id) >= 2 && Math.abs(E.lapsOf(each, id)
    * each.lapSeconds[id] - E.LADDER_ROUND_SECONDS) <= Math.max(each.lapSeconds[id] / 2,
    E.LADDER_ROUND_SECONDS * 0.5)));
}

// the limit: no stock car of any bracket is shut out of its own event; a maxed car is
let shut = [], limited = 0;
for (const each of E.EVENTS) {
  const limit = E.limitOf(each);
  if (!limit) continue;
  limited++;
  for (const carClass of E.bandClassesOf(each)) {
    for (const id of [...carClass.cars, ...(carClass.builds ?? [])]) {
      const stock = stockLevels(id.split(':')[0]);
      if (stock && (stock.engine > limit.engine || stock.body > limit.body)) shut.push(each.id
        + ':' + id);
    }
  }
}
check('the limit shuts out no stock car of its own event (' + limited + ' events have one)',
  limited > 0 && !shut.length, shut.join(' '));
const cheap = E.EVENTS.find((each) => each.id === 'cheap-hatch-cup');
check('a maxed Fiester is refused by CHEAP HATCH CUP with the words', !E.fitsEvent(cheap,
  'fiester-mk7', MAX) && E.fitsBracket(cheap, 'fiester-mk7', MAX) && E.limitReasonOf(cheap,
  'fiester-mk7', MAX) === 'TOO FAST FOR THIS ONE');
check('a stock Fiester and a car two levels up still fit', E.fitsEvent(cheap, 'fiester-mk7',
  stockLevels('fiester-mk7')) && E.fitsEvent(cheap, 'fiester-mk7', { ...stockLevels(
  'fiester-mk7'), engine: stockLevels('fiester-mk7').engine + 2 }));
const limits = E.EVENTS.filter((each) => E.limitOf(each)).map((each) => each.id + ' '
  + E.limitOf(each).engine + '/' + E.limitOf(each).body);
console.log('     engine/body limits: ' + limits.join(', '));

// switches off: today's events exactly, nothing refused
const off = JSON.parse(spawnSync(process.execPath, ['--experimental-strip-types', '--no-warnings',
  SELF, 'off'], { encoding: 'utf8', env: { ...process.env, MORECIRCUITS: '', EVENTLIMIT: '',
  STORYEVENTS: '', STORY: '' } }).stdout);
check('switches off: the first 19 events only, a maxed car still fits', off.count === E.EVENTS
  .length - rows.length && off.limit === true && off.ids.every((id) => E.EVENTS.some((each) =>
    each.id === id)));
console.log(failed ? 'circuitrowscheck: ' + failed + ' FAILED' : 'circuitrowscheck: ALL OK');
process.exit(failed ? 1 : 0);
