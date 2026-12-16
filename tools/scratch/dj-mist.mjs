// dj-mist.mjs - the learner's mistakes in the qualifying runs: per difficulty, how many runs drew one of the
// owner's mistake patterns, how many began it, and how those runs ended against the clean runs.
// DIFFS=0,2,4 SEED=3 COUNT=16 [G='{"lnMist":1}'] node tools/scratch/dj-mist.mjs
process.env.DRIFT = '1'; process.env.DRIFTEVENT = '1';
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
const E = process.env, count = Number(E.COUNT ?? 16), seed = Number(E.SEED ?? 3);
game.car = makeCar('drift-s13');
for (const diff of (E.DIFFS ?? '0,2,4').split(',').map(Number)) {
  const stat = { drew: 0, began: 0, clean: 0, kinds: {}, endDrew: {}, endClean: {}, endBegan: {} };
  for (let i = 0; i < count; i++) {
    const { car } = dealtCar(i, count, seed);
    const entry = { car, drv: createAIDriver(L.LEVEL, aiTraits(diff, i, count, seed)), inGate: false };
    for (let pass = 0; pass < 2; pass++) {
      const aiRun = startAiRun(entry, pass);
      while (!aiRun.run.end) stepAiRun(aiRun);
      const learn = aiRun.drv.state.drift?.learn, end = aiRun.run.end;
      const bucket = !learn?.mistake ? stat.endClean : learn.mistakeT >= 0 ? stat.endBegan : stat.endDrew;
      bucket[end] = (bucket[end] ?? 0) + 1;
      if (learn?.mistake) { stat.drew++; if (learn.mistakeT >= 0) { stat.began++; stat.kinds[learn.mistake.kind] = (stat.kinds[learn.mistake.kind] ?? 0) + 1; } } else stat.clean++;
    }
  }
  console.log('diff', diff, 'runs', count * 2, 'drew', stat.drew, 'began', stat.began, JSON.stringify(stat.kinds), 'ends: clean', JSON.stringify(stat.endClean), 'began', JSON.stringify(stat.endBegan), 'drew-not-began', JSON.stringify(stat.endDrew));
}
