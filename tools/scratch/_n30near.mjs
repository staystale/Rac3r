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
