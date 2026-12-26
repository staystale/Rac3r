// classcheck.mjs - THE CAR CLASSES (src/carclass.ts): every class with its cars and
// its spread, and the coverage test (CLAUDE.md rule 12) - every roster car in exactly one class,
// every class's cars in the roster, every family a CLASSES id. Exit 1 on a gap.
//   node tools/classcheck.mjs             the table: power to weight (the row's torque curve and
//                                         mass) and the garage's saved 0-100 / top (src/carstats.ts)
//   node tools/classcheck.mjs --measure   0-100 / top measured now (tools/carstats.mjs, no write)
//   node tools/classcheck.mjs --grid      also deals a 19-car VS AI field for every car through
//                                         game/grid.ts aiCarIds with the switch on, and fails on
//                                         any AI car outside the player's class, or a car
//                                         that is never a rival (carclass.ts canBeRival)
//   node tools/classcheck.mjs --road     only the road cars' coverage (tools/verify.mjs): each road
//                                         car (a roster row of cls road) in exactly one class;
//                                         race versions are classes of their own, not counted
// Classes under 4 cars are marked "thin"; a one-car class races one-make.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const { ROSTER, CLASSES } = await import('../src/cars.ts');
const { CAR_CLASSES, classLabel, carClassOf, canBeRival } = await import('../src/carclass.ts');
const { CAR_STATS } = await import('../src/carstats.ts');
const { roadIdOf } = await import('../src/raceversions.ts');

// a class under this many cars is reported as thin (the owner's padding plan fills it)
const THIN_BELOW = 4;
// cars dealt per field in the --grid proof (a 20-car race: you and 19 AI)
const GRID_FIELD = 19;
// seeds dealt per car and mode in the never-a-rival proof
const RIVAL_SEEDS = 40;

/**
 * Peak power from a row's torque curve, kW.
 * @param {object} row a roster row
 * @returns {number} kW
 */
function peakKw(row) {
  let best = 0;
  for (const [rpm, torqueNm] of row.curve) best = Math.max(best, torqueNm * rpm * Math.PI / 30e3);
  return best;
}

/**
 * Fresh garage numbers for every car (tools/carstats.mjs in its no-write mode).
 * @returns {Record<string, {topKph: number, zeroTo100: number|null}>} by car id
 */
function measureAll() {
  const tool = fileURLToPath(new URL('./carstats.mjs', import.meta.url));
  const text = execFileSync(process.execPath, [tool, ROSTER.map((row) => row.id).join(',')],
    { encoding: 'utf8', maxBuffer: 1 << 24 });
  const stats = {};
  for (const line of text.split('\n')) {
    const match = line.match(/^(\S+)\s+(\{.*\})\s*$/);
    if (match) stats[match[1]] = JSON.parse(match[2]);
  }
  return stats;
}

/**
 * The coverage test: gaps between the class table and the roster.
 * @returns {string[]} the problems (empty when the table covers the roster exactly)
 */
function findGaps() {
  const problems = [], seen = new Map(), families = new Set(CLASSES.map((cls) => cls.id));
  const rosterIds = new Set(ROSTER.map((row) => row.id));
  for (const carClass of CAR_CLASSES) {
    const name = carClass.family + ' / ' + classLabel(carClass);
    if (!families.has(carClass.family)) problems.push(name + ': no such family');
    if (!carClass.cars.length && !(carClass.builds || []).length) problems.push(name + ': no cars');
    for (const carId of carClass.cars) {
      if (!rosterIds.has(carId)) problems.push(name + ': ' + carId + ' is not in the roster');
      if (seen.has(carId)) problems.push(carId + ' in two classes: ' + seen.get(carId) + ', ' + name);
      seen.set(carId, name);
    }
  }
  for (const row of ROSTER) if (!seen.has(row.id)) problems.push(row.id + ' has no class');
  return problems;
}

/**
 * The road coverage test: each road car (a roster row of cls road) is in exactly one class's
 * cars. A race version is a build key of a series' class, never counted against its road car.
 * @returns {string[]} the problems (empty when each road car is in exactly one class)
 */
function findRoadGaps() {
  const problems = [], roadRows = ROSTER.filter((row) => row.cls === 'road');
  for (const row of roadRows) {
    const homes = CAR_CLASSES.filter((carClass) => carClass.cars.includes(row.id))
      .map((carClass) => carClass.family + ' / ' + classLabel(carClass));
    if (homes.length !== 1) problems.push(row.id + ' is in ' + homes.length + ' classes'
      + (homes.length ? ': ' + homes.join(', ') : ''));
  }
  if (!problems.length) console.log(`road cars: ${roadRows.length}, each in exactly one class`);
  return problems;
}

/**
 * One class's lines: its cars with their numbers, and its spread.
 * @param {object} carClass the class
 * @param {Record<string, object>} stats garage numbers by car id
 * @returns {string} the text
 */
function describeClass(carClass, stats) {
  const cars = carClass.cars.map((carId) => {
    const row = ROSTER.find((entry) => entry.id === carId);
    const stat = stats[carId] || {};
    return { name: row ? row.name : carId, kwt: row ? peakKw(row) / row.mass * 1000 : NaN,
      zero: stat.zeroTo100 ?? null, top: stat.topKph ?? null };
  }).sort((one, two) => one.kwt - two.kwt);
  const powers = cars.map((car) => car.kwt), zeros = cars.map((car) => car.zero)
    .filter((value) => value != null);
  const count = cars.length;
  const tag = count === 1 ? ' (thin: one-make)' : count < THIN_BELOW ? ' (thin)' : '';
  const zeroSpread = zeros.length ? Math.min(...zeros) + '-' + Math.max(...zeros) + ' s ('
    + (Math.max(...zeros) - Math.min(...zeros)).toFixed(1) + ' s)' : '-';
  const kwts = count ? `${Math.round(Math.min(...powers))}-${Math.round(Math.max(...powers))}` : '-';
  const lines = [`${carClass.family} / ${classLabel(carClass)}: ${count} car${count === 1 ? '' : 's'}`
    + `${tag}   kW/t ${kwts}   0-100 ${zeroSpread}`];
  // (?roadversions: the road versions that join at their rally levels - _roadgaps.mjs measures them)
  const builds = (carClass.builds || []).map((key) => ROSTER.find((row) => row.id
    === roadIdOf(key))?.name ?? key);
  if (builds.length) lines.push(`    + at their rally levels: ${builds.join(', ')}`);
  for (const car of cars) {
    lines.push(`    ${car.name.padEnd(30)} ${String(Math.round(car.kwt)).padStart(4)} kW/t  `
      + `${String(car.zero ?? '-').padStart(5)} s  ${String(car.top ?? '-').padStart(4)} km/h`);
  }
  return lines.join('\n');
}

/**
 * The --grid proof: a VS AI field for every car, dealt by the game's own aiCarIds.
 * @returns {{wrong: string[], rivals: string[]}} AI cars dealt outside the player's class, and
 * dealt cars that are never a rival
 */
async function checkGrids() {
  const { aiCarIds } = await import('../src/game/grid.ts');
  const { game, shared } = await import('../src/game/state.ts');
  const wrong = [], rivals = [];
  shared.aiCarMode = 'class';
  for (const row of ROSTER) {
    game.car = { spec: { id: row.id } };
    const mine = carClassOf(row.id);
    for (const dealt of aiCarIds(GRID_FIELD, 7)) {
      if (carClassOf(dealt) !== mine) wrong.push(row.id + ' got ' + dealt);
    }
    // a car that is never a rival is never dealt: many seeds, the class deal, the event pool
    // (a Story round's) and the same-car setup
    for (const mode of ['class', 'pool', 'same']) {
      shared.aiCarMode = mode === 'same' ? 'same' : 'class';
      shared.aiPool = mode === 'pool' ? (mine ? mine.cars.slice() : null) : null;
      for (let seed = 1; seed <= RIVAL_SEEDS; seed++) {
        for (const dealt of aiCarIds(GRID_FIELD, seed)) {
          if (!canBeRival(dealt)) rivals.push(row.id + ' (' + mode + ') dealt ' + dealt);
        }
      }
    }
    shared.aiPool = null;
    shared.aiCarMode = 'class';
  }
  return { wrong, rivals };
}

if (process.argv.includes('--road')) {
  const roadGaps = findRoadGaps();
  if (roadGaps.length) console.log('GAPS:\n  ' + roadGaps.join('\n  '));
  process.exit(roadGaps.length ? 1 : 0);
}
const measure = process.argv.includes('--measure');
const stats = measure ? measureAll() : CAR_STATS;
console.log(`car classes: ${CAR_CLASSES.length}; 0-100 / top `
  + (measure ? 'measured now' : 'from src/carstats.ts (saved)') + '\n');
for (const carClass of CAR_CLASSES) console.log(describeClass(carClass, stats) + '\n');
const thin = CAR_CLASSES.filter((carClass) => carClass.cars.length < THIN_BELOW).length;
const single = CAR_CLASSES.filter((carClass) => carClass.cars.length === 1).length;
console.log(`thin (under ${THIN_BELOW} cars): ${thin}; one-make (one car): ${single}`);
const gaps = findGaps();
if (process.argv.includes('--grid')) {
  const { wrong, rivals } = await checkGrids();
  console.log(`VS AI fields: ${ROSTER.length} cars x ${GRID_FIELD} AI dealt, `
    + `${wrong.length} outside the class`);
  console.log(`never-a-rival cars dealt: ${rivals.length} (${ROSTER.length} cars x 3 modes x `
    + `${RIVAL_SEEDS} seeds x ${GRID_FIELD} AI)`);
  gaps.push(...wrong.slice(0, 20), ...rivals.slice(0, 20));
}
console.log(gaps.length ? 'GAPS:\n  ' + gaps.join('\n  ') : 'coverage: every car in exactly one class');
process.exit(gaps.length ? 1 : 0);
