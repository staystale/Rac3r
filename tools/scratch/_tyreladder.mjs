// _tyreladder.mjs - neighbouring tyres on one circuit: the lone AI laps (tools/scratch/dw-ladder.mjs)
// on each tyre of a ladder, 3 flying laps, the median of three seeds; prints the lap, the seconds a
// minute each step up gains (negative: slower) beside the price step and the wear.
//   node tools/scratch/_tyreladder.mjs <level> <car> <wet 0..1> <tyre,tyre,...> [group]
//   env INTERTYRES=1 TYREBALANCE=1 are passed on to the runs
import { spawnSync } from 'node:child_process';
import { ROSTER, tyreFits, tyreOf } from '../../src/cars.ts';

const [level, car, wet, tyres, group = 'tarmac'] = process.argv.slice(2);
const median = (list) => [...list].sort((one, two) => one - two)[Math.floor(list.length / 2)];
const rows = [];
for (const tyre of tyres.split(',')) {
  // (a tyre that does not fit the car - class or rim - is not applied: the car drives on its own set,
  // so its lap would be the stock one: say so)
  if (!tyreFits(tyreOf(tyre), ROSTER.find((row) => row.id === car))) {
    rows.push({ tyre, lap: NaN, noFit: true });
    continue;
  }
  const out = spawnSync(process.execPath, [new URL('./dw-ladder.mjs', import.meta.url).pathname
    .replace(/^\/([A-Za-z]:)/, '$1'), level, car, tyre, '4', group], { encoding: 'utf8',
    env: { ...process.env, WET: wet, SEEDS: '1,2,3', LIMIT: '400' }, timeout: 300000 });
  const runs = out.stdout.split('\n').filter((line) => line.startsWith('{')).map((line) =>
    JSON.parse(line));
  if (!runs.length) { rows.push({ tyre, lap: NaN }); continue; }
  rows.push({ tyre, price: runs[0].price, wearK: runs[0].wearK, lap: median(runs.map((run) =>
    run.lap)), wear: median(runs.map((run) => run.wearMean)) });
}
let before = null;
console.log(`${level} ${car} wet ${wet} ${group}`);
for (const row of rows) {
  if (row.noFit) { console.log(row.tyre.padEnd(16), 'NO FIT on this car (rim or class): not run'); continue; }
  const gain = before && row.lap ? (before.lap - row.lap) / before.lap * 60 : null;
  console.log(row.tyre.padEnd(16), ('£' + row.price).padStart(6), 'wearK', String(row.wearK).padEnd(5),
    'lap', Number.isFinite(row.lap) ? row.lap.toFixed(2) : 'n/a', 'wear/lap', row.wear?.toFixed(4),
    gain === null ? '' : `step ${gain >= 0 ? '+' : ''}${gain.toFixed(2)} s/min`
      + (before.price !== undefined ? ` for ${row.price - before.price >= 0 ? '+' : ''}`
        + `£${row.price - before.price}` : ''));
  before = row;
}
