// tools/scratch/_tcailap.mjs - where the racing AI leaves the TEST CENTRE's ring: node ... [difficulty]
process.env.TCMAP = '1';
const { makeCar, step, reset, PHYSICS_STEP_SECONDS } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const { createAIDriver } = await import('../../src/ai/circuit.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
L.setLevel('testcentre'); L.clearWear();
const st = L.LEVEL.subtrack, hw = st.width / 2;
const car = makeCar('hatch-rwd');
const p = L.onTrack(st, st.totalDist - 30, 0, {}); reset(car, p.x, p.y, p.rot);
const drv = createAIDriver(L.LEVEL, aiTraits(+(process.argv[2] || 4), 0, 1));
let t = 0, laps = 0, prev = null; const spans = []; let open = null;
while (t < 300 && laps < 2) {
  L.applyGround(car, PHYSICS_STEP_SECONDS); step(car, drv.drive(car, PHYSICS_STEP_SECONDS), PHYSICS_STEP_SECONDS); t += PHYSICS_STEP_SECONDS;
  const q = L.querySubtrack(st, car.x, car.y);
  if (prev !== null && prev > st.totalDist - 60 && q.trackDist < 60) laps++;
  if (laps >= 1) {
    const off = q.dist - hw;
    if (off > 0.3 && process.env.DUMP && q.trackDist > 200 && q.trackDist < 330) console.log(t.toFixed(2), q.trackDist.toFixed(0), car.x.toFixed(1), car.y.toFixed(1), (Math.hypot(car.vx, car.vy) * 3.6).toFixed(0), off.toFixed(1));
    if (off > 0.3) { if (!open) { open = { from: q.trackDist, t0: t, worst: 0, speed: 0 }; spans.push(open); } open.to = q.trackDist; open.worst = Math.max(open.worst, off); open.speed = Math.max(open.speed, Math.hypot(car.vx, car.vy) * 3.6); open.t1 = t; }
    else open = null;
  }
  prev = q.trackDist;
}
console.log('lap', t.toFixed(1), 'spans', spans.length);
for (const s of spans) console.log(`m ${s.from.toFixed(0)}-${s.to.toFixed(0)} ${(s.t1 - s.t0).toFixed(1)} s worst ${s.worst.toFixed(1)} m top ${s.speed.toFixed(0)} km/h`);
