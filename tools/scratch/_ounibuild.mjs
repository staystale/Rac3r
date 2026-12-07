// _turinibuild.mjs: builds Col de Turini headless: size, counts, build ms, the AI line's predicted time
// TURINI=1 node tools/scratch/_turinibuild.mjs
process.env.OUNINPOHJA = '1';
const { setLevel } = await import('../../src/world/load.ts');
const world = await import('../../src/world/state.ts');
const { lineRun } = await import('../../src/ai/line.ts');
const { makeCar } = await import('../../src/vehicle.ts');
const t0 = performance.now();
setLevel('ouninpohja');
const level = world.LEVEL, ms = performance.now() - t0;
const spec = makeCar(process.env.CAR || 'rally-4x4').spec;
const run = lineRun(level, spec, 1, Infinity, level.stage.finish);
console.log('ouninpohja build', ms.toFixed(0), 'ms; stage km', (level.stage.finish / 1000).toFixed(2), 'props', level.props.length,
  'cones', level.cones.length, 'solids', level.solids.length, 'floor', level.floor, 'snowy', level.snowy,
  'AI-line predicted', run.t.toFixed(0), 's =', (run.t / 60).toFixed(2), 'min, avg', (level.stage.finish / run.t * 3.6).toFixed(0), 'km/h');
