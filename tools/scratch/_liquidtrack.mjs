// _liquidtrack.mjs - MEASURE ONLY: the ONE wheel rule of the four liquids (?oneliquid, run with
// ONELIQUID=1; without it the old rules run), driven through the game's own wear code with one
// wheel along a line of points every 0.25 m (a fresh car each pass):
//  1. passes until the small square under the wheel is clear (with the switch off: until the cell
//     is; mean over 400, per liquid)
//  2. how far a wheel that drove out of a 5-cell block carries it on dry tarmac: metres from the
//     block's end to the last small square laid (mean, and the most), and squares laid (mean)
// node tools/scratch/_liquidtrack.mjs
import * as L from '../../src/lab.ts';
import { WEATHER, setWetness, setRain, startWeather } from '../../src/world/weather.ts';
import { notePass } from '../../src/world/pass.ts';
import { spillOil } from '../../src/world/oil.ts';
import { liquidCoverAt } from '../../src/world/liquids.ts';
import { wearMap, getCell, WEAR_CELL } from '../../src/world/wear.ts';

startWeather({ mode: 'dry', season: 2, seed: 1 });
WEATHER.trackC = 20; WEATHER.tempC = 20; setWetness(0); setRain(0);
L.setLevel('sandbox');
const KINDS = ['wet', 'oil', 'fuel', 'milk'];
let clockMs = 0;
function find(id) {
  for (let gx = -260; gx < 260; gx += WEAR_CELL) for (let gy = -260; gy < 260; gy += WEAR_CELL) {
    L.clearWear();
    const cell = getCell(Math.floor(gx / WEAR_CELL), Math.floor(gy / WEAR_CELL), true);
    if (cell && cell.base === id && !cell.cover && !cell.fixed) return [(cell.cx + 0.5) * WEAR_CELL, (cell.cy + 0.5) * WEAR_CELL];
  }
  return null;
}
function lay(x, y, kind) {
  if (kind === 'wet') {
    const cell = getCell(Math.floor(x / WEAR_CELL), Math.floor(y / WEAR_CELL), true);
    Object.assign(cell, { cover: 'wet', standing: true, dry: 0, passes: 0, scrub: 0, current: 'wet', orig: cell.base });
  } else spillOil(x, y, 3, kind);
}
/** One wheel along +x from x0 to x1 at height y, a fresh car. */
function drive(x0, x1, y, tyreC = 18) {
  const car = { vx: 10, vy: 0 };
  notePass(car, 0, 0.3, 0);
  clockMs += 1000;
  for (let x = x0; x <= x1; x += 0.25) L.recordWearAt(x, y, null, (clockMs += 30), tyreC);
}
const at = find('tarmac');
console.log('1. PASSES until the small square under the wheel is clear (mean of 400)');
for (const kind of KINDS) for (const tyreC of [18, 120]) {
  let sum = 0;
  for (let trial = 0; trial < 400; trial++) {
    L.clearWear();
    lay(at[0], at[1], kind);
    const cell = getCell(Math.floor(at[0] / WEAR_CELL), Math.floor(at[1] / WEAR_CELL), true);
    let passes = 0;
    while (passes < 80 && liquidCoverAt(cell, at[0], at[1]) === kind) { drive(at[0] - 1.2, at[0] + 1.2, at[1], tyreC); passes++; }
    sum += passes;
  }
  console.log(`  ${kind.padEnd(4)} tyre ${String(tyreC).padStart(3)}C: ${(sum / 400).toFixed(2)} passes`);
}
console.log('2. SMEAR: a wheel out of a 5-cell block onto dry tarmac (mean of 300; m from the block end)');
for (const kind of KINDS) {
  let far = 0, most = 0, squares = 0;
  const trials = 300, endX = at[0] + 2.5 * WEAR_CELL;
  for (let trial = 0; trial < trials; trial++) {
    L.clearWear();
    for (let col = -2; col <= 2; col++) for (let row = -1; row <= 1; row++) lay(at[0] + col * WEAR_CELL, at[1] + row * WEAR_CELL, kind);
    drive(at[0] - 2.5 * WEAR_CELL - 1, endX + 14, at[1]);
    let last = 0, count = 0;
    for (const cell of wearMap.values()) {
      if (cell.cover !== kind) continue;
      for (let i = 0; i < 9; i++) {
        const sx = cell.cx * WEAR_CELL + (i % 3) * 0.5 + 0.25, sy = cell.cy * WEAR_CELL + Math.floor(i / 3) * 0.5 + 0.25;
        if (sx > endX && Math.abs(sy - at[1]) < 3 && liquidCoverAt(cell, sx, sy) === kind) { count++; last = Math.max(last, sx - endX + 0.25); }
      }
    }
    far += last; most = Math.max(most, last); squares += count;
  }
  console.log(`  ${kind.padEnd(4)}: last square ${(far / trials).toFixed(2)} m past the end on average (most ${most.toFixed(2)} m), ${(squares / trials).toFixed(2)} squares laid`);
}
process.exit(0);
