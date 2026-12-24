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
import { liquidCoverAt, liquidIsThin } from '../../src/world/liquids.ts';
import { wearMap, getCell, WEAR_CELL, sweepWheel } from '../../src/world/wear.ts';
import { makeWheelSeen } from '../../src/world/wheels.ts';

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
/** The west end of a strip of bare tarmac, `wide` m along x and `tall` m across, at its middle row. */
function findStrip(wide, tall) {
  for (let gx = -260; gx < 260; gx += WEAR_CELL) for (let gy = -260; gy < 260; gy += WEAR_CELL) {
    let ok = true;
    for (let x = 0; x < wide && ok; x += WEAR_CELL) for (let y = 0; y < tall && ok; y += WEAR_CELL) {
      L.clearWear();
      const cell = getCell(Math.floor((gx + x) / WEAR_CELL), Math.floor((gy + y) / WEAR_CELL), true);
      ok = !!cell && cell.base === 'tarmac' && !cell.cover && !cell.fixed;
    }
    if (ok) return [gx, gy + tall / 2];
  }
  return null;
}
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
console.log('1b. TRACK FROM THE FIRST PASS: squares under the wheel thinned or gone after ONE pass (of 400)');
for (const kind of KINDS) {
  let shown = 0;
  for (let trial = 0; trial < 400; trial++) {
    L.clearWear();
    lay(at[0], at[1], kind);
    const cell = getCell(Math.floor(at[0] / WEAR_CELL), Math.floor(at[1] / WEAR_CELL), true);
    drive(at[0] - 1.2, at[0] + 1.2, at[1]);
    if (liquidIsThin(cell, at[0], at[1]) || liquidCoverAt(cell, at[0], at[1]) === null) shown++;
  }
  console.log(`  ${kind.padEnd(4)}: ${shown} of 400`);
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
console.log('3. TRAIL COLOURS: the four blocks as the pictures lay them (water, oil / fuel, milk in two rows), ONE car driven through each block in turn, 3 rounds, teleported between runs; every liquid square must be the liquid driven through there (top row: water in the west half, fuel in the east; bottom: oil, milk)');
{
  const rowOf = { wet: 0, fuel: 0, oil: 1, milk: 1 };
  L.clearWear();
  const spots = [['wet', 5, -2.8], ['oil', 5, 2.8], ['fuel', 23, -2.8], ['milk', 23, 2.8]];
  const strip = findStrip(46, 14);
  console.log('  tarmac strip at', strip && strip.join(','));
  const base = strip[1], west = strip[0];
  L.clearWear();
  for (const [kind, x0, dy] of spots) for (let col = 0; col < 5; col++) for (let row = 0; row < 2; row++) {
    lay(west + x0 + (col + 0.5) * WEAR_CELL, base + dy + (row - 0.5) * WEAR_CELL, kind);
  }
  const car = { vx: 10, vy: 0 };
  for (let round = 0; round < 3; round++) for (const [kind, x0, dy] of spots) {
    notePass(car, 0, 0.3, 0);
    clockMs += 1000;
    for (let x = west + x0 - 5; x <= west + x0 + 12; x += 0.25) L.recordWearAt(x, base + dy, null, (clockMs += 30), 18);
  }
  let squares = 0, wrong = 0;
  const spread = {};
  for (const cell of wearMap.values()) {
    if (!cell.cover || !(cell.cover in rowOf)) continue;
    for (let i = 0; i < 9; i++) {
      const sx = cell.cx * WEAR_CELL + (i % 3) * 0.5 + 0.25, sy = cell.cy * WEAR_CELL + Math.floor(i / 3) * 0.5 + 0.25;
      if (liquidCoverAt(cell, sx, sy) !== cell.cover) continue;
      squares++;
      const where = cell.cover + (sy > base ? ' bottom' : ' top');
      spread[where] = (spread[where] || 0) + 1;
      const want = sy > base ? (sx < west + 23 ? 'oil' : 'milk') : (sx < west + 23 ? 'wet' : 'fuel');
      if (cell.cover !== want) wrong++;
    }
  }
  console.log(`  ${squares} liquid squares, ${wrong} of another liquid than was driven through there`, JSON.stringify(spread));
}
console.log('4. A TRAILER: six wheels on three axles 1.3 m apart (the way world/trailwear.ts sweeps them, two tyre indexes shared) through a 5-cell block onto dry tarmac; the trail must end within one wheel smear plus the wheelbase (2.6 m) (100 trials)');
{
  const AXLES = [0, -1.3, -2.6], SIDES = [-0.9, 0.9];
  const strip = findStrip(46, 8), west = strip[0], base = strip[1], endX = west + 3 + 7.5;
  for (const kind of KINDS) {
    let total = 0, most = 0;
    for (let trial = 0; trial < 100; trial++) {
      L.clearWear();
      for (let col = 0; col < 5; col++) for (let row = -1; row <= 1; row++) lay(west + 3 + (col + 0.5) * WEAR_CELL, base + row * WEAR_CELL, kind);
      const trailer = { vx: 8, vy: 0, x: 0, y: 0, heading: 0, spec: { tyre: null }, tyreT: [18, 18, 18, 18] };
      const seen = makeWheelSeen();
      for (let cx = west; cx < west + 40; cx += 0.1) for (let i = 0; i < 6; i++) {
        sweepWheel(trailer, 2 + (i & 1), { x: cx - 0.1 + AXLES[i >> 1], y: base + SIDES[i & 1] }, { x: cx + AXLES[i >> 1], y: base + SIDES[i & 1] }, 0, 0.0125, seen[i]);
      }
      let last = 0;
      for (const cell of wearMap.values()) if (cell.cover === kind) for (let i = 0; i < 9; i++) {
        const sx = cell.cx * WEAR_CELL + (i % 3) * 0.5 + 0.25, sy = cell.cy * WEAR_CELL + Math.floor(i / 3) * 0.5 + 0.25;
        if (sx > endX && liquidCoverAt(cell, sx, sy) === kind) { total++; last = Math.max(last, sx - endX); }
      }
      most = Math.max(most, last);
    }
    console.log(`  ${kind.padEnd(4)}: ${(total / 100).toFixed(1)} squares laid past the block, farthest ${most.toFixed(1)} m`);
  }
}
process.exit(0);
