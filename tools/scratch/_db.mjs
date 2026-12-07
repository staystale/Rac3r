process.env.DAKAR = '1';
const { setLevel } = await import('../../src/world/load.ts');
const world = await import('../../src/world/state.ts');
const t0 = performance.now();
setLevel(process.env.ID || 'dakar-1');
const lv = world.LEVEL;
console.log(lv.id, (performance.now() - t0).toFixed(0) + 'ms', 'km', (lv.stage.finish / 1000).toFixed(2), 'props', lv.props.length, 'bumps', lv.bumps.length, 'patches', lv.patches.length, 'covers', lv.covers.length, 'cones', lv.cones.length);
