// _n54plan.mjs <level> <from> <to> <share> - the speed plan along a stretch of the (shared) line: offset, radius, plan km/h
import { ownerRows, L, prepLevel } from './_n54lib.mjs';
import { racingLine, profileOf, planBrakeOf } from '../../src/ai/line.ts';
import { makeCar } from '../../src/vehicle.ts';
import { carOfRow } from './_n54lib.mjs';
const [levelId, from, to, share] = process.argv.slice(2);
prepLevel(levelId);
const car = carOfRow(ownerRows()[0]);
const line = racingLine(L.LEVEL, null, +share);
const prof = profileOf(line, car.spec, line, undefined, 1.4 * 1.02);
for (let d = +from; d <= +to; d += 6) { const i = Math.round(d / line.sp); console.log(d, 'off', line.pts[i].off.toFixed(1), 'R', line.pts[i].R.toFixed(0), 'plan', (prof[i] * 3.6).toFixed(0)); }
