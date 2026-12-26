// ardstargets.mjs - the ARDS test's times to beat: for each of the test's circuits, a normal field
// of racing AI (tools/aifieldcheck.mjs: 6 cars, the 'game' difficulty = 1, dry, all in the lent
// car at the leg's levels and on its tyre, 4 laps, two seeds), each car's BEST lap, the average of those, x 1.15.
//   node tools/ardstargets.mjs            (all three; one leg: node tools/ardstargets.mjs castle-cum;
//   STOCK=1: the cars at their stock levels on the factory tyre, to compare;
//   TYRES=a,b,c: another tyre for each leg, to compare)
// Prints every raw lap and the line to paste into src/missions/ardsdata.ts.
import { spawnSync } from 'node:child_process';
import { ARDS_LEGS } from '../src/missions/ardsdata.ts';

const SEEDS = [7, 13], DIFFICULTY = 1, FIELD = 6, LAPS = 4, SLACK = 1.15;
const only = process.argv[2];
for (const leg of ARDS_LEGS.filter((each) => !only || each.levelId === only)) {
  const level = leg.levelId, car = leg.car;
  const lent = process.env.STOCK ? {} : { LEVELS: Object.values(leg.levels).join(','),
    TYRE: process.env.TYRES?.split(',')[ARDS_LEGS.indexOf(leg)] ?? leg.tyre };
  const bests = [], firsts = [];
  for (const seed of SEEDS) {
    const run = spawnSync(process.execPath, ['tools/aifieldcheck.mjs', level, car,
      String(DIFFICULTY), String(FIELD), String(seed), String(LAPS)], { encoding: 'utf8',
      maxBuffer: 1 << 26, env: { ...process.env, ...lent } });
    for (const line of run.stdout.split('\n')) {
      const found = /laps (\d+) \[([^\]]*)\]/.exec(line);
      if (!found) continue;
      const laps = found[2].split(',').map(Number).filter((each) => each > 0);
      if (laps.length < 2) continue;
      console.log(`  ${level} ${car} seed ${seed}: ${laps.map((each) => each.toFixed(1)).join(' ')}`);
      bests.push(Math.min(...laps));
      firsts.push(laps[0]);
    }
  }
  const mean = (list) => list.reduce((sum, each) => sum + each, 0) / list.length;
  console.log(`${level} ${car}: ${bests.length} cars, mean best ${mean(bests).toFixed(2)} s, `
    + `mean first lap ${mean(firsts).toFixed(2)} s, TARGET x${SLACK} = `
    + `${(mean(bests) * SLACK).toFixed(1)} s`);
}
