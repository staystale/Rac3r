// tools/scratch/_tcbuild.mjs - numbers of the built TEST CENTRE: node tools/scratch/_tcbuild.mjs
process.env.TCMAP = '1';
const { buildTestCentre } = await import('../../src/world/levels/testcentre.ts');
const lv = buildTestCentre();
const sub = lv.subtrack;
console.log('lap m', sub.totalDist.toFixed(0), 'pts', sub.pts.length);
let minR = 1e9, at = null;
const n = sub.pts.length, at8 = (i, dir) => { let j = i; while (Math.abs(((sub.pts[j % n].dist - sub.pts[i].dist) + sub.totalDist * 2) % sub.totalDist) < 8 || false) { j += dir; if (Math.abs(j - i) > 200) break; if (dir < 0 && j < 0) j += n; } return j; };
for (let i = 0; i < n; i++) {
  let a = i, b = i, da = 0, db = 0;
  while (da < 8) { a = (a - 1 + n) % n; da = (sub.pts[i].dist - sub.pts[a].dist + sub.totalDist) % sub.totalDist; }
  while (db < 8) { b = (b + 1) % n; db = (sub.pts[b].dist - sub.pts[i].dist + sub.totalDist) % sub.totalDist; }
  let dh = sub.pts[b].heading - sub.pts[a].heading; dh = Math.atan2(Math.sin(dh), Math.cos(dh));
  const r = (da + db) / Math.max(1e-4, Math.abs(dh));
  if (r < minR) { minR = r; at = [sub.pts[i].x.toFixed(0), sub.pts[i].y.toFixed(0)]; }
}
console.log('tightest radius m (16 m window)', minR.toFixed(1), at);
const cnt = {}; for (const b of lv.bays) cnt[b.kind] = (cnt[b.kind] || 0) + 1;
console.log('bays', lv.bays.length, cnt, 'paint', lv.paint.length, 'props', lv.props.length,
  'solids', lv.solids.length, 'lamps', lv.lamps.length, 'lanes', lv.lanes.length, 'cones', lv.cones.length);
