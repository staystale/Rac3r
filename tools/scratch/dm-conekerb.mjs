// dm-conekerb.mjs - knocks a cone at the floor-edge kerb (every level) and across a circuit's
// track kerbs at several speeds and angles; prints where each stops. CONEKERB=1 for the fix.
//   node tools/scratch/dm-conekerb.mjs bowling-alley castle-cum monza sillystone
import { makeCar, reset, PHYSICS_STEP_SECONDS } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { createCones } from '../../src/cones.ts';
import { FX0, FX1, FY0, FY1, KERB_W, edgeOut } from '../../src/world/bounds.ts';
import { LEVEL } from '../../src/world/state.ts';
import { groundAt } from '../../src/world/wear.ts';
import { smoothOnTrack } from '../../src/world/trackalong.ts';

const farCar = makeCar('hatch-rwd'); reset(farCar, 1e5, 1e5, 0);
const SPEEDS = [3, 6, 10, 16, 25], ANGLES = [-30, 0, 30];
const mk = (x, y, vx, vy) => ({ kind: 'cone', mode: 'cone', x, y, hx: x, hy: y, vx, vy, ang: 0,
  spin: 0, down: 0, moved: true, hitCount: 1, rollDist: 0, flipPhase: 0, flipSpeed: 0,
  wobblePhase: 0, wobbleAmp: 0, mass: 2, r: 0.27 * 1.35 });
function fling(x, y, vx, vy) {
  const c = createCones(); c.list.length = 0;
  const o = mk(x, y, vx, vy); c.list.push(o); c.rebuildGrid();
  for (let i = 0; i < 120 * 25; i++) c.step(farCar, PHYSICS_STEP_SECONDS);
  return o;
}
let onEdge = 0, total = 0;
for (const id of process.argv.slice(2)) {
  L.setLevel(id);
  console.log(`== ${id} floor x ${FX0}..${FX1} y ${FY0}..${FY1} CONEKERB=${process.env.CONEKERB || 0}`);
  // floor edges: 4 sides, a cone 8 m inside the middle of the edge, flung at the edge
  const sides = [['N', (FX0 + FX1) / 2, FY0 + 8, 0, -1], ['S', (FX0 + FX1) / 2, FY1 - 8, 0, 1],
    ['W', FX0 + 8, (FY0 + FY1) / 2, -1, 0], ['E', FX1 - 8, (FY0 + FY1) / 2, 1, 0]];
  for (const [name, x, y, dx, dy] of sides) {
    const row = [];
    for (const sp of SPEEDS) for (const an of ANGLES) {
      const a = an * Math.PI / 180, vx = sp * (dx * Math.cos(a) - dy * Math.sin(a)),
        vy = sp * (dx * Math.sin(a) + dy * Math.cos(a));
      const o = fling(x, y, vx, vy), e = edgeOut(o.x, o.y), g = groundAt(o.x, o.y).surface;
      total++; const pin = Math.abs(e) < 0.05; if (pin) onEdge++;
      row.push(`${sp}@${an}:${e.toFixed(1)}${pin ? '*' : ''}`);
    }
    console.log(` edge ${name} (m past edge, * = pinned on it): ${row.join(' ')}`);
  }
  // the circuit's own kerbs
  const sub = LEVEL.subtrack;
  if (sub && sub.curvedKerbs && sub.curvedKerbs.length) {
    const stops = [];
    for (const kerb of sub.curvedKerbs.slice(0, 6)) {
      let len = kerb.endDist - kerb.startDist; if (len < 0) len += sub.totalDist;
      const dist = (kerb.startDist + len / 2) % sub.totalDist, sgn = kerb.side === 'left' ? 1 : -1,
        half = sub.width / 2;
      const p0 = smoothOnTrack(sub, dist, sgn * (half - 3)), p1 = smoothOnTrack(sub, dist, sgn * (half + 3)),
        len2 = Math.hypot(p1.x - p0.x, p1.y - p0.y), nx = (p1.x - p0.x) / len2, ny = (p1.y - p0.y) / len2;
      for (const sp of SPEEDS) for (const an of ANGLES) {
        const a = an * Math.PI / 180, vx = sp * (nx * Math.cos(a) - ny * Math.sin(a)),
          vy = sp * (nx * Math.sin(a) + ny * Math.cos(a));
        const o = fling(p0.x, p0.y, vx, vy);
        // offset from the centreline along the normal, sign-corrected, relative to the road edge
        const q = smoothOnTrack(sub, dist, 0), off = ((o.x - q.x) * nx + (o.y - q.y) * ny);
        const rel = off - half, onKerbEdge = Math.abs(rel - kerb.width) < 0.15 || Math.abs(rel) < 0.15;
        stops.push({ sp, an, rel, onKerbEdge, e: edgeOut(o.x, o.y) });
      }
    }
    const pinned = stops.filter((s) => s.onKerbEdge || Math.abs(s.e) < 0.05).length;
    const relOf = (s) => s.rel.toFixed(1);
    console.log(` track kerbs: ${stops.length} knocks across ${Math.min(6, sub.curvedKerbs.length)} kerbs; stops on a kerb edge ${pinned}; rel-to-road-edge (m) by speed: ` +
      SPEEDS.map((sp) => `${sp}:[${stops.filter((s) => s.sp === sp).map(relOf).slice(0, 9).join(',')}]`).join(' '));
  } else console.log(' (no curved kerbs on this level)');
}
console.log(`floor-edge knocks pinned on the edge: ${onEdge} of ${total}`);
