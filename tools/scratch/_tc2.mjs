process.env.TURINI = '1';
const { setLevel } = await import('../../src/world/load.ts');
const world = await import('../../src/world/state.ts');
const { querySubtrack } = await import('../../src/world/tyrewall.ts');
setLevel('turini');
const lv = world.LEVEL, half = lv.subtrack.width / 2, sol = lv.solids;
for (let i = 0; i < sol.length; i++) for (let j = i + 1; j < sol.length; j++) {
  const a = sol[i], b = sol[j], reach = (a.w + a.h + b.w + b.h) / 4;
  if (Math.hypot(a.x - b.x, a.y - b.y) < reach * 0.7) console.log('overlap', a.kind, a.x.toFixed(0), a.y.toFixed(0), a.w.toFixed(1), 'with', b.kind, b.x.toFixed(0), b.y.toFixed(0), b.w.toFixed(1));
}
for (const c of lv.cones) { if (!c.kind.startsWith('stone')) continue; const q = querySubtrack(lv.subtrack, c.x, c.y); if (q.dist < half && c.kind !== 'stone') console.log(c.kind, c.x.toFixed(0), c.y.toFixed(0), 'dist', q.dist.toFixed(1), 'at', q.trackDist.toFixed(0)); }
