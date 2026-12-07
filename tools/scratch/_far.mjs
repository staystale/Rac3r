// _far.mjs: the ground's height 60-300 m off the road against the nearest road point's rise (LV, env switch)
const { setLevel } = await import('../../src/world/load.ts');
const world = await import('../../src/world/state.ts');
const terrain = await import('../../src/world/terrain.ts');
const { querySubtrack } = await import('../../src/world/tyrewall.ts');
setLevel(process.env.LV);
const lv = world.LEVEL, sub = lv.subtrack, pts = sub.pts, fin = lv.stage ? lv.stage.finish : sub.totalDist;
for (let d = 0; d < fin; d += 25) { const p = pts.find((q) => q.dist >= d); terrain.bumpAt(p.x, p.y); }
let worst = 0, sum = 0, n = 0, steep = 0;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (let i = 0; i < 4000; i++) {
  const p = pts[Math.floor(rnd() * pts.length)], ang = rnd() * 6.283, off = 60 + rnd() * 240;
  const x = p.x + Math.cos(ang) * off, y = p.y + Math.sin(ang) * off;
  let best = null, bestD = Infinity;
  for (let k = 0; k < pts.length; k += 3) { const dd = Math.hypot(pts[k].x - x, pts[k].y - y); if (dd < bestD) { bestD = dd; best = pts[k]; } }
  if (bestD < 60) continue;
  const ground = terrain.bumpAt(x, y);
  const ref = lv.climb(best.dist, best.x, best.y, -1);
  const diff = Math.abs(ground - ref); worst = Math.max(worst, diff); sum += diff; n++;
  const gx = terrain.bumpAt(x + 4, y), gy = terrain.bumpAt(x, y + 4);
  if (Math.max(Math.abs(gx - ground), Math.abs(gy - ground)) / 4 > 0.4) steep++;
}
console.log(process.env.LV, 'far points', n, 'mean |ground - nearest road rise|', (sum / n).toFixed(1), 'm, worst', worst.toFixed(1), 'm, slopes over 40%:', steep);
