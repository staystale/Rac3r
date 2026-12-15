// cy-traj.mjs - an AI solo run's track (x, y, heading, speed, angle) as JSON, with the fence:
// DIFF=4 AI=2 RUN=0 COUNT=8 SEED=3 node tools/scratch/cy-traj.mjs <out.json>   (run from a tree's tools/scratch)
import { writeFileSync } from 'node:fs';
process.env.DRIFT = '1'; process.env.DRIFTEVENT = '1';
const { makeCar } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const { dealtCar } = await import('./cy-field.mjs');
const { createAIDriver } = await import('../../src/ai/circuit.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const { game } = await import('../../src/game/state.ts');
const { startAiRun, stepAiRunFor } = await import('../../src/game/driftsim.ts');
L.setLevel('ebisoo'); L.clearWear();
const E = process.env;
game.car = makeCar('drift-s13');
const { car } = dealtCar(Number(E.AI ?? 2), Number(E.COUNT ?? 8), Number(E.SEED ?? 3));
const entry = { car, drv: createAIDriver(L.LEVEL, aiTraits(Number(E.DIFF ?? 4), Number(E.AI ?? 2), Number(E.COUNT ?? 8), Number(E.SEED ?? 3))), inGate: false };
const aiRun = startAiRun(entry, Number(E.RUN ?? 0));
const pts = []; let next = 0;
while (!aiRun.run.end) {
  stepAiRunFor(aiRun, 0);
  if (aiRun.run.t >= next) { next = aiRun.run.t + 0.1; pts.push([+car.x.toFixed(2), +car.y.toFixed(2), +car.heading.toFixed(3), +aiRun.read.speedMs.toFixed(1), +(aiRun.read.angle * 57.3).toFixed(0)]); }
}
const sub = L.LEVEL.subtrack;
writeFileSync(process.argv[2], JSON.stringify({ end: aiRun.run.end, t: aiRun.run.t, points: aiRun.run.points, pts,
  road: sub.pts.map((p) => [p.x, p.y, p.heading]), width: sub.width, barriers: L.LEVEL.barriers.map((b) => b.pts) }));
console.log(aiRun.run.end, aiRun.run.t.toFixed(1), aiRun.run.points);
