// gr-rxstats.mjs - the RX Supercar class's cars at their race levels: power to weight (the race
// row), the measured 0-100 and top speed (carmeasure.ts, as the garage does), and the class they
// land in. node tools/scratch/gr-rxstats.mjs
import { levelMods, rallyBuildSpec, rallyLevels, rallyRowOf, peakPowerKw } from '../../src/carlevels.ts';
import { roadIdOf } from '../../src/raceversions.ts';
import { measureLaunchNow } from '../../src/carmeasure.ts';
import { CAR_CLASSES } from '../../src/carclass.ts';
import { ROSTER } from '../../src/cars.ts';

const klass = CAR_CLASSES.find((each) => each.family === 'rx' && each.type === 'Supercar');
console.log('key | race row kW kg kW/t | measured 0-100 s, top km/h | road car');
for (const key of [...klass.cars, ...(klass.builds || [])]) {
  const roadId = roadIdOf(key);
  const pure = !key.includes(':') && !rallyRowOf(key)?.id.includes(':') && ROSTER.find((r) => r.id === key)?.cls === 'rx';
  const row = pure ? ROSTER.find((r) => r.id === key) : rallyRowOf(key);
  const kw = peakPowerKw(row.curve);
  let fig;
  if (pure) fig = measureLaunchNow(roadId);
  else {
    const levels = rallyLevels(key);
    fig = measureLaunchNow(roadId, levelMods(key, levels), rallyBuildSpec(key, levels));
  }
  console.log(`${key} | ${kw.toFixed(0)} kW ${row.mass} kg ${(kw / row.mass * 1000).toFixed(0)} kW/t |`
    + ` ${fig.zeroTo100} s, ${fig.topKph} km/h | ${ROSTER.find((r) => r.id === roadId)?.name}`);
}
