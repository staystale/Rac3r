// ge-wrcstats.mjs - the WRC class's twelve race versions at their race levels: power to weight
// (the race row), the measured 0-100 and top speed (carmeasure.ts, as the garage does), and the
// class they land in. node tools/scratch/ge-wrcstats.mjs
import { levelMods, rallyBuildSpec, rallyLevels, rallyRowOf, peakPowerKw } from '../../src/carlevels.ts';
import { RACE_VERSIONS, roadIdOf } from '../../src/raceversions.ts';
import { measureLaunchNow } from '../../src/carmeasure.ts';
import { buildClassAt, classLabel, seriesOf } from '../../src/carclass.ts';
import { ROSTER } from '../../src/cars.ts';

const keys = Object.keys(RACE_VERSIONS).filter((key) => (process.env.SUFFIX ? key.endsWith(process.env.SUFFIX) : key.endsWith(':wrc')));
console.log('key | race row kW kg kW/t | measured 0-100 s, top km/h | lands in (levels) / series');
for (const key of keys) {
  const roadId = roadIdOf(key), row = rallyRowOf(key), levels = rallyLevels(key);
  const mods = levelMods(key, levels), spec = rallyBuildSpec(key, levels);
  const fig = measureLaunchNow(roadId, mods, spec);
  const kw = peakPowerKw(row.curve);
  const landed = buildClassAt(roadId, levels);
  const series = seriesOf(key);
  console.log(`${key} | ${kw.toFixed(0)} kW ${row.mass} kg ${(kw / row.mass * 1000).toFixed(0)} kW/t |`
    + ` ${fig.zeroTo100} s, ${fig.topKph} km/h | ${landed ? landed.family + '/' + classLabel(landed) : 'none'}`
    + ` / ${series ? series.family + '/' + classLabel(series) : 'none'}`
    + ` | road ${ROSTER.find((each) => each.id === roadId)?.name}`);
}
