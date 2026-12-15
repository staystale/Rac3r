// cp-hockspot.mjs - what stands near a spot (game m): barriers, solids, roads. node ... x y radius
process.env.HOCKENHEIM = '1';
const L = await import('../../src/lab.ts');
const { querySubtrack } = await import('../../src/world/tyrewall.ts');
L.setLevel('hockenheim');
const [qx, qy, rad = 25] = process.argv.slice(2).map(Number);
const hit = querySubtrack(L.LEVEL.subtrack, qx, qy);
console.log('track dist', hit.dist.toFixed(1), 'lap', hit.trackDist.toFixed(0), 'side', hit.side);
for (const [i, b] of L.LEVEL.barriers.entries()) {
  const near = b.pts.filter(([x, y]) => Math.hypot(x - qx, y - qy) < rad);
  if (near.length) console.log('barrier', i, b.kind, b.pts.length, 'pts; near', near.slice(0, 3).map(([x, y]) => `${x | 0},${y | 0}`).join(' '));
}
for (const [i, s] of (L.LEVEL.solids || []).entries()) if (Math.hypot(s.x - qx, s.y - qy) < rad + 10) console.log('solid', i, JSON.stringify(s).slice(0, 120));
for (const [i, ln] of (L.LEVEL.lanes || []).entries()) if (ln.pts.some(([x, y]) => Math.hypot(x - qx, y - qy) < rad)) console.log('lane', i, ln.surface?.name || '', ln.width, ln.kind || '');
