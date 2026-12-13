// climblib.mjs - Col de Turini climb tests in the lab (node, the real physics: vehicle.step + wear.applyGround)
import * as L from '../../../../src/lab.ts';
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../../../../src/vehicle.ts';
import { applyTyre } from '../../../../src/cars.ts';
import { startWeather } from '../../../../src/world/weather.ts';
import { resetCoverField, stepCoverField, FIELD } from '../../../../src/world/coverfield.ts';
import { setLevelClimate, climateOf } from '../../../../src/world/clock.ts';
import { hillClimbOf } from '../../../../src/highway/hillground.ts';
import { hillRoadOf, riseAlong } from '../../../../src/world/levels/spikes.ts';
import { TURINI_ROAD, TURINI_RISE } from '../../../../src/world/levels/venues/turini.ts';
import { fitClimbRoad } from '../../../../src/world/levels/climbcurves.ts';
import { flattenHairpinRise } from '../../../../src/world/levels/hairpinrise.ts';
export { L, FIELD };
export const DT = PHYSICS_STEP_SECONDS;
export const fitted = fitClimbRoad(TURINI_ROAD, TURINI_RISE);
export const roadDist = (() => { const d=[0]; const r=fitted.road; for (let i=1;i<r.length;i++) d.push(d[i-1]+Math.hypot(r[i][0]-r[i-1][0], r[i][1]-r[i-1][1])); return d; })();
export const flatRises = flattenHairpinRise(fitted.road, fitted.rises);
const sub0 = () => L.LEVEL.subtrack;
let origClimb = null;
export function loadTurini() {
  L.setLevel(process.env.STAGE || 'turini-1'); origClimb = L.LEVEL.climb; setLevelClimate(climateOf(L.LEVEL));
  return L.LEVEL;
}
/** Replace the game's climb with another rise profile (road index array, same road) - scratch only. */
export function useRises(rises) {
  if (rises === 'game') { L.LEVEL.climb = origClimb; return; }
  const sub = sub0(), count = fitted.road.length;
  const courseDists = sub.pts.slice(0, count).map((p) => p.dist);
  // stopEnd as in turini.ts: the ghost segment's dist
  const stopLen = 60, ghostIdx = count + 3; // placeholder, recomputed below
  let stopEnd = sub.pts[sub.pts.length - 1].dist; // the run-up end; riseAlong returns 0 beyond stopEnd and for dist<=0
  // find the stop zone's end: the first point whose index = ghost index (count + stop.length - 1)
  const stopCount = sub.pts.length - count - Math.round(60 / (sub.pts[count + 1].dist - sub.pts[count].dist || 1)) ;
  stopEnd = sub.pts[Math.min(sub.pts.length - 1, count + Math.round(60 / (sub.pts[count + 1].dist - sub.pts[count].dist)))].dist;
  const hillRoad = hillRoadOf(sub, stopEnd);
  const hill = hillClimbOf(hillRoad, riseAlong(courseDists, stopEnd, rises), 300);
  L.LEVEL.climb = (dist, x, y, outM) => hill(dist > stopEnd ? dist - sub.totalDist : dist, x, y, outM);
}
/** the ground height at a road distance on the centre line */
export function rise(d) { const p = L.onTrack(sub0(), d, 0, {}); return L.LEVEL.climb(d, p.x, p.y, 0); }
/** weather: 'dry' (no weather, tarmac 18 C), 'snow' (full coat), 'ice' (full ice), 'packed' */
export function setWeather(kind, seed = 1) {
  L.clearWear();
  if (kind === 'dry') { startWeather(null); resetCoverField(); return; }
  startWeather({ mode: 'dry', season: 0, seed, snowy: true });
  resetCoverField();
  Object.assign(FIELD, { water: 0, snow: 0, ice: 0, packed: 0 });
  if (kind === 'winter') { startWeather({ mode: 'snow', season: 0, seed, snowy: true }); resetCoverField(); }
  if (kind.startsWith('lvl:')) FIELD.snow = +kind.slice(4);
  if (kind === 'snow') FIELD.snow = 1.15;
  if (kind === 'ice') FIELD.ice = 1.15;
  if (kind === 'packed') FIELD.packed = 1.15;
  if (kind === 'real') { /* resetCoverField's own deal (0.75-1.05 snow) */ resetCoverField(); }
}
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/**
 * Full throttle up a stretch of the road.
 * @returns result row
 */
export function climb({ carId, tyre, from, to, v0 = 0, maxS = 40, aLat = 6, tag, trace = false, windowed = false }) {
  // windowed: road progress from the road points near the last one (no jump to the other leg of a hairpin)
  const centre = []; if (windowed) for (let d = 0; d <= to + 40; d += 2) { const p = L.onTrack(sub0(), d, 0, {}); centre.push([p.x, p.y]); }
  let wi = Math.round(from / 2);
  const throttle = 1;
  const sub = sub0();
  const car = makeCar(carId);
  if (tyre) applyTyre(car.spec, tyre);
  const spot = L.onTrack(sub, from, 0, {});
  reset(car, spot.x, spot.y, spot.rot);
  // a few steps to settle the body on the ground, with the car held
  for (let i = 0; i < 30; i++) { L.applyGround(car, DT); step(car, { steer: 0, throttle: 0, brake: 0, handbrake: 1 }, DT); }
  car.x = spot.x; car.y = spot.y; car.heading = spot.rot; car.vx = Math.cos(spot.rot) * v0; car.vy = Math.sin(spot.rot) * v0;
  let t = 0, along = from, best = from, maxSpin = 0, slideBack = 0, stoppedFor = 0, result = 'timeout', stopAt = null;
  const prof = [], surfs = {}; let offLong = 0, reachT = null, minV = 1e9, vAtEnd = 0, backM = 0, offRoad = 0;
  let nextProf = 0;
  while (t < maxS) {
    L.applyGround(car, DT);
    const q = L.querySubtrack(sub, car.x, car.y); along = q.trackDist;
    if (windowed) { let bd = 1e9, bi = wi; for (let k = Math.max(0, wi - 8); k <= Math.min(centre.length - 1, wi + 25); k++) { const dd = Math.hypot(centre[k][0] - car.x, centre[k][1] - car.y); if (dd < bd) { bd = dd; bi = k; } } wi = bi; along = wi * 2; q.dist = bd; }
    const la = Math.max(6, Math.hypot(car.vx, car.vy) * 0.6);
    const tp = L.onTrack(sub, Math.min(along + la, to + 20), 0, {});
    const des = Math.atan2(tp.y - car.y, tp.x - car.x);
    const steer = Math.max(-1, Math.min(1, 1.6 * wrap(des - car.heading) - 0.12 * (car.yawRate || 0)));
    // corner-speed governor: full throttle unless the bend ahead needs a lift (a_lat m/s2 the surface allows)
    let vcap = 60, prevR = car.heading;
    for (let k = 1; k <= 6; k++) { const r = L.onTrack(sub, along + k * 5, 0, {}).rot; const dr = Math.abs(wrap(r - prevR)); prevR = r; if (dr > 1e-3) vcap = Math.min(vcap, Math.sqrt(aLat * 5 / dr) + 1.5 * k * 0); }
    const vnow = Math.hypot(car.vx, car.vy);
    const thr = vnow < vcap ? throttle : 0, brk = vnow > vcap + 2.5 ? 0.6 : 0;
    step(car, { steer, throttle: thr, brake: brk, handbrake: 0 }, DT);
    if (trace && Math.floor(t * 4) !== Math.floor((t - DT) * 4)) console.log(t.toFixed(2), 'along', (along - from).toFixed(0), 'off', q.dist.toFixed(1), 'v', (vnow * 3.6).toFixed(0), 'vcap', (vcap * 3.6).toFixed(0), 'steer', steer.toFixed(2), 'spin', (car.wheelSpin||0).toFixed(1), car.surface && car.surface.id);
    L.barrierClamp(car); L.solidClamp(car);
    t += DT; if (stepCoverField) stepCoverField(DT);
    const v = Math.hypot(car.vx, car.vy);
    const fwd = car.vx * Math.cos(car.heading) + car.vy * Math.sin(car.heading);
    maxSpin = Math.max(maxSpin, car.wheelSpin || 0);
    const sid = (car.surface && car.surface.id) || '?'; surfs[sid] = (surfs[sid] || 0) + 1;
    if (along > best) best = along;
    if (best - along > backM) backM = best - along;
    if (q.dist > sub.width / 2 + 1) offRoad += DT;
    if (q.dist > sub.width / 2 + 5) { offLong += DT; if (offLong > 1.5) { result = 'left road'; stopAt = along; break; } } else offLong = 0;
    if (t >= nextProf) { prof.push([+t.toFixed(1), +(along - from).toFixed(0), +(v * 3.6).toFixed(0), +(car.wheelSpin || 0).toFixed(1)]); nextProf += 2; }
    if (along >= to) { result = 'made it'; reachT = t; vAtEnd = v; break; }
    minV = Math.min(minV, v);
    if (t > 2 && v < 0.5) { stoppedFor += DT; if (stoppedFor > 2.5) { result = 'stopped'; stopAt = along; break; } } else stoppedFor = 0;
    if (fwd < -1.5 && t > 1) { slideBack += DT; if (slideBack > 2) { result = 'slid back'; stopAt = along; break; } }
    if (best - along > 12) { result = 'slid back'; stopAt = along; break; }
  }
  if (result === 'timeout' || stopAt == null) stopAt = along;
  const tot = Object.values(surfs).reduce((a, b) => a + b, 0);
  const surfShare = Object.fromEntries(Object.entries(surfs).map(([k, n]) => [k, +(n / tot * 100).toFixed(0)]));
  return { tag, carId, tyre: tyre || 'stock', from, to, v0: Math.round(v0 * 3.6), result, atM: +(stopAt - from).toFixed(0), time: reachT ? +reachT.toFixed(1) : null,
    vEndKmh: +(vAtEnd * 3.6).toFixed(0), maxSpin: +maxSpin.toFixed(1), backM: +backM.toFixed(0), offRoadS: +offRoad.toFixed(1), surf: surfShare, prof };
}
