// dr-pose.mjs - the car's pose at the first moment of a slide (15 deg+, 9 m/s+, on the road) after lap metre FROM in one AI run: prints one JSON line
// {x, y, heading, vx, vy, yawRate, s, lat, beta}. AI=0 DIFF=4 SEED=3 RUN=0 FROM=200 [G=...|GB64=...] node tools/scratch/dr-pose.mjs
process.env.DRIFT = '1'; process.env.DRIFTEVENT = '1';
const { makeCar } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const { dealtCar } = await import('./cy-field.mjs');
const { createAIDriver } = await import('../../src/ai/circuit.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const { game } = await import('../../src/game/state.ts');
const { startAiRun, stepAiRun } = await import('../../src/game/driftsim.ts');
const { GAINS } = await import('../../src/ai/driftControl.ts');
Object.assign(GAINS, JSON.parse(process.env.GB64 ? Buffer.from(process.env.GB64, 'base64').toString() : process.env.G || '{}'));
L.setLevel('ebisoo'); L.clearWear();
const E = process.env, count = 16, diff = Number(E.DIFF ?? 4), seed = Number(E.SEED ?? 3), idx = Number(E.AI ?? 0), pass = Number(E.RUN ?? 0), from = Number(E.FROM ?? 200);
game.car = makeCar('drift-s13');
const { car } = dealtCar(idx, count, seed);
const entry = { car, drv: createAIDriver(L.LEVEL, aiTraits(diff, idx, count, seed)), inGate: false };
for (let p = 0; p <= pass; p++) {
  const aiRun = startAiRun(entry, p);
  while (!aiRun.run.end) {
    stepAiRun(aiRun);
    if (p !== pass) continue;
    const c = entry.car, h = aiRun.hit, hd = c.heading, v = Math.hypot(c.vx, c.vy);
    const beta = Math.atan2(-c.vx * Math.sin(hd) + c.vy * Math.cos(hd), Math.max(1, c.vx * Math.cos(hd) + c.vy * Math.sin(hd)));
    if (h.trackDist > from && Math.abs(beta) > 0.35 && v > 9 && h.dist < 3.5) {
      console.log(JSON.stringify({ x: c.x, y: c.y, heading: c.heading, vx: c.vx, vy: c.vy, yawRate: c.yawRate, s: h.trackDist, lat: h.side === 'left' ? h.dist : -h.dist, beta, v }));
      process.exit(0);
    }
  }
}
console.log('none');
