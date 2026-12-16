// dj-diag.mjs - one AI run on Ebisoo against the owner's profile: AI=0 DIFF=4 SEED=3 RUN=0 [G='{"learn":0}'] OUT=file.json
// writes the run's samples (every 0.1 s: lap s, lat, beta, speed, the controller's aim / phase) for the pictures.
process.env.DRIFT = '1'; process.env.DRIFTEVENT = '1';
const { writeFileSync } = await import('node:fs');
const { makeCar } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const { dealtCar } = await import('./cy-field.mjs');
const { createAIDriver } = await import('../../src/ai/circuit.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const { game } = await import('../../src/game/state.ts');
const { startAiRun, stepAiRun } = await import('../../src/game/driftsim.ts');
const { GAINS } = await import('../../src/ai/driftControl.ts');
Object.assign(GAINS, JSON.parse(process.env.G || '{}'));
L.setLevel('ebisoo'); L.clearWear();
const E = process.env, count = Number(E.COUNT ?? 16), diff = Number(E.DIFF ?? 4), seed = Number(E.SEED ?? 3), idx = Number(E.AI ?? 0), pass = Number(E.RUN ?? 0);
game.car = makeCar('drift-s13');
const { id: carId, car } = dealtCar(idx, count, seed);
const entry = { car, drv: createAIDriver(L.LEVEL, aiTraits(diff, idx, count, seed)), inGate: false };
const rows = [];
for (let p = 0; p <= pass; p++) {
  const aiRun = startAiRun(entry, p);
  let step = 0;
  while (!aiRun.run.end) {
    stepAiRun(aiRun);
    if (p === pass && step++ % 12 === 0) {
      const c = entry.car, h = c.heading, beta = Math.atan2(-c.vx * Math.sin(h) + c.vy * Math.cos(h), Math.max(1, c.vx * Math.cos(h) + c.vy * Math.sin(h)));
      const mem = aiRun.drv.state.drift;
      rows.push([+aiRun.run.t.toFixed(2), +aiRun.read.along.toFixed(1), +(aiRun.hit.side === 'left' ? aiRun.hit.dist : -aiRun.hit.dist).toFixed(2), +c.x.toFixed(1), +c.y.toFixed(1), +beta.toFixed(3), +Math.hypot(c.vx, c.vy).toFixed(2), mem ? +mem.aim.toFixed(2) : 0, mem ? mem.phase : '', mem?.learn ? mem.learn.ref.kind ?? '' : '']);
    }
  }
  if (p === pass) console.log(carId, 'skill', entry.drv.traits.skill.toFixed(2), 'run', pass, aiRun.run.end, aiRun.run.points, JSON.stringify(aiRun.run.split));
}
if (E.OUT) writeFileSync(E.OUT, JSON.stringify({ cols: ['t', 's', 'lat', 'x', 'y', 'beta', 'speed', 'aim', 'phase', 'mistake'], rows }));
let sl = 0, mx = 0; for (const r of rows) { if (Math.abs(r[5]) > 0.26 && r[6] > 8) sl++; mx = Math.max(mx, Math.abs(r[5])); }
console.log('slide%', (100 * sl / rows.length).toFixed(0), 'max beta', mx.toFixed(2), 'rows', rows.length);
