// tools/scratch/_tcclear.mjs - what of the TEST CENTRE stands on a road: node tools/scratch/_tcclear.mjs
process.env.TCMAP = '1';
const { buildTestCentre } = await import('../../src/world/levels/testcentre.ts');
const lv = buildTestCentre();
const ringHalf = lv.subtrack.width / 2;
const segDist = (x, y, a, b) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1e-9;
  const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l2));
  return Math.hypot(a[0] + dx * t - x, a[1] + dy * t - y);
};
const roadDist = (x, y) => {
  let best = { d: 1e9, what: '' };
  const ring = lv.subtrack.pts;
  for (let i = 0; i < ring.length; i++) {
    const d = segDist(x, y, [ring[i].x, ring[i].y], [ring[(i + 1) % ring.length].x, ring[(i + 1) % ring.length].y]) - ringHalf;
    if (d < best.d) best = { d, what: 'ring' };
  }
  lv.lanes.forEach((lane, li) => {
    for (let i = 1; i < lane.pts.length; i++) {
      const d = segDist(x, y, lane.pts[i - 1], lane.pts[i]) - lane.width / 2;
      if (d < best.d) best = { d, what: 'lane' + li };
    }
  });
  return best;
};
let bad = 0;
for (const s of lv.solids) {
  // the solid's four corners and its centre
  const c = Math.cos(s.rot), n = Math.sin(s.rot);
  let worst = { d: 1e9, what: '' };
  for (const [u, v] of [[0, 0], [-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1], [0, 1], [-1, 0], [1, 0]]) {
    const r = roadDist(s.x + c * u * s.w / 2 - n * v * s.h / 2, s.y + n * u * s.w / 2 + c * v * s.h / 2);
    if (r.d < worst.d) worst = r;
  }
  if (worst.d < 0.3) { bad++; console.log('ON ROAD', s.kind, s.x.toFixed(1), s.y.toFixed(1), s.w.toFixed(1), s.h.toFixed(1), worst.what, worst.d.toFixed(2)); }
}
for (const l of lv.lamps) { const r = roadDist(l.x, l.y); if (r.d < 0.8) { bad++; console.log('LAMP ON ROAD', l.x.toFixed(1), l.y.toFixed(1), r.what, r.d.toFixed(2)); } }
for (const k of lv.cones) { const r = roadDist(k.x, k.y); if (r.d < 0.5 && !['cone'].includes(k.kind)) console.log('chevron near road', k.kind, k.x.toFixed(1), k.y.toFixed(1), r.d.toFixed(2)); }
console.log('on road:', bad);
// trees, boards and lamps inside a tarmac area (a lot, the forecourt, the pan)
let inLot = 0;
for (const prop of lv.props.filter((q) => ['tree', 'board', 'block'].includes(q.kind))) {
  for (const zone of lv.zones) {
    const hw = zone.w / 2 + 1, hh = zone.h / 2 + 1;
    if (Math.abs(prop.x - zone.x) < hw && Math.abs(prop.y - zone.y) < hh && !(prop.kind === 'block')) {
      inLot++; console.log('IN AREA', prop.kind, prop.label || '', prop.x.toFixed(0), prop.y.toFixed(0), 'zone', zone.x, zone.y);
    }
  }
}
const trees = lv.props.filter((q) => q.kind === 'tree').length;
console.log('trees', trees, 'in areas', inLot);
