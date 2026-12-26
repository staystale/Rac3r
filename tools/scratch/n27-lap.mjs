// n27-lap.mjs - THE NIGHT LAP'S CLEAN TIME with the game's own scripted driver (src/ai/autodrive.ts)
// on the lap's line, damp tarmac (the rain), the school car. node tools/scratch/n27-lap.mjs [k]
import * as L from '../../src/lab.ts';
const { makeCar, step, reset, PHYSICS_STEP_SECONDS: dt } = await import('../../src/vehicle.ts');
const { createAutoDriver } = await import('../../src/ai/autodrive.ts');
const { SURFACES } = await import('../../src/world/surfaces.ts');
const { dampSurface } = await import('../../src/world/wet.ts');
const { NIGHT_ROUTE, routeDistances, NIGHT_BOX } = await import('../../src/missions/lessonlay.ts');
const { gameCar } = await import('./advancedcond.mjs');
L.setLevel('testcentre');
const pts = []; const raw = NIGHT_ROUTE;
let dist = 0;
for (let i = 0; i < raw.length - 1; i++) {
  const [ax, ay] = raw[i], [bx, by] = raw[i + 1], len = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(len / 1));
  const h = Math.atan2(by - ay, bx - ax);
  for (let k = 0; k < n; k++) { pts.push({ x: ax + (bx - ax) * k / n, y: ay + (by - ay) * k / n, dist: dist + len * k / n, heading: h }); }
  dist += len;
}
// smooth the heading (the driver reads headings): average over +-3 points
const smooth = pts.map((p, i) => { let sx = 0, sy = 0; for (let j = Math.max(0, i - 3); j <= Math.min(pts.length - 1, i + 3); j++) { const q = pts[Math.min(pts.length - 1, j + 1)], r = pts[j]; sx += Math.cos(Math.atan2(q.y - r.y, q.x - r.x)); sy += Math.sin(Math.atan2(q.y - r.y, q.x - r.x)); } return Math.atan2(sy, sx); });
pts.forEach((p, i) => { p.heading = smooth[i]; p.dirX = Math.cos(p.heading); p.dirY = Math.sin(p.heading); p.nx = -p.dirY; p.ny = p.dirX; });
// close the loop is not needed: the driver wraps by totalDist; make the end meet the start by wrapping
const total = dist;
const sub = { pts, totalDist: total };
const car = gameCar(process.env.CAR || 'kiya-pickanto', process.env.LEVELS ? JSON.parse(process.env.LEVELS) : undefined);
const ground = process.argv[2] === 'dry' ? SURFACES.tarmac : dampSurface(SURFACES.tarmac, 1);
reset(car, pts[0].x, pts[0].y, pts[0].heading);
car.surface = ground;
const drv = createAutoDriver(sub);
let t = 0, vmax = 0, worst = 0, slipMax = 0;
let braking = false;
while (t < 300) {
  const inp = drv.drive(car, dt);
  if (t > 20 && car.y > 33 && car.x < 8 && car.vy > 0) braking = true;
  if (braking) { inp.throttle = 0; inp.brake = Math.hypot(car.vx, car.vy) > 0.3 ? 0.55 : 1; }
  step(car, inp, dt); t += dt;
  const v = Math.hypot(car.vx, car.vy); vmax = Math.max(vmax, v);
  let best = 1e9; for (let i = 0; i < pts.length; i += 2) best = Math.min(best, Math.hypot(pts[i].x - car.x, pts[i].y - car.y));
  worst = Math.max(worst, best);
  if (braking && Math.hypot(car.vx, car.vy) < 0.1) break;
}
console.log('route', total.toFixed(0), 'm; clean lap to the box', t.toFixed(1), 's; top', (vmax * 2.237).toFixed(0), 'mph; worst off line', worst.toFixed(1), 'm; progress', drv.state.travelled.toFixed(0), 'end at', car.x.toFixed(0), car.y.toFixed(0));
