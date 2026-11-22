// _nearcmp.mjs - the grid's nearest track point against a scan of every point, on several levels, at points on,
// beside and far off each lap
const base = new URL('../../src/', import.meta.url).href;
const { LEVELS } = await import(base + 'world/levels/index.ts');
const { buildLevel } = await import(base + 'world/load.ts');
const { nearestPointIndex } = await import(base + 'game/nearestpoint.ts');
let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
for (const id of ['spikes-peak', 'sweaty-lamb', 'stock-car', 'thruston', 'knobhill', 'oldwobbly', 'holjes']) {
  const entry = LEVELS.find((lv) => lv.id === id);
  if (!entry) { console.log(id, 'not listed'); continue; }
  const level = buildLevel(entry) || entry, sub = level.subtrack, pts = sub.pts;
  let same = 0, differ = 0, scanMs = 0, gridMs = 0;
  for (let i = 0; i < 4000; i++) {
    const at = pts[Math.floor(rand() * pts.length)], far = [3, 10, 30, 200][i % 4];
    const x = at.x + (rand() - 0.5) * 2 * far, y = at.y + (rand() - 0.5) * 2 * far;
    let t0 = performance.now(), best = -1, bestD2 = Infinity;
    for (let k = 0; k < pts.length; k++) {
      const dist2 = (x - pts[k].x) ** 2 + (y - pts[k].y) ** 2;
      if (dist2 < bestD2) { bestD2 = dist2; best = k; }
    }
    scanMs += performance.now() - t0;
    t0 = performance.now();
    const near = nearestPointIndex(sub, x, y);
    gridMs += performance.now() - t0;
    if (near.index === best && near.dist2 === bestD2) same++; else differ++;
  }
  console.log(id.padEnd(12), pts.length, 'points: same', same, 'differ', differ, '| us a call: scan',
    (scanMs / 4).toFixed(1), 'grid', (gridMs / 4).toFixed(1));
}
