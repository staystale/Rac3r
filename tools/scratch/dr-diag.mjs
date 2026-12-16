// dr-diag.mjs - one AI run on Ebisoo, a per-step dump of how the controller steers the line: AI=0 DIFF=4 SEED=3 RUN=0 FROM=80 TO=300 EVERY=6 [G=...]
process.env.DRIFT = '1'; process.env.DRIFTEVENT = '1';
const { makeCar } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const { dealtCar } = await import('./cy-field.mjs');
const { createAIDriver } = await import('../../src/ai/circuit.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const { game } = await import('../../src/game/state.ts');
const { startAiRun, stepAiRun } = await import('../../src/game/driftsim.ts');
const { GAINS } = await import('../../src/ai/driftControl.ts');
const { profileAt } = await import('../../src/ai/driftLearn.ts');
Object.assign(GAINS, JSON.parse(process.env.GB64 ? Buffer.from(process.env.GB64, 'base64').toString() : process.env.G || '{}'));
L.setLevel('ebisoo'); L.clearWear();
const E = process.env, count = 16, diff = Number(E.DIFF ?? 4), seed = Number(E.SEED ?? 3), idx = Number(E.AI ?? 0), pass = Number(E.RUN ?? 0);
const from = Number(E.FROM ?? 0), to = Number(E.TO ?? 1e9), every = Number(E.EVERY ?? 6);
game.car = makeCar('drift-s13');
const profile = L.LEVEL.drift.profile;
const { car } = dealtCar(idx, count, seed);
const entry = { car, drv: createAIDriver(L.LEVEL, aiTraits(diff, idx, count, seed)), inGate: false };
console.log('s lat prof err | beta aim phase | v vWant | steer thr hb | path front damp angT | thrBase thrAng');
for (let p = 0; p <= pass; p++) {
  const aiRun = startAiRun(entry, p); let k = 0;
  while (!aiRun.run.end) {
    globalThis.DRDBG = undefined; stepAiRun(aiRun);
    if (p !== pass || k++ % every) continue;
    const h = aiRun.hit, lat = h.side === 'left' ? h.dist : -h.dist, s = h.trackDist;
    if (s < from || s > to) continue;
    const m = aiRun.drv.state.drift, d = globalThis.DRDBG ?? {}, c = entry.car, f = (x) => (+x).toFixed(2);
    const pl = profileAt(profile.lat, profile, s), hd = Math.cos(c.heading), sn = Math.sin(c.heading);
    const beta = Math.atan2(-c.vx * sn + c.vy * hd, Math.max(1, c.vx * hd + c.vy * sn));
    console.log(f(s), f(lat), f(pl), f(lat - pl), '|', f(beta), f(m?.aim ?? 0), m?.phase + (d.drifting ? '*' : ''), '|', f(Math.hypot(c.vx, c.vy)), f(m?.vWant ?? 0), '|', f(d.oSteer ?? 0), f(d.oThr ?? 0), f(d.oHb ?? 0), '|', f(d.path ?? 0), f(d.front ?? 0), f(d.damp ?? 0), f(d.angleTerm ?? 0), '|', f(d.thrBase ?? 0), f(d.thrAngle ?? 0));
  }
  if (p === pass) console.log('end', aiRun.run.end, aiRun.run.points);
}
