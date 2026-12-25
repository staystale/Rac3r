// n25d-aspiration.mjs - 0-100 and top speed of the race versions whose engines are not turbo in
// life (the 208 R2, the Fabia R2), and of every other turbo race version beside them (they must
// not move): measured as the garage does (carmeasure.ts). node tools/scratch/n25d-aspiration.mjs
import { levelMods, rallyBuildSpec, rallyLevels } from '../../src/carlevels.ts';
import { roadIdOf, RACE_VERSIONS } from '../../src/raceversions.ts';
import { measureLaunchNow } from '../../src/carmeasure.ts';

const keys = process.argv[2] ? process.argv[2].split(',') : Object.keys(RACE_VERSIONS);
for (const key of keys) {
  const levels = rallyLevels(key);
  const fig = measureLaunchNow(roadIdOf(key), levelMods(key, levels), rallyBuildSpec(key, levels));
  console.log(key.padEnd(30), 'zeroTo100', fig.zeroTo100, 'top', fig.topKph);
}
