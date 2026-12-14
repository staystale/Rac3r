// _cb_field.mjs (scratch, worker CB) - ?racegrip: a SERIES RACE with builds in the field: the purpose-built
// cars and the road versions at race levels (with the series tyre when RACEGRIP=1), AI full contact, standing grid,
// N laps; the cars take the grid slots / driver personas by the seed's rotation, so no car keeps one driver.
//   FIELD='[{"id":"porch-gt3r","kind":"P"},{"id":"nissun-gtarr","kind":"B","tyre":"gt3-slick"}]' node tools/scratch/_cb_field.mjs <level> <diff> <seed> [laps]
import { reset, step, PHYSICS_STEP_SECONDS as DT } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { createAIDriver } from '../../src/ai/circuit.ts';
import { aiTraits } from '../../src/ai/traits.ts';
import { carContact } from '../../src/contact.ts';
import { wakeStep } from '../../src/physics/wake.ts';
import { lapReadOf } from '../lib/lapread.mjs';
import { carOf } from './_cb_car.mjs';
const [lv = 'thruston', d = '3', seedArg = '1', lapsArg = '3'] = process.argv.slice(2);
const items = JSON.parse(process.env.FIELD), N = items.length, seed = +seedArg, LAPS = +lapsArg;
L.setLevel(lv); L.clearWear();
const sub = L.LEVEL.subtrack, total = sub.totalDist, sp = L.LEVEL.spawn;
const offLap = L.querySubtrack(sub, sp.x, sp.y).dist > sub.width / 2;
const field = [];
for (let i = 0; i < N; i++) {
  const item = items[(i + seed) % N], car = carOf(item);
  car.spec = { ...car.spec, id: item.id + '#' + (i + 1) };
  const row = Math.floor(i / 2), side = i % 2 ? 3 : -3, bk = row * 9 + (i % 2 ? 4.5 : 0);
  if (offLap) { const ch = Math.cos(sp.heading), sh = Math.sin(sp.heading); reset(car, sp.x - ch * bk - sh * side, sp.y - sh * bk + ch * side, sp.heading); }
  else { const p = L.onTrack(sub, (((total - 15) - bk) % total + total) % total, side, {}); reset(car, p.x, p.y, p.rot); }
  const drv = createAIDriver(L.LEVEL, aiTraits(+d, i, N, seed));
  car.mods.power *= drv.traits.power ?? 1;
  field.push({ item, car, drv, prog: null, lastQ: null, t: null, stuck: 0 });
}
let t = 0, overtakes = 0, touch = 0;
while (t < 150 + LAPS * 90) {
  for (const f of field) {
    const c = f.car; L.barrierClamp(c); L.solidClamp(c); L.applyGround(c, DT);
    const lap = f.prog == null ? 1 : Math.max(1, Math.floor(f.prog / total) + 1);
    step(c, f.drv.drive(c, DT, { cars: field.filter((o) => o !== f).map((o) => o.car), lap, laps: LAPS }), DT);
    const q = lapReadOf(L.LEVEL, sub, c) || { trackDist: NaN, dist: NaN };
    if (isFinite(q.dist)) {
      if (f.prog == null) f.prog = q.trackDist > total / 2 ? q.trackDist - total : q.trackDist;
      else { let dq = q.trackDist - f.lastQ; if (dq > total / 2) dq -= total; if (dq < -total / 2) dq += total; f.prog += dq; }
      f.lastQ = q.trackDist;
    }
    if (f.t == null && f.prog != null && f.prog >= total * LAPS) f.t = t;
    f.stuck = Math.hypot(c.vx, c.vy) < 1 && t > 6 ? f.stuck + DT : 0;
  }
  wakeStep(field.map((f) => f.car));
  for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) { const A = field[a].car, B = field[b].car; if (Math.hypot(A.x - B.x, A.y - B.y) < 7 && carContact(A, B)) touch += DT; }
  t += DT;
  if (field.every((f) => f.t != null)) break;
}
const done = field.filter((f) => f.t != null).sort((a, b) => a.t - b.t);
const unfinished = field.filter((f) => f.t == null).sort((a, b) => b.prog - a.prog);
console.log(JSON.stringify({ lv, seed, d, order: [...done, ...unfinished].map((f) => `${f.item.kind}:${f.item.id}`),
  times: [...done, ...unfinished].map((f) => f.t == null ? 'DNF' : +f.t.toFixed(1)), contact: +touch.toFixed(1), end: +t.toFixed(0) }));
