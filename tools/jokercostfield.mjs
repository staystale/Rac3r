// jokercostfield.mjs - what a JOKER LAP COSTS the AI: a field of racing AI (node only, full contact, from a standing grid as
// aifieldcheck), one whole race; per car the lap it took the joker (the gate, as main.ts stepJoker) and its time minus the mean of
// the same car's own normal laps in that race (laps 2 on; the first lap is the standing start's). One JSON line per run:
//   {lv, car, d, seed, rows:[{n, jlap, jt, ref, cost}]}  (a car that was reset / gave up, or jokered on lap 1, is left out)
// RANDOM_SEED=1 node --import ./tools/scratch/_seedrandom.mjs tools/jokercostfield.mjs [level] [car] [diff 0-4] [n] [seed] [laps]
// (tools/jokercostall.mjs runs it over levels x difficulties x seeds)
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../src/vehicle.ts';
import * as L from '../src/lab.ts';
import { lapReadOf } from './lib/lapread.mjs';
import { carContact } from '../src/contact.ts';
import { clampWorld } from '../src/world/crossings.ts';
import { sameLevel } from '../src/world/crossinggeo.ts';
import { wakeStep } from '../src/physics/wake.ts';
import { createAIDriver } from '../src/ai/circuit.ts';
import { aiTraits } from '../src/ai/traits.ts';
const [lv = 'pembreezyrx', carId = 'rally-4x4', d = '2', nArg = '6', seedArg = '1', lapsArg = '6'] = process.argv.slice(2);
const N = +nArg, LAPS = +lapsArg, seed = +seedArg, dt = PHYSICS_STEP_SECONDS;
L.setLevel(lv); L.clearWear();
const sub = L.LEVEL.subtrack, total = sub.totalDist, sp = L.LEVEL.spawn, J = L.LEVEL.joker;
const offLap = L.querySubtrack(sub, sp.x, sp.y).dist > sub.width / 2, field = [];
for (let i = 0; i < N; i++) {
  const car = makeCar(carId); car.spec = { ...car.spec, id: carId + '#' + (i + 1) };
  const lat = Math.max(1.6, Math.min(3.2, sub.width / 2 - 1.8)), side = i % 2 ? lat : -lat, bk = i * 7;
  const d0 = L.querySubtrack(sub, sp.x, sp.y).trackDist;
  if (offLap) { const ch = Math.cos(sp.heading), sh = Math.sin(sp.heading); reset(car, sp.x - ch * bk - sh * side, sp.y - sh * bk + ch * side, sp.heading); }
  else { const p = L.onTrack(sub, ((d0 - bk) % total + total) % total, side, {}); reset(car, p.x, p.y, p.rot); }
  const drv = createAIDriver(L.LEVEL, aiTraits(+d, i, N, seed)); car.mods.power *= drv.traits.power ?? 1;
  field.push({ car, drv, prog: null, lastQ: null, laps: [], tl: 0, stuck: 0, bad: false, inGate: false, gates: [] });
}
let t = 0;
while (t < 200 + LAPS * 120) {
  for (const f of field) {
    const c = f.car, lap = f.prog == null ? 1 : Math.max(1, Math.floor(f.prog / total) + 1);
    if (L.LEVEL.crossings?.length) clampWorld(c, dt); else { L.barrierClamp(c); L.solidClamp(c); }
    L.applyGround(c, dt);
    step(c, f.drv.drive(c, dt, { cars: field.filter((o) => o !== f).map((o) => o.car), lap, laps: LAPS }), dt);
    f.stuck = Math.hypot(c.vx, c.vy) < 1 ? f.stuck + dt : 0;
    if (f.stuck > 3 || f.drv.state.giveUp) { f.bad = true; f.stuck = 0; f.drv.relocate(); }
    const q = lapReadOf(L.LEVEL, sub, c) || { trackDist: NaN, dist: NaN };
    if (isFinite(q.trackDist) && isFinite(q.dist)) {
      if (f.prog == null) f.prog = q.trackDist > total / 2 ? q.trackDist - total : q.trackDist;
      else { let dq = q.trackDist - f.lastQ; if (dq > total / 2) dq -= total; if (dq < -total / 2) dq += total; const b = Math.floor(f.prog / total); f.prog += dq; if (Math.floor(f.prog / total) > b && f.prog > 0) { if (b >= 0) f.laps.push(t - f.tl); f.tl = t; } }
      f.lastQ = q.trackDist;
    }
    if (J) { const g = (c.x - J.gate.x) ** 2 + (c.y - J.gate.y) ** 2 < J.gate.r * J.gate.r; if (g && !f.inGate) f.gates.push(f.laps.length); f.inGate = g; }
  }
  wakeStep(field.map((f) => f.car));
  for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) {
    const A = field[a].car, B = field[b].car; if (Math.hypot(A.x - B.x, A.y - B.y) > 7 || !sameLevel(A, B)) continue;
    carContact(A, B);
  }
  t += dt;
  if (field.every((f) => f.laps.length >= LAPS)) break;
}
const rows = [];
field.forEach((f, i) => {
  if (f.bad || f.gates.length !== 1) { rows.push({ n: i + 1, skip: f.bad ? 'reset' : f.gates.length ? 'gates' + f.gates.length : 'nojoker' }); return; }
  const jl = f.gates[0];
  if (jl < 1 || jl >= f.laps.length) { rows.push({ n: i + 1, skip: 'jlap' + jl }); return; }
  const others = f.laps.filter((_, k) => k >= 1 && k !== jl);
  const ref = others.reduce((s, x) => s + x, 0) / others.length;
  rows.push({ n: i + 1, jlap: jl, jt: +f.laps[jl].toFixed(2), ref: +ref.toFixed(2), cost: +(f.laps[jl] - ref).toFixed(2), sd: +Math.sqrt(others.reduce((s, x) => s + (x - ref) ** 2, 0) / others.length).toFixed(2) });
});
console.log(JSON.stringify({ lv, car: carId, d: +d, seed, rows }));
