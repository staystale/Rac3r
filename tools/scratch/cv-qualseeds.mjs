// cv-qualseeds.mjs - which driver seeds finish a lap of Ebisoo against the real armco (simulated run).
// DIFF=4 FROM=1 TO=20 node tools/scratch/cv-qualseeds.mjs
process.env.DRIFT = '1'; process.env.DRIFTEVENT = '1';
const { makeCar } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const { createAIDriver } = await import('../../src/ai/circuit.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const { game } = await import('../../src/game/state.ts');
const { startAiRun, stepAiRunFor } = await import('../../src/game/driftsim.ts');
L.setLevel('ebisoo'); L.clearWear();
game.car = makeCar('drift-s13');
const diff = Number(process.env.DIFF ?? 4);
for (let seed = Number(process.env.FROM ?? 1); seed <= Number(process.env.TO ?? 20); seed++) {
  const entry = { car: makeCar('drift-s13'), drv: createAIDriver(L.LEVEL, aiTraits(diff, 0, 1, seed)), inGate: false };
  const aiRun = startAiRun(entry, 0);
  while (!stepAiRunFor(aiRun, 1000));
  console.log(seed, aiRun.run.points, aiRun.run.end, aiRun.run.t.toFixed(1));
}
