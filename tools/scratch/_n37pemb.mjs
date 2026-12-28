// _n37pemb.mjs - PEMBREEZY: where our AI leaves the track, and is the edge measure right there?
// Drives the EXPERT AI alone (the owner's car and setup), 3 flying laps; lists the stretches more
// than 2 m past the edge: where, how far, what is under, the nearest OTHER part of the track
// (a crossover or a doubled-back section would fool the nearest-segment measure), the pit lane,
// the lap's own time against the rest; draws the whole lap in plan with the owner's best lap.
//   node _n37pemb.mjs <folder of owner lap json> <out png> [rank along] [filter]
import fs from 'node:fs';
import { profileOf, planBrakeOf, carGrip } from '../../src/ai/line.ts';
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../../src/vehicle.ts';
import { createAIDriver } from '../../src/ai/circuit.ts';
import { aiTraits } from '../../src/ai/traits.ts';
import { climbDials } from '../../src/story/careerramp.ts';
import { applyTyre } from '../../src/cars.ts';
import { levelMods, levelsOf } from '../../src/carlevels.ts';
import { levelSpecOf } from '../../src/levelspec.ts';
import { encodePng } from '../lib/png.mjs';
import { L, prepLevel } from './_n37lib.mjs';
import { querySubtrack } from '../../src/world/tyrewall.ts';

const [dir, outPng, alongArg = '1.85', filter = 'pembreezy_vaxhaul'] = process.argv.slice(2);
const owner = fs.readdirSync(dir).filter((n) => n.includes(filter) && n.endsWith('.json')).sort()
  .map((n) => JSON.parse(fs.readFileSync(`${dir}/${n}`, 'utf8')));
const row = owner.sort((a, b) => a.time - b.time)[0];
const lv = prepLevel(row.level), st = lv.st, half = lv.width / 2;
console.log(`${row.level}: lap ${lv.total.toFixed(0)} m, width ${lv.width} (half ${half}), ${st.pts.length} centre points, `
  + `${st.segs.length} segments, crossovers ${JSON.stringify(st.under || [])}, curved kerbs ${(st.curvedKerbs || []).length}, `
  + `lanes ${(L.LEVEL.lanes || []).length}, joker ${!!L.LEVEL.joker}, ghost ${JSON.stringify(st.ghost || null)}, barriers ${(L.LEVEL.barriers || []).length}`);
for (const lane of L.LEVEL.lanes || []) console.log('  lane', lane.name || '', 'width', lane.width, 'points', lane.pts.length, 'surface', lane.surface && lane.surface.id);

// the car and the driver as _n37ai.mjs
const car = makeCar(row.car), version = row.build || row.car, levels = levelsOf(row.car, row.levels);
// (NOLEVELS=1 NOTYRE=1 NOWEAR=1 NOTEMP=1: take one of his conditions away, to find which one the excursion needs)
const off = (name) => !!process.env[name];
if (!off('NOTYRE')) applyTyre(car.spec, row.tyre.id);
if (!off('NOLEVELS')) { Object.assign(car.mods, levelMods(version, levels)); Object.assign(car.spec, levelSpecOf(version, levels)); }
if (!off('NOWEAR')) car.tyreWear = [...row.tyre.wear];
console.log('variant:', ['NOLEVELS', 'NOTYRE', 'NOWEAR', 'NOTEMP'].filter(off).join(',') || 'his conditions', 'tyre', car.spec.tyre && car.spec.tyre.id, 'wear', JSON.stringify(car.tyreWear));
if (process.env.WM) globalThis.__WIDE_MARGIN = +process.env.WM;
if (process.env.WNO) globalThis.__WNOLINE = 1;
if (process.env.NOKERB) globalThis.__NOKERB = 1;
if (process.env.AIK) globalThis.__AI_K = +process.env.AIK;
if (process.env.AIKB) globalThis.__AI_KB = +process.env.AIKB;
const p0 = L.onTrack(st, st.totalDist - 30, 0, {});
reset(car, p0.x, p0.y, p0.rot);
if (!off('NOTEMP')) car.tyreT = [...row.tyre.tempC];
const traits = aiTraits(2, 0, 6, 1, climbDials(2, +alongArg));
car.mods.power *= traits.power ?? 1;
const drv = createAIDriver(L.LEVEL, traits);
function printPlan() {
  const path = drv.state.path, plan = profileOf(path, car.spec, path, planBrakeOf(path, traits), traits.paceK);
  for (let i = 250; i < 305; i += 2) {
    const pt = path.pts[i];
    console.log(`PLAN idx ${i} s ${(pt.dist ?? i * path.sp).toFixed(0)} off ${(pt.off ?? 0).toFixed(1)} R ${pt.R.toFixed(0)} mu ${pt.mu.toFixed(2)} edge ${pt.edge ?? '-'} muPlan ${path.muPlan ? path.muPlan[i].toFixed(2) : '-'} plan ${(plan[i] * 3.6).toFixed(0)} km/h ground h ${L.groundAt(pt.x, pt.y).h.toFixed(2)}`);
  }
  console.log('PLAN bumps', (L.LEVEL.bumps || []).length, JSON.stringify((L.LEVEL.bumps || []).filter((b) => Math.hypot(b.x - path.pts[270].x, b.y - path.pts[270].y) < 60)).slice(0, 900));
  console.log('PLAN car grip', JSON.stringify(carGrip(car.spec)), 'sp', path.sp);
}
let planned = !process.env.PLAN;

/** the distance to the nearest track segment OTHER than the one the measure picked (a doubled-back part) */
function otherPart(x, y, mainSeg) {
  let best = Infinity, at = -1;
  for (let i = 0; i < st.segs.length; i++) {
    if (Math.abs(i - mainSeg) < 12) continue;
    const g = st.segs[i], dx = x - g.ax, dy = y - g.ay;
    const f = Math.max(0, Math.min(1, (dx * g.dx + dy * g.dy) / g.l2)), px = g.ax + g.dx * f, py = g.ay + g.dy * f;
    const d = Math.hypot(x - px, y - py);
    if (d < best) { best = d; at = i; }
  }
  return [best, at];
}
const laps = [], probe = [];
let cur = null, t = 0, tLap = 0, prev = null, count = 0, stepNo = 0;
while (t < 400 && laps.length < 3) {
  L.applyGround(car, PHYSICS_STEP_SECONDS);
  const input = drv.drive(car, PHYSICS_STEP_SECONDS);
  step(car, input, PHYSICS_STEP_SECONDS);
  if (!planned && drv.state.path) { planned = true; printPlan(); }
  t += PHYSICS_STEP_SECONDS; stepNo++;
  const q = querySubtrack(st, car.x, car.y);
  if (prev !== null && isFinite(q.dist) && prev > st.totalDist - 60 && q.trackDist < 60) {
    count++;
    if (count >= 2 && cur) { cur.time = t - tLap; laps.push(cur); }
    cur = count >= 1 ? { pts: [], time: 0 } : null; tLap = t;
  }
  if (isFinite(q.dist)) prev = q.trackDist;
  // (the line the driver follows: where it is on its own planned path, and what state it is in)
  if (count >= 1 && laps.length === 1 && q.trackDist > 395 && q.trackDist < 500 && stepNo % 30 === 0) {
    const pts = (drv.state.path || drv.line || { pts: [] }).pts, i = drv.state.i ?? 0, w = pts[Math.min(pts.length - 1, Math.max(0, i))];
    const lh = querySubtrack(st, w.x, w.y);
    probe.push(`s ${q.trackDist.toFixed(0)} line is ${(lh.dist).toFixed(1)} m from the centre (${lh.side}), car heading ${(car.heading * 57.3).toFixed(0)} deg yaw ${(car.yawRate).toFixed(2)} slip ${(Math.atan2(car.vy, car.vx) * 57.3 - car.heading * 57.3).toFixed(0)}; car (${car.x.toFixed(0)}, ${car.y.toFixed(0)}) ${(Math.hypot(car.vx, car.vy) * 3.6).toFixed(0)} km/h road dist ${q.dist.toFixed(1)} | line idx ${i} of ${pts.length} at (${w.x.toFixed(0)}, ${w.y.toFixed(0)}) R ${w.R.toFixed(0)} | state vT ${(drv.state.vT * 3.6).toFixed(0)} mist ${drv.state.mist ? 'Y' : '-'} dodge ${(drv.state.dodge || 0).toFixed(1)} follow ${drv.state.follow ? 'Y' : '-'} cap ${drv.state.cap} | slipF ${(car.t.slipF||0).toFixed(3)}/${(car.t.aPeakF||0).toFixed(3)} slipR ${(car.t.slipR||0).toFixed(3)}/${(car.t.aPeakR||0).toFixed(3)} lockF ${car.t.lockedF ? 'Y' : '-'} lockR ${car.t.lockedR ? 'Y' : '-'} abs ${car.absOn ? 'Y' : '-'} felt ${(drv.state.feltGrip ?? 1).toFixed(2)} lockCap ${(drv.state.lockCap ?? 1).toFixed(2)} z ${(car.z ?? 0).toFixed(2)} | thr ${input.throttle.toFixed(2)} brk ${input.brake.toFixed(2)} steer ${input.steer.toFixed(2)}`);
  }
  if (cur && stepNo % 4 === 0) cur.pts.push({ x: car.x, y: car.y, v: Math.hypot(car.vx, car.vy), s: q.trackDist, d: q.dist, seg: q.seg, thr: input.throttle, brk: input.brake });
}
console.log(probe.join('\n'));
for (const [index, lap] of laps.entries()) {
  const spans = [];
  let open = null;
  for (const p of lap.pts) {
    const out = p.d - half;
    if (out > 2) { if (!open) open = { from: p.s, to: p.s, far: 0, worst: null, n: 0 }; open.to = p.s; open.n++; if (out > open.far) { open.far = out; open.worst = p; } }
    else if (open) { spans.push(open); open = null; }
  }
  if (open) spans.push(open);
  console.log(`lap ${index + 1}: ${lap.time.toFixed(2)} s, ${spans.length} stretches more than 2 m past the edge`);
  for (const s of spans) {
    const w = s.worst, [other, otherSeg] = otherPart(w.x, w.y, w.seg ?? 0);
    const under = L.groundSurfaceAt(w.x, w.y).id;
    const onLane = (L.LEVEL.lanes || []).some((lane) => { let hit = false; for (const pt of lane.pts) if (Math.hypot(pt[0] - w.x, pt[1] - w.y) < lane.width) hit = true; return hit; });
    console.log(`   s ${s.from.toFixed(0)}-${s.to.toFixed(0)} m, ${(s.n * 4 / 120).toFixed(1)} s, furthest ${s.far.toFixed(1)} m past the edge at (${w.x.toFixed(0)}, ${w.y.toFixed(0)}), speed ${(w.v * 3.6).toFixed(0)} km/h, under it ${under}, `
      + `nearest other part of the track ${other.toFixed(1)} m (segment ${otherSeg}, at s ${(st.segs[otherSeg] ? st.pts[Math.min(st.pts.length - 1, otherSeg)].dist : 0).toFixed(0)}), a lane near: ${onLane}`);
  }
}
// the whole lap in plan: road, the owner's best lap (blue), the AI's first lap (orange), the places red
const W = 900, H = 700, px = new Uint8Array(W * H * 4);
for (let i = 0; i < W * H; i++) { px[i * 4] = 28; px[i * 4 + 1] = 40; px[i * 4 + 2] = 28; px[i * 4 + 3] = 255; }
const all = [...st.pts.map((p) => [p.x, p.y]), ...(row.samples.x.map((x, i) => [x, row.samples.y[i]])), ...laps[0].pts.map((p) => [p.x, p.y])];
const x0 = Math.min(...all.map((a) => a[0])) - 20, x1 = Math.max(...all.map((a) => a[0])) + 20, y0 = Math.min(...all.map((a) => a[1])) - 20, y1 = Math.max(...all.map((a) => a[1])) + 20;
const scale = Math.min((W - 20) / (x1 - x0), (H - 20) / (y1 - y0)), ox = (W - (x1 - x0) * scale) / 2, oy = (H - (y1 - y0) * scale) / 2;
const to = (x, y) => [ox + (x - x0) * scale, oy + (y - y0) * scale];
const dot = (x, y, r, c, a = 1) => { for (let j = Math.floor(y - r); j <= Math.ceil(y + r); j++) for (let i = Math.floor(x - r); i <= Math.ceil(x + r); i++) { if (i < 0 || j < 0 || i >= W || j >= H || (i - x) ** 2 + (j - y) ** 2 > r * r) continue; const k = (j * W + i) * 4; for (let q = 0; q < 3; q++) px[k + q] = px[k + q] * (1 - a) + c[q] * a; } };
for (const p of st.pts) for (let off = -half; off <= half; off += 1) { const q = to(p.x + p.nx * off, p.y + p.ny * off); dot(q[0], q[1], scale * 0.7 + 0.8, [74, 74, 80]); }
for (const lane of L.LEVEL.lanes || []) for (const pt of lane.pts) { const q = to(pt[0], pt[1]); dot(q[0], q[1], Math.max(1, lane.width * scale / 2), [100, 90, 60], 0.8); }
for (let i = 0; i < row.samples.x.length; i += 2) { const q = to(row.samples.x[i], row.samples.y[i]); dot(q[0], q[1], 1.3, [60, 120, 255]); }
for (const p of laps[0].pts) { const q = to(p.x, p.y); dot(q[0], q[1], 1.3, [255, 150, 30]); }
for (const p of laps[0].pts) if (p.d - half > 2) { const q = to(p.x, p.y); dot(q[0], q[1], 3, [255, 40, 40]); }
fs.writeFileSync(outPng, encodePng(W, H, Buffer.from(px.buffer)));
console.log('wrote', outPng, 'blue: his best lap', row.time, 'orange: our AI lap 1', laps[0].time.toFixed(2), 'red: more than 2 m past the edge');
