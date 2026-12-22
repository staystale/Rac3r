// _raceownstats.mjs - the garage's POWER and 0-100 of the race versions whose own levels do not
// reach their road car's stock ENGINE, at their race levels (measured as the garage does):
//   node tools/scratch/_raceownstats.mjs            (RACEOWNSTATS=1 for ?raceownstats)
const store = new Map();
globalThis.localStorage = {
  getItem: (key) => store.get(key) ?? null,
  setItem: (key, value) => store.set(key, String(value)),
};
const { levelMods, rallyLevels, rallyBuildSpec, peakPowerKw } = await import(
  '../../src/carlevels.ts');
const { makeCar } = await import('../../src/vehicle.ts');
const { measureLaunchNow } = await import('../../src/carmeasure.ts');
const KEYS = ['maclaren-720s:gt3', 'em3-e46:drift', 'seat-leeon:btcc', 'hatch-rwd:btcc',
  'sarb-900folk:folk'];
for (const key of KEYS) {
  const road = key.split(':')[0], levels = rallyLevels(key), mods = levelMods(key, levels);
  const { zeroTo100 } = measureLaunchNow(road, mods, rallyBuildSpec(key, levels));
  const kw = Math.round(peakPowerKw(makeCar(road).spec.curve) * mods.power);
  console.log(`${key} ${kw} kW 0-100 ${zeroTo100}`);
}
process.exit(0);
