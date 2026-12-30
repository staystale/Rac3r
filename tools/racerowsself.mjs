// racerowsself.mjs - the self checks of tools/racerowscheck.mjs: the race versions' tables walked
// whole (CLAUDE.md rule 12), the old saves, and a SECOND race version added to one road car in
// memory and walked through the chain (key, levels, row, class, series, tyre, aero, the picker's
// listing, the field it is dealt, the saved pick, the fuel class). Nothing is written.
import { ROSTER } from '../src/cars.ts';
import { BATCH3_RALLY } from '../src/newcars4.ts';

const carclass = await import('../src/carclass.ts');
const carlevels = await import('../src/carlevels.ts');
const racegrip = await import('../src/racegrip.ts');
const versions = await import('../src/raceversions.ts');
const roadversions = await import('../src/roadversions.ts');
const buildpick = await import('../src/menu/buildpick.ts');
const fuel = await import('../src/game/fuel.ts');

let bad = 0;
const check = (name, ok) => {
  console.log((ok ? 'ok   ' : 'FAIL ') + name);
  if (!ok) bad++;
};
const same = (left, right) => JSON.stringify(left) === JSON.stringify(right);

/** Every race version against every table it must be in. */
function coverage() {
  const keys = Object.keys(versions.RACE_VERSIONS);
  const gaps = [];
  for (const key of keys) {
    const road = versions.roadIdOf(key), version = versions.RACE_VERSIONS[key];
    const holders = carclass.CAR_CLASSES.filter((each) => (each.builds || []).includes(key));
    const problems = [
      // (a road version, or a plain roster car whose stock levels are its road levels)
      !roadversions.isRoadVersion(road) && !carlevels.stockLevels(road) && 'no road stock',
      !ROSTER.some((row) => row.id === road) && 'no roster car',
      carclass.carClassOf(road)?.family !== 'road' && 'road car not in a road class',
      !carlevels.rallyRowOf(key) && 'no race row',
      holders.length !== 1 && `${holders.length} classes list it`,
      !version.tag && 'no tag',
      !(version.levels.length === 5 && version.levels.every((level) => level >= 1 && level <= 10))
        && 'bad levels',
      !racegrip.raceTyreOf(key) && versions.seriesIdOf(key) !== 'folk' && 'no series tyre',
    ].filter(Boolean);
    if (problems.length) gaps.push(`${key}: ${problems.join(', ')}`);
  }
  check(`coverage: ${keys.length} race versions, each in every table (${gaps.length} gaps)`,
    gaps.length === 0);
  gaps.forEach((gap) => console.log('     ' + gap));
  const pairs = ROSTER.filter((row) => roadversions.isRoadVersion(row.id));
  const lacking = pairs.filter((row) => !versions.defaultBuildOf(row.id)).map((row) => row.id);
  check(`every road version has a race version (${pairs.length}; lacking ${lacking})`,
    lacking.length === 0);
  check('no roster id holds a key or AI separator',
    ROSTER.every((row) => !/[:#]/.test(row.id)));
}

/** A reference names the right version. */
function resolving() {
  const key = Object.keys(versions.RACE_VERSIONS)[0], road = versions.roadIdOf(key);
  check('a key resolves to itself', versions.resolveBuild(key) === key);
  check('a road id resolves to its first version', versions.resolveBuild(road) === key);
  check("an AI's id#n resolves to the first version", versions.resolveBuild(road + '#7') === key);
  check('an unknown id has no version', versions.resolveBuild('hatch-fwd') === null
    && versions.resolveBuild(undefined) === null);
}

/** A profile written when a car had one race version loads as it did. */
function oldSaves() {
  const key = 'flabia-r5:r5', race = carlevels.rallyLevels(key);
  const load = (profile) => buildpick.pickedBuild({ unlocked: [], active: '', lastLevel: '',
    ...profile }, 'flabia-r5');
  check('old save: true is the first version', load({ build: { 'flabia-r5': true } }) === key);
  check('old save: false is the road car', load({ build: { 'flabia-r5': false } }) === null);
  check('old save: no pick at race levels is the first version',
    load({ levels: { 'flabia-r5': race } }) === key);
  check('old save: no pick at stock is the road car', load({}) === null);
  check('a pick of another car\'s version is not used',
    load({ build: { 'flabia-r5': 'adumb-r2:rally' } }) === null);
}

/** Adds 'flabia-r5:wrc' (a GT-class row, to see the fuel class change) in memory. */
function addSecondVersion() {
  const first = BATCH3_RALLY.find((row) => row.id === 'flabia-r5');
  const key = 'flabia-r5:wrc', row = { ...first, id: key, name: 'Test WRC', cls: 'gt' };
  delete row.aeroK;
  BATCH3_RALLY.push(row);
  versions.RACE_VERSIONS[key] = { tag: 'WRC', levels: [8, 8, 8, 8, 8], takesRaceDrive: true };
  versions.buildKeysOf('flabia-r5').push(key);
  const wrc = { family: 'rally', type: 'WRC', band: '', cars: [], builds: [key] };
  carclass.CAR_CLASSES.push(wrc);
  return { key, wrc, row };
}

/** The second version through the chain, the first untouched. */
function secondVersion() {
  // (the Flabia may already hold later versions: the new one goes after all of them)
  const firstKey = 'flabia-r5:r5', before = [...versions.buildKeysOf('flabia-r5')];
  const { key, wrc } = addSecondVersion();
  const road = ROSTER.find((row) => row.id === 'flabia-r5');
  check('two versions listed in order', same(versions.buildKeysOf('flabia-r5'), [...before, key]));
  check('the bare id is still the first', versions.defaultBuildOf('flabia-r5') === firstKey
    && same(carlevels.rallyLevels('flabia-r5'), carlevels.rallyLevels(firstKey)));
  check('own levels', same(Object.values(carlevels.rallyLevels(key)), [8, 8, 8, 8, 8])
    && carlevels.rallyLevels(firstKey).engine === 7);
  check('own row', carlevels.rallyRowOf(key).name === 'Test WRC'
    && carlevels.rallyRowOf('flabia-r5').name === 'Skode Flabia R5');
  check('own class', carclass.seriesOf(key) === wrc
    && carclass.seriesOf(firstKey) !== wrc && carclass.seriesOf('flabia-r5')?.type === '4WD turbo');
  check('own tyre and aero', racegrip.raceTyreOf(key) === 'gravel'
    && racegrip.raceAeroOf(key, {})?.aeroK === 1.4 && racegrip.raceAeroOf(firstKey, {})?.aeroK === 1.3);
  check('the road car is listed as itself and once per version',
    same(carclass.listingsOf(road, 'rally', 'WRC'), [key])
    && same(carclass.listingsOf(road, 'rally', '4WD turbo'), [firstKey])
    && same(carclass.listingsOf(road, 'ALL', 'ALL'), [null]));
  check('the field follows the picked version',
    carclass.classMates('flabia-r5', null, key).includes(key)
    && !carclass.classMates('flabia-r5', null, key).includes(firstKey)
    && carclass.classMates('flabia-r5', null, firstKey).includes(firstKey)
    && !carclass.classMates('flabia-r5', null, firstKey).includes(key));
  check('its levels by version', carclass.buildAt('flabia-r5', carlevels.rallyLevels(firstKey))
    === firstKey);
  check('spec takes the race drive', carlevels.rallyBuildSpec(key, carlevels.rallyLevels(key))
    ?.drive === carlevels.rallyRowOf(key).drive);
  check('mods are numbers',
    Object.values(carlevels.levelMods(key, carlevels.rallyLevels(key)))
      .every((value) => typeof value !== 'number' || !Number.isNaN(value)));
  picking(key, firstKey);
  fueling(key, firstKey);
}

/** The saved pick of the second version. */
function picking(key, firstKey) {
  const profile = { unlocked: [], active: 'flabia-r5', lastLevel: '' };
  buildpick.setBuildPicked(profile, 'flabia-r5', key);
  check('a pick of the second version is saved as its key', profile.build['flabia-r5'] === key
    && buildpick.pickedBuild(profile, 'flabia-r5') === key
    && buildpick.pickOpts(profile, 'flabia-r5').build === key);
  check('its name and class', buildpick.pickedName(profile, ROSTER.find((row) => row.id
    === 'flabia-r5')) === 'Test WRC' && buildpick.pickedCls(profile, 'flabia-r5') === 'gt');
  buildpick.setBuildPicked(profile, 'flabia-r5', firstKey);
  check('switching back', buildpick.pickedBuild(profile, 'flabia-r5') === firstKey
    && buildpick.pickedCls(profile, 'flabia-r5') === 'rally');
  buildpick.setBuildPicked(profile, 'flabia-r5', null);
  check('road car', buildpick.pickedBuild(profile, 'flabia-r5') === null
    && profile.build['flabia-r5'] === false);
}

/** The fuel class of the version a car runs. */
function fueling(key, firstKey) {
  const car = (build, levels) => ({ spec: { id: 'flabia-r5#3', mass: 1000 }, mods: { mass: 1 },
    vx: 0, vy: 0, build, levels });
  check('fuel: the GT-class version carries a GT tank', fuel.rateOf(car(key)).tankL === 120);
  check('fuel: the rally version and the road car a road tank',
    fuel.rateOf(car(firstKey)).tankL === 60 && fuel.rateOf(car(null)).tankL === 60
    && fuel.rateOf(car(undefined)).tankL === 60);
}

/** @returns {Promise<number>} the exit code */
export async function runSelfChecks() {
  coverage();
  resolving();
  oldSaves();
  secondVersion();
  console.log(bad ? `${bad} FAILED` : 'ALL OK');
  return bad ? 1 : 0;
}
