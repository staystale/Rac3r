// _edge.mjs: every loose object / tape post within M m of the road edge between road distances FROM and TO
// LV=turini FROM=1000 TO=1120 M=1 node tools/scratch/_edge.mjs  (env TURINI=1 etc. set by the caller)
const { setLevel } = await import('../../src/world/load.ts');
const world = await import('../../src/world/state.ts');
const { querySubtrack } = await import('../../src/world/tyrewall.ts');
setLevel(process.env.LV);
const lv = world.LEVEL, half = lv.subtrack.width / 2, m = Number(process.env.M || 1);
const from = Number(process.env.FROM), to = Number(process.env.TO);
let n = 0;
for (const c of [...lv.cones, ...lv.props]) {
  const q = querySubtrack(lv.subtrack, c.x, c.y);
  if (q.trackDist < from || q.trackDist > to) continue;
  const gap = q.dist - half;
  if (gap < m) { n++; console.log((c.kind || '?').padEnd(10), 'at', q.trackDist.toFixed(0), 'edge gap', gap.toFixed(2), 'xy', c.x.toFixed(0), c.y.toFixed(0)); }
}
console.log('count within', m, 'm of the edge:', n);
