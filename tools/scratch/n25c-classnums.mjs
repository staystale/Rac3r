// n25-classnums.mjs - the numbers of the rally classes touched by car batch 19 chunk 5: power to
// weight (race row), measured 0-100 and top speed (carmeasure.ts, as the garage does).
// node tools/scratch/n25-classnums.mjs
import { levelMods, rallyBuildSpec, rallyLevels, rallyRowOf, peakPowerKw }
  from '../../src/carlevels.ts';
import { roadIdOf } from '../../src/raceversions.ts';
import { measureLaunchNow } from '../../src/carmeasure.ts';
import { CAR_CLASSES } from '../../src/carclass.ts';
import { ROSTER } from '../../src/cars.ts';

const WANT = [['rally', 'Rally4 / R2'], ['rally', 'Kit car']];
for (const [family, type] of WANT) {
  for (const klass of CAR_CLASSES.filter((each) => each.family === family && each.type === type)) {
    const all = [...klass.cars, ...(klass.builds || [])];
    console.log(`\n${family} / ${type} ${klass.band}: ${all.length} cars`);
    const stats = [];
    for (const key of all) {
      const roadId = roadIdOf(key);
      const levels = rallyLevels(key);
      const row = levels ? rallyRowOf(key) : ROSTER.find((each) => each.id === key);
      const kw = peakPowerKw(row.curve);
      const fig = levels
        ? measureLaunchNow(roadId, levelMods(key, levels), rallyBuildSpec(key, levels))
        : measureLaunchNow(roadId);
      stats.push({ ratio: kw / row.mass * 1000, zero: fig.zeroTo100 });
      console.log(`  ${key.padEnd(28)} ${kw.toFixed(0).padStart(4)} kW ${String(row.mass).padStart(5)}`
        + ` kg ${(kw / row.mass * 1000).toFixed(0).padStart(4)} kW/t  0-100 ${fig.zeroTo100} s`
        + `  top ${fig.topKph}  ${ROSTER.find((each) => each.id === roadId)?.name}`);
    }
    const ratios = stats.map((each) => each.ratio), zeros = stats.map((each) => each.zero);
    console.log(`  band: kW/t ${Math.min(...ratios).toFixed(0)}-${Math.max(...ratios).toFixed(0)}`
      + `  0-100 ${Math.min(...zeros)}-${Math.max(...zeros)} s`);
  }
}
