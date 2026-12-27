// _n30near.mjs - what stands within 5 m of some spots of Shale Night (scratch): node
// tools/scratch/_n30near.mjs x,y x,y ...   (GRASSOVALS=1)
import * as L from '../../src/lab.ts';
L.setLevel('grassoval-speedway');
for (const spot of process.argv.slice(2)) {
  const [x, y] = spot.split(',').map(Number), found = [];
  for (const solid of L.LEVEL.solids || [])
    if (Math.hypot(solid.x - x, solid.y - y) < 5 + (solid.r || 0)) found.push(`solid ${solid.kind}@${solid.x.toFixed(0)},${solid.y.toFixed(0)}`);
  for (const barrier of L.LEVEL.barriers || [])
    for (const [bx, by] of barrier.pts) if (Math.hypot(bx - x, by - y) < 5) { found.push(`barrier ${barrier.kind}@${bx.toFixed(0)},${by.toFixed(0)}`); break; }
  const q = L.querySubtrack(L.LEVEL.subtrack, x, y);
  console.log(spot, 'dist from centre', q.dist.toFixed(1), found.join(' | ') || 'nothing within 5 m');
}
for (const spot of process.argv.slice(2).slice(0, 1)) {
  const [x, y] = spot.split(',').map(Number);
  const near = (L.LEVEL.props || []).filter((prop) => Math.hypot(prop.x - x, prop.y - y) < 45);
  console.log('props within 45 m of', spot, near.map((prop) => `${prop.kind}@${prop.x.toFixed(0)},${prop.y.toFixed(0)}`).join(' '));
  for (const barrier of L.LEVEL.barriers) console.log('barrier', barrier.kind, barrier.pts.length, 'first', barrier.pts[0].map(Math.round).join(','), 'last', barrier.pts.at(-1).map(Math.round).join(','));
}
