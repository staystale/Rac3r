// _tc4ring.mjs - the ring's roundabouts: how far the ring's road edges stray from the straight arm plus the
// roundabout's own ring (m), and the tightest bend of the ring's centre line near each (m radius).
// TCLAYOUT4=1 node tools/scratch/_tc4ring.mjs   (nothing is written)
const R = await import('../../src/world/levels/tcroads.ts');
const pts = R.ringPoints();
const HALF = 4;
for (const round of R.RING_ROUNDABOUTS) {
  const [cx, cy] = round.at;
  // the arm band: the straight through the middle along the ring's own side (x or y of the centre)
  const along = Math.abs(cy) > 100 ? 'x' : 'y';   // top/bottom: ring runs along x; east/west: along y
  let worst = 0, minR = Infinity, n = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length], o = pts[(i + pts.length - 1) % pts.length];
    const d = Math.hypot(p[0] - cx, p[1] - cy);
    if (d > round.radiusM + 40) continue;
    // the centre line's offsets from the union (the arm band |across| < 4, or the loop |d - r| < 4)
    const across = along === 'x' ? Math.abs(p[1] - cy) : Math.abs(p[0] - cx);
    const outLoop = Math.abs(d - round.radiusM);
    const stray = Math.min(Math.max(0, across - HALF), Math.max(0, outLoop - HALF));
    worst = Math.max(worst, stray); n++;
    // radius of curvature at p from three points
    const a = Math.hypot(q[0] - p[0], q[1] - p[1]), b = Math.hypot(p[0] - o[0], p[1] - o[1]);
    const c = Math.hypot(q[0] - o[0], q[1] - o[1]);
    const area = Math.abs((p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0])) / 2;
    if (area > 1e-6) minR = Math.min(minR, (a * b * c) / (4 * area));
  }
  console.log(`${round.name}: ${n} ring points within 40 m; centre line strays outside arm+loop by ${worst.toFixed(2)} m at most; tightest bend radius ${minR.toFixed(1)} m`);
}
