process.env.DAKAR = '1';
const { setLevel } = await import('../../src/world/load.ts');
const world = await import('../../src/world/state.ts');
const wear = await import('../../src/world/wear.ts');
for (const id of ['dakar-1', 'dakar-2', 'dakar-3']) {
  const t0 = performance.now(); setLevel(id); const ms = performance.now() - t0;
  const lv = world.LEVEL, pts = lv.subtrack.pts, count = {}; let n = 0;
  for (let i = 0; i < pts.length; i += 4) for (const off of [-40, -10, 10, 40]) {
    const p = pts[i], x = p.x - Math.sin(p.heading) * off, y = p.y + Math.cos(p.heading) * off;
    const id2 = wear.groundSurfaceAt(x, y).id; count[id2] = (count[id2] || 0) + 1; n++;
  }
  console.log(id, 'build', ms.toFixed(0) + 'ms', 'zones', lv.zones.length, 'patches', lv.patches.length, 'anchors', lv.groundField.spec.anchors.length, Object.entries(count).map(([k, v]) => `${k} ${(100 * v / n).toFixed(0)}%`).join(' '));
}
