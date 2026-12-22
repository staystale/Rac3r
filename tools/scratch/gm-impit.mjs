// gm-impit.mjs - where the mapped Pit Lane lies against the lap (lap metre, offset left/right)
import { IMOLA_VENUE as DATA } from '../../src/world/levels/venues/imola.ts';
import { lapLine, STEP_M } from './gm-imlap.mjs';
const lap = lapLine();
const lane = DATA.pitLanes[0].pts;
const rows = [];
for (const [index, p] of lane.entries()) {
  let best = Infinity, at = 0;
  lap.forEach((q, i) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < best) { best = d; at = i; } });
  const a = lap[at], b = lap[(at + 1) % lap.length];
  const side = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
  rows.push(`${index} ${p.map(Math.round)} lap ${at * STEP_M} off ${(side > 0 ? '-' : '+') + best.toFixed(1)}`);
}
console.log(rows.join('\n'));
