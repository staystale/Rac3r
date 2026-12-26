// weatherlinecheck.mjs - node check of the racing line (src/ai/line.ts): its shape is the same
// whether the weather's snow and ice lie when it is made or not (it is made once a level: laid
// round patches of snow, it kept swinging where they had been), while the speeds planned along it
// still drop for what lies there now. node tools/weatherlinecheck.mjs [level ...]
import * as L from '../src/lab.ts';
import { FIELD } from '../src/world/coverfield.ts';
import { profileOf, racingLine } from '../src/ai/line.ts';
import { makeCar } from '../src/vehicle.ts';

const LEVELS = process.argv.length > 2 ? process.argv.slice(2)
  : ['stock-car', 'brands-snatch', 'knobhill', 'grass-track'];
// the weather's levels an icy and a snowy start deal (world/coverfield.ts resetCoverField)
const LYING = [{ ice: 0.25, snow: 0 }, { ice: 0.1, snow: 0.2 }, { ice: 0, snow: 0.35 }];
const SAME_M = 0.05;
let failed = 0;

/** Prints one result line and counts a failure. */
function check(what, isOk, detail) {
  console.log((isOk ? 'ok   ' : 'FAIL ') + what + ' - ' + detail);
  if (!isOk) failed++;
}

/** The level's line made afresh with these cover levels lying. */
function lineWith(levels) {
  Object.assign(FIELD, levels);
  delete L.LEVEL._line;
  delete L.LEVEL._branches;
  delete L.LEVEL._bandLines;
  return racingLine(L.LEVEL);
}

/** The planned lap of a car on a line with these cover levels lying, s. */
function lapOf(line, levels) {
  Object.assign(FIELD, levels);
  line.prof = {};
  line.wetEpoch = -1;
  const speeds = profileOf(line, makeCar('yawris-xp90').spec, line);
  return speeds.reduce((sum, speed) => sum + line.sp / speed, 0);
}

for (const levelId of LEVELS) {
  L.setLevel(levelId);
  L.clearWear();
  const bare = { ice: 0, snow: 0 }, clear = lineWith(bare), clearS = lapOf(clear, bare);
  let slowest = 0;
  for (const levels of LYING) {
    const line = lineWith(levels);
    let most = 0, where = 0;
    line.pts.forEach((point, i) => {
      const moved = Math.abs(point.off - clear.pts[i].off);
      if (moved > most) { most = moved; where = point.dist; }
    });
    check(`${levelId}: the line with ice ${levels.ice}, snow ${levels.snow}`, most < SAME_M,
      `${most.toFixed(1)} m aside at most (at ${where.toFixed(0)} m), a dry lap planned on it `
      + `${lapOf(line, bare).toFixed(2)} s for ${clearS.toFixed(2)}`);
    slowest = Math.max(slowest, lapOf(line, levels));
  }
  check(levelId + ': the plan is slower on what lies there', slowest > clearS,
    `${slowest.toFixed(2)} s for ${clearS.toFixed(2)}`);
}
console.log(failed ? `FAIL: ${failed}` : 'weatherlinecheck: all ok');
process.exit(failed ? 1 : 0);
