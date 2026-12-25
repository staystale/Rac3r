// _driftcar32.mjs - ONE drift build against the same AI drivers on ebisoo (cv-qualsim.mjs's run, the
// field replaced): CARS=a,b SEEDS=3,4,5 COUNT=12 DIFF=2 node tools/scratch/_driftcar32.mjs
// Per car, over every (seed, driver) pair, two solo runs each: the mean points, the run ends, the
// spins over 0.5 s and the mean angle score.
process.env.DRIFT = '1';
process.env.DRIFTEVENT = '1';
const { makeCar } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const { fitDriftBuild } = await import('../../src/game/driftdeal.ts');
const { createAIDriver } = await import('../../src/ai/circuit.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const { game } = await import('../../src/game/state.ts');
const { startAiRun, stepAiRunFor } = await import('../../src/game/driftsim.ts');
L.setLevel('ebisoo'); L.clearWear();
// TUNE='{"id":"mustung-s550","row":{"finalDrive":4.2},"curve":{"nm":700,"kw":420,"kwAt":7000}}':
// try a figure change on one race row without editing the file (nothing is saved)
if (process.env.TUNE) {
  const tune = JSON.parse(process.env.TUNE);
  const { rallyRowOf } = await import('../../src/carlevels.ts');
  const { realCurve } = await import('../../src/realcars.ts');
  const row = rallyRowOf(tune.id);
  Object.assign(row, tune.row || {});
  if (tune.curve) row.curve = realCurve({ idle: 1300, low: 0.5, nmFrom: 4500, nmTo: 6000, redline: row.redline, ...tune.curve });
}
const cars = (process.env.CARS || 'mustung-s550').split(',');
const seeds = (process.env.SEEDS || '3,4,5').split(',').map(Number);
const count = Number(process.env.COUNT ?? 12), diff = Number(process.env.DIFF ?? 2);
game.car = makeCar(cars[0]);
for (const id of cars) {
  const sum = { runs: 0, points: 0, spins: 0, angle: 0, angleRuns: 0, ends: {} };
  for (const seed of seeds) {
    for (let i = 0; i < count; i++) {
      const car = makeCar(id);
      fitDriftBuild(car, id);
      const entry = { car, drv: createAIDriver(L.LEVEL, aiTraits(diff, i, count, seed)), inGate: false };
      for (let pass = 0; pass < 2; pass++) {
        const aiRun = startAiRun(entry, pass);
        let worstSpin = 0;
        while (!aiRun.run.end) {
          stepAiRunFor(aiRun, 0);
          worstSpin = Math.max(worstSpin, aiRun.run.spinS);
        }
        sum.runs++;
        sum.points += aiRun.run.points;
        if (worstSpin > 0.5) sum.spins++;
        sum.ends[aiRun.run.end] = (sum.ends[aiRun.run.end] || 0) + 1;
        if (aiRun.run.split) { sum.angle += aiRun.run.split.angle; sum.angleRuns++; }
      }
    }
  }
  console.log(id.padEnd(22), 'runs', sum.runs, 'meanPts', (sum.points / sum.runs).toFixed(1), 'spins>0.5s', sum.spins,
    'ends', JSON.stringify(sum.ends), 'meanAngle', (sum.angle / Math.max(1, sum.angleRuns)).toFixed(2));
}
