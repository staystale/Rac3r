// _n54line.mjs <level> <from> <to> [step] - the racing line against the road's limits along a stretch:
// the centreline's own radius, the hairpin limits, the line's offset and radius. Measure only.
import { L, prepLevel } from './_n37lib.mjs';
import { racingLine } from '../../src/ai/line.ts';
import { hairpinLimits, coneLimits, wallLimits } from '../../src/ai/lineLimits.ts';
const [level, from, to, stepArg = '5'] = process.argv.slice(2);
const lv = prepLevel(level);
const sub = L.LEVEL.subtrack, centre = sub.pts, count = centre.length, half = sub.width / 2;
const line = racingLine(L.LEVEL, null, +(process.env.LB_SHARE || 0));
const reach = Math.max(0.5, half - 1.6);
const ctx = { level: L.LEVEL, sub, centre, count, halfWidth: half, reach, wallReach: reach, looseMargin: 0 };
const { low, high } = hairpinLimits(ctx);
const h2 = Float64Array.from(high), l2 = Float64Array.from(low);
coneLimits(ctx, l2, h2); wallLimits(ctx, l2, h2);
const stepM = sub.totalDist / count;
console.log('width', sub.width, 'reach', reach, 'points', count, 'step m', stepM.toFixed(2), 'kerbs', (sub.curvedKerbs || []).length);
for (let d = +from; d <= +to; d += +stepArg) {
  const i = Math.round(d / stepM) % count, p = line.pts[i];
  console.log(String(d).padStart(5), 'centreR', Math.round(1 / Math.max(1e-4, Math.abs(lv.kappa[Math.round(d)]))).toString().padStart(5),
    'low', low[i].toFixed(1).padStart(5), 'high', high[i].toFixed(1).padStart(5), '| +walls/cones', l2[i].toFixed(1).padStart(5), h2[i].toFixed(1).padStart(5),
    '| line off', p.off.toFixed(2).padStart(6), 'lineR', Math.round(p.R).toString().padStart(5), 'turn', p.turn);
}
