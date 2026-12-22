// racerowscheck.mjs - THE RACE VERSIONS CHECK (CLAUDE.md rule 12): a road car may have several race
// versions (src/raceversions.ts). This walks the whole roster and every race version and prints,
// for each, the family / type / band, the series class, the build levels, name, spec and the
// field it is dealt, so the table can be taken at one commit and compared with another:
//   node tools/racerowscheck.mjs --write FILE   write the table (JSON) for this commit
//   node tools/racerowscheck.mjs --diff FILE    compare this commit with a table written by
//                                               another one; exit 1 on any difference (with
//                                               --additions: new cars and versions are fine)
//   node tools/racerowscheck.mjs                the self checks: old saves load the same, every
//                                               version resolves, coverage of the tables
// The table is written with road ids only (a race version's key is cut to its road id), so a
// commit that keys its versions differently still compares. The self checks also add a second
// race version to one road car (in memory, never saved) and walk it through the whole chain.
import { readFileSync, writeFileSync } from 'node:fs';

// (the profile's store is the browser's: a stand-in the profile code can save to)
const store = new Map();
globalThis.localStorage = {
  getItem: (key) => store.get(key) ?? null,
  setItem: (key, value) => store.set(key, String(value)),
};

const { ROSTER } = await import('../src/cars.ts');
const carclass = await import('../src/carclass.ts');
const carlevels = await import('../src/carlevels.ts');
const racegrip = await import('../src/racegrip.ts');
const roadversions = await import('../src/roadversions.ts');
const buildpick = await import('../src/menu/buildpick.ts');
const versions = await import('../src/raceversions.ts').catch(() => null);
const { makeCar } = await import('../src/vehicle.ts');
const { TYRE_LOOK, paintStockOf } = await import('../src/carpaint.ts');
const { roadTyreLook } = await import('../src/roadrows.ts');
const { looksOf } = await import('../src/upgradelooks.ts');

const IS_NEW = !!versions;
const { CAR_CLASSES, carClassOf, classLabel, classMates, seriesOf, buildClassAt, carNameAt,
  buildNameOf } = carclass;
const { rallyLevels, rallyRowOf, rallyBuildSpec, stockLevels, levelMods, levelsOf,
  hasRallyBox } = carlevels;
const { isRoadVersion } = roadversions;

const label = (carClass) => (carClass ? `${carClass.family}/${classLabel(carClass)}` : '-');
const roadOf = (id) => String(id).split('#')[0].split(':')[0];
const roundAll = (value) => JSON.parse(JSON.stringify(value, (key, number) =>
  typeof number === 'number' ? Math.round(number * 1e6) / 1e6 : number));
// what a race version is called in this commit's API: the road id before, its key after
const refOf = (id) => (IS_NEW ? versions.defaultBuildOf(id) : id);

/**
 * Everything one car answers on the road side.
 * @param {string} id the roster id
 * @returns {object} the answers
 */
function roadAnswers(id) {
  const stock = stockLevels(id);
  return {
    cls: label(carClassOf(id)), isRoad: isRoadVersion(id), stock,
    spec: roundAll(makeCar(id).spec), tyreLook: TYRE_LOOK[id] ?? null, roadTyre: roadTyreLook(id),
    paint: paintStockOf(id), looksAtRace: versions && versions.defaultBuildOf(id) ? looksOf(id,
      carlevels.rallyLevels(id)) : null,
    mates: [...new Set(classMates(id, null).map(roadOf))].sort(),
    matesAtStock: [...new Set(classMates(id, stock).map(roadOf))].sort(),
  };
}

/**
 * Everything one race version answers.
 * @param {string} ref its key (a road id: its first version)
 * @returns {object} the answers
 */
function buildAnswers(ref) {
  const id = roadOf(ref), race = rallyLevels(ref), row = rallyRowOf(ref);
  const climbed = { ...race, engine: Math.max(1, race.engine - 1) };
  const pick = IS_NEW ? ref : true;
  return {
    race, rowId: row?.id && roadOf(row.id), rowName: row?.name, rowCls: row?.cls,
    series: label(seriesOf(ref)), name: buildNameOf(ref),
    classAtRace: label(buildClassAt(id, race)), classAtStock: label(buildClassAt(id,
      stockLevels(id))),
    classAtClimbed: label(buildClassAt(id, climbed)),
    tagged: carNameAt(ROSTER.find((each) => each.id === id), race, IS_NEW ? ref : undefined),
    spec: roundAll(rallyBuildSpec(ref, race)),
    specAtStock: roundAll(rallyBuildSpec(ref, stockLevels(id))),
    box: hasRallyBox(ref, race.drivetrain), mods: roundAll(levelMods(ref, race)),
    tyre: racegrip.raceTyreOf(ref),
    matesPicked: [...new Set(classMates(id, race, pick).map(roadOf))].sort(),
    matesRoad: [...new Set(classMates(id, race, IS_NEW ? null : false).map(roadOf))].sort(),
  };
}

/**
 * A saved profile of the current game, loaded through the picker's own code: the answers it gives
 * for one car (the version picked, its name, the launch option and the levels).
 * @param {string} id the road id
 * @param {object} saved the profile's fields for the car
 * @returns {object} the answers
 */
function saveAnswers(id, saved) {
  const profile = { unlocked: [id], active: id, lastLevel: 'test-track', ...saved };
  const row = ROSTER.find((each) => each.id === id);
  const picked = (buildpick.pickedBuild ?? buildpick.isBuildPicked)(profile, id);
  const opts = buildpick.pickOpts(profile, id);
  return {
    isBuild: !!picked, name: buildpick.pickedName(profile, row), asBuild: !!(opts.asBuild
      ?? opts.build),
    levels: levelsOf(id, (profile.levels || {})[id]), livery: (profile.livery || {})[id],
  };
}

/** @returns {object} each race version's car under the ways an old profile can stand */
function saves() {
  const out = {};
  for (const row of ROSTER) if (isRoadVersion(row.id) && rallyLevels(refOf(row.id))) {
    const race = rallyLevels(refOf(row.id)), livery = { [row.id]: { paint: '#123456', num: 7 } };
    const bump = { engine: Math.min(10, stockLevels(row.id).engine + 1) };
    out[row.id] = {
      pickedBuild: saveAnswers(row.id, { build: { [row.id]: true }, levels: { [row.id]: race },
        livery }),
      pickedRoad: saveAnswers(row.id, { build: { [row.id]: false }, livery }),
      roadWithRaceLevels: saveAnswers(row.id, { build: { [row.id]: false },
        levels: { [row.id]: race } }),
      noPickRaceLevels: saveAnswers(row.id, { levels: { [row.id]: race } }),
      noPickStock: saveAnswers(row.id, {}),
      noPickUpgraded: saveAnswers(row.id, { levels: { [row.id]: bump } }),
    };
  }
  return out;
}

/** @returns {object} the table: every roster car, every race version */
function table() {
  const out = { cars: {}, builds: {}, classes: {}, saves: saves() };
  for (const row of ROSTER) out.cars[row.id] = roadAnswers(row.id);
  // (a car's first version under its road id, the others under their keys)
  for (const row of ROSTER) if (rallyLevels(refOf(row.id))) {
    out.builds[row.id] = buildAnswers(refOf(row.id));
    for (const key of IS_NEW ? versions.buildKeysOf(row.id).slice(1) : []) {
      out.builds[key] = buildAnswers(key);
    }
  }
  for (const carClass of CAR_CLASSES) {
    out.classes[label(carClass) + '#' + carClass.cars[0]] = {
      cars: [...carClass.cars].sort(),
      builds: (carClass.builds || []).map(roadOf).sort(),
    };
  }
  return out;
}

/**
 * The differences between two tables, as lines.
 * @param {object} before the old table
 * @param {object} after the new table
 * @returns {string[]} lines
 */
function differences(before, after) {
  const lines = [], isAdditionOk = process.argv.includes('--additions');
  const walk = (path, left, right) => {
    if (isAdditionOk && (left === undefined || left === null)) return;
    // (a list of names may only grow: the class lists)
    if (isAdditionOk && Array.isArray(left) && left.every((entry) => typeof entry === 'string')
      && Array.isArray(right) && left.every((entry) => right.includes(entry))) return;
    if (left && right && typeof left === 'object' && typeof right === 'object') {
      for (const key of new Set([...Object.keys(left), ...Object.keys(right)])) {
        walk(path + '.' + key, left[key], right[key]);
      }
    } else if (JSON.stringify(left) !== JSON.stringify(right)) {
      lines.push(`${path}: ${JSON.stringify(left)} -> ${JSON.stringify(right)}`);
    }
  };
  walk('', before, after);
  return lines;
}

const arg = (flag) => process.argv[process.argv.indexOf(flag) + 1];

if (process.argv.includes('--write')) {
  const now = table();
  writeFileSync(arg('--write'), JSON.stringify(now, null, 1));
  const builds = Object.keys(now.builds).length;
  console.log(`wrote ${Object.keys(now.cars).length} cars, ${builds} race versions`);
} else if (process.argv.includes('--diff')) {
  const before = JSON.parse(readFileSync(arg('--diff'), 'utf8')), now = table();
  const lines = differences(before, roundAll(now));
  console.log(`cars ${Object.keys(now.cars).length}, race versions ${Object.keys(now.builds).length}`);
  console.log('differences: ' + lines.length);
  for (const line of lines.slice(0, 60)) console.log('  ' + line);
  process.exit(lines.length ? 1 : 0);
} else {
  const { runSelfChecks } = await import('./racerowsself.mjs');
  process.exit(await runSelfChecks());
}
