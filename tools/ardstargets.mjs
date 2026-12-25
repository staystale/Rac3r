// ardstargets.mjs - the ARDS test's times to beat: for each of the test's circuits, a normal field
// of racing AI (tools/aifieldcheck.mjs: 6 cars, the 'game' difficulty = 1, dry, all in the lent
// car at its stock levels, 4 laps, two seeds), each car's BEST lap, the average of those, x 1.15.
//   node tools/ardstargets.mjs            (all three; one leg: node tools/ardstargets.mjs castle-cum)
// Prints every raw lap and the line to paste into src/missions/ardsdata.ts.
import { spawnSync } from 'node:child_process';

const LEGS = [['brands-snatch-indy', 'wrz-awd'], ['castle-cum', 'bmv-em5'],
  ['thruston', 'porch-911-992']];
const SEEDS = [7, 13], DIFFICULTY = 1, FIELD = 6, LAPS = 4, SLACK = 1.15;
const only = process.argv[2];
for (const [level, car] of LEGS.filter(([each]) => !only || each === only)) {
  const bests = [], firsts = [];
  for (const seed of SEEDS) {
    const run = spawnSync(process.execPath, ['tools/aifieldcheck.mjs', level, car,
      String(DIFFICULTY), String(FIELD), String(seed), String(LAPS)], { encoding: 'utf8',
      maxBuffer: 1 << 26 });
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
