process.env.TURINI = '1';
const { setLevel } = await import('../../src/world/load.ts');
const world = await import('../../src/world/state.ts');
const { querySubtrack } = await import('../../src/world/tyrewall.ts');
setLevel('turini');
const lv = world.LEVEL, half = lv.subtrack.width / 2, kinds = {};
for (const c of lv.cones) if (querySubtrack(lv.subtrack, c.x, c.y).dist < half) kinds[c.kind] = (kinds[c.kind] || 0) + 1;
console.log('cones on the road by kind', JSON.stringify(kinds));
for (const s of lv.solids) { const d = querySubtrack(lv.subtrack, s.x, s.y).dist; if (d < half + 0.5 + Math.max(s.w || 0, s.h || 0) / 2) console.log('solid', s.kind, s.x.toFixed(0), s.y.toFixed(0), 'w', s.w, 'h', s.h, 'dist', d.toFixed(1)); }
