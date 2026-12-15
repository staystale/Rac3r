// df-trace.mjs - one tandem pair's gap each second: LEAD=0 CHASE=1 COUNT=4 DIFF=3 SEED=3
process.env.DRIFT = '1'; process.env.DRIFTEVENT = '1';
const { makeCar } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const { dealtCar } = await import('./cy-field.mjs');
const { createAIDriver } = await import('../../src/ai/circuit.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const { game } = await import('../../src/game/state.ts');
const { newPair, placePair, stepPair } = await import('../../src/game/tandemsim.ts');
const { lapGapOf } = await import('../../src/ai/tandemJudge.ts');
L.setLevel('ebisoo'); L.clearWear();
const count = Number(process.env.COUNT ?? 4), diff = Number(process.env.DIFF ?? 3), seed = Number(process.env.SEED ?? 3);
game.car = makeCar('drift-s13');
const entries = [];
for (let i = 0; i < count; i++) { const { car } = dealtCar(i, count, seed);
  entries.push({ car, drv: createAIDriver(L.LEVEL, aiTraits(diff, i, count, seed)), inGate: false }); }
const a = entries[Number(process.env.LEAD ?? 0)], b = entries[Number(process.env.CHASE ?? 1)];
const pair = newPair(a.car, a, b.car, b, Number(process.env.RUNIDX ?? 0)); placePair(pair);
let n = 0;
while (!pair.done && n < 120 * 150) { stepPair(pair); n++;
  if (n % 60 === 0) { const g = lapGapOf(pair.lead.read.along, pair.chase.read.along, pair.cj.lap);
    console.log(`${(n / 120).toFixed(1)}s gap ${g.toFixed(1)} vL ${pair.lead.read.speedMs.toFixed(1)} vC ${pair.chase.read.speedMs.toFixed(1)} pace ${pair.chase.ask.pace.toFixed(2)} angL ${pair.lead.read.angle.toFixed(2)} angC ${pair.chase.read.angle.toFixed(2)} ends ${pair.lead.run.end} ${pair.chase.run.end} cont ${pair.cj.contacts}`); } }
