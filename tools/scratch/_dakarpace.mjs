// _dakarpace.mjs: the AI line's predicted stage time on each Dakar stage (ai/line.ts lineRun)
// DAKAR=1 node tools/scratch/_dakarpace.mjs
process.env.DAKAR = '1';
const { setLevel } = await import('../../src/world/load.ts');
const world = await import('../../src/world/state.ts');
const { lineRun } = await import('../../src/ai/line.ts');
const { makeCar } = await import('../../src/vehicle.ts');
const { DAKAR_STAGES } = await import('../../src/dakar.ts');
const spec = makeCar(process.env.CAR || 'rally-4x4').spec;
for (const stage of DAKAR_STAGES) {
  setLevel(stage.id);
  const LEVEL = world.LEVEL;
  const run = lineRun(LEVEL, spec, 1, Infinity, LEVEL.stage.finish);
  console.log(stage.id, 'km', (LEVEL.stage.finish / 1000).toFixed(2), 'predicted s', run.t.toFixed(0),
    'min', (run.t / 60).toFixed(2), 'avg km/h', (LEVEL.stage.finish / run.t * 3.6).toFixed(0));
}
