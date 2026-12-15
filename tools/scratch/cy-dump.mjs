// cy-dump.mjs - per-step dump of one AI's solo run on Ebisoo WITH the fence (game/driftsim.ts):
// DIFF=2 AI=3 RUN=0 COUNT=8 SEED=3 A0=40 A1=150 EVERY=0.15 node tools/scratch/cy-dump.mjs
process.env.DRIFT = '1'; process.env.DRIFTEVENT = '1';
const { makeCar } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const { dealtCar } = await import('./cy-field.mjs');
const { createAIDriver } = await import('../../src/ai/circuit.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const { game } = await import('../../src/game/state.ts');
const { startAiRun, stepAiRun } = await import('../../src/game/driftsim.ts');
L.setLevel('ebisoo'); L.clearWear();
Object.assign((await import('../../src/ai/driftControl.ts')).GAINS, JSON.parse(process.env.G || '{}'));
const E = process.env, diff = Number(E.DIFF ?? 2), idx = Number(E.AI ?? 3), count = Number(E.COUNT ?? 8), seed = Number(E.SEED ?? 3);
game.car = makeCar(E.CAR || 'drift-s13');
const { car } = dealtCar(idx, count, seed);
const entry = { car, drv: createAIDriver(L.LEVEL, aiTraits(diff, idx, count, seed)), inGate: false };
const aiRun = startAiRun(entry, Number(E.RUN ?? 0));
const drv = aiRun.drv, orig = drv.drive; let last = null;
drv.drive = (...a) => (last = orig.apply(drv, a));
const a0 = Number(E.A0 ?? 0), a1 = Number(E.A1 ?? 1e9), every = Number(E.EVERY ?? 0.15); let next = 0;
while (!aiRun.run.end) {
  stepAiRun(aiRun);
  const r = aiRun.read, d = drv.state.drift, t = aiRun.run.t;
  if (r.along >= a0 && r.along <= a1 && t >= next) {
    next = t + every;
    console.log(`g${car.gear}/${Math.round(car.rpm)} t${t.toFixed(1)} al${Math.round(r.along)} v${r.speedMs.toFixed(1)} ang${(r.angle * 57.3).toFixed(0)} lat${r.lateral.toFixed(1)} edge${r.edgeM.toFixed(1)} ${d ? d.phase : '-'} aim${d ? (d.aim * 57.3).toFixed(0) : '-'} vW${d ? d.vWant.toFixed(1) : '-'} R${d ? Math.round(1 / (d.kappa || 1e-9)) : '-'} thr${last?.throttle.toFixed(2)} br${last?.brake.toFixed(2)} st${last?.steer.toFixed(2)} hb${last?.handbrake}`);
  }
}
console.log('END', aiRun.run.end, aiRun.run.t.toFixed(1), 'at', Math.round(aiRun.read.along), 'pts', aiRun.run.points);
