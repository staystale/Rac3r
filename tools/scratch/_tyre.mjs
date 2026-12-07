process.env.DAKAR = '1';
const { setLevel } = await import('../../src/world/load.ts');
const world = await import('../../src/world/state.ts');
const { querySubtrack } = await import('../../src/world/tyrewall.ts');
setLevel('dakar-3');
const lv = world.LEVEL;
for (const c of lv.cones) { const d = querySubtrack(lv.subtrack, c.x, c.y).dist; if (d < lv.subtrack.width / 2 + 1) console.log(c.kind, c.x.toFixed(0), c.y.toFixed(0), 'dist', d.toFixed(1)); }
