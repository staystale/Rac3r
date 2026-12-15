// ck_turini.mjs (worker CK) - what lies under the wedge spots of Turini (s 2244, 3788): the ground,
// the road query, the level's covers and zones there. node ck_turini.mjs
process.env.ESTONIA = '1'; process.env.DRIFT = '1';
const L = await import('../../../src/lab.ts');
const { addStageLevels } = await import('../../../src/stagegen.ts');
const W = await import('../../../src/world/wear.ts');
addStageLevels();
L.setLevel('turini');
const sub = L.LEVEL.subtrack;
for (const [x, y, label] of [[-20.8, -1123.1, 's2244'], [-334.3, -1915.2, 's3788']]) {
  const q = L.querySubtrack(sub, x, y);
  console.log(label, 'trackDist', q.trackDist.toFixed(0), 'dist', q.dist.toFixed(1), 'side', q.side, 'width', sub.width);
  const seen = {};
  for (let dx = -12; dx <= 12; dx += 3) for (let dy = -12; dy <= 12; dy += 3) {
    const g = W.groundAt(x + dx, y + dy);
    const k = g.surface.id + (g.cover ? '+' + g.cover : '');
    seen[k] = (seen[k] || 0) + 1;
  }
  console.log('  ground mix in 24 m square', JSON.stringify(seen));
  const near = (L.LEVEL.covers || []).filter((c) => c.x != null ? Math.hypot(c.x - x, c.y - y) < 60 : false);
  console.log('  covers near', near.length, JSON.stringify(near.slice(0, 3)).slice(0, 300));
  console.log('  zones', JSON.stringify((L.LEVEL.zones || []).filter((z) => z.from != null && q.trackDist >= z.from - 30 && q.trackDist <= z.to + 30)).slice(0, 300));
  // curvature
  const a = L.onTrack(sub, q.trackDist - 20, 0, {}), b = L.onTrack(sub, q.trackDist + 20, 0, {});
  let turn = b.rot - a.rot; turn = Math.atan2(Math.sin(turn), Math.cos(turn));
  console.log('  heading change over 40 m of road (rad)', turn.toFixed(2));
  const solids = (L.LEVEL.solids || []).filter((s) => Math.hypot(s.x - x, s.y - y) < 12).length;
  console.log('  solids within 12 m', solids, 'barriers', (L.LEVEL.barriers || []).filter((s) => s.x1 != null && Math.hypot((s.x1 + s.x2) / 2 - x, (s.y1 + s.y2) / 2 - y) < 20).length);
}
console.log('level keys with oil/puddle?', Object.keys(L.LEVEL).filter((k) => /oil|pud|cover|hazard/i.test(k)));
// the solids near each wedge spot, with their distance to the road's middle line
for (const [x, y, label] of [[-19.5, -1121.5, 's2242'], [-334.3, -1915.2, 's3788']]) {
  const near = (L.LEVEL.solids || []).filter((s) => Math.hypot(s.x - x, s.y - y) < 16);
  console.log(label, 'solids within 16 m:');
  for (const s of near) {
    const q = L.querySubtrack(sub, s.x, s.y);
    console.log('  ', JSON.stringify({ k: s.kind || s.k, x: +s.x.toFixed(1), y: +s.y.toFixed(1), r: s.r, hw: s.hw, hh: s.hh }), 'road dist', q.dist.toFixed(1), q.side, 'at', q.trackDist.toFixed(0), 'from car', Math.hypot(s.x - x, s.y - y).toFixed(1));
  }
}
