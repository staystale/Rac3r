// n28-ardslevels.mjs - THE ARDS LENT CARS BY LEVELS: power, weight, grip, steering lock and the class
// the car would meet in traffic (it must stay its road class), stock and as lent.
//   node tools/scratch/n28-ardslevels.mjs
import { LINK_NAMES } from './n28-link.mjs';
for (const name of LINK_NAMES) process.env[name.toUpperCase()] = '1';
const { levelMods, stockLevels, rallyLevels, RACE_BUILDS, peakPowerKw, STAT_NAMES } = await import('../../src/carlevels.ts');
const { levelSpecOf } = await import('../../src/levelspec.ts');
const { racingClassOf, classLabel } = await import('../../src/carclass.ts');
const { ARDS_LEGS } = await import('../../src/missions/ardsdata.ts');
const { ROSTER } = await import('../../src/cars.ts');
for (const id of ['wrz-awd', 'bmv-em5', 'porch-911-992']) {
  const row = ROSTER.find((each) => each.id === id), stock = stockLevels(id);
  console.log(id, 'race build', JSON.stringify(rallyLevels(id)), RACE_BUILDS[id] ?? '-');
  for (const levels of [stock, ARDS_LEGS.find((leg) => leg.car === id).levels]) {
    const m = levelMods(id, levels), spec = levelSpecOf(id, levels), kw = peakPowerKw(row.curve) * m.power, kg = row.mass * m.mass;
    console.log(' ', STAT_NAMES.map((stat) => levels[stat]).join('/'), kw.toFixed(0) + ' kW', kg.toFixed(0) + ' kg', (kw / kg * 1000).toFixed(0) + ' kW/t',
      'lat', m.gripLat.toFixed(3), 'long', m.gripLong.toFixed(3), 'mods', Object.entries(m).filter(([, v]) => v !== 1).map(([k, v]) => k + ' ' + (+v).toFixed(3)).join(' '),
      '| spec', Object.keys(spec).map((k) => k + '=' + (typeof spec[k] === 'object' ? '..' : spec[k])).join(' '), '| class', classLabel(racingClassOf(id, levels)));
  }
}
