// _hillcmp.mjs - the hill climb's heights as driven: SPIKES PEAK's climb asked along the course as a car would,
// with the ground beside it, every value hashed (run with and without HILLCURSOR=1)
import { createHash } from 'node:crypto';
const base = new URL('../../src/', import.meta.url).href;
const { LEVELS } = await import(base + 'world/levels/index.ts');
const { buildLevel } = await import(base + 'world/load.ts');
const entry = LEVELS.find((lv) => lv.id === 'spikes-peak');
const level = buildLevel(entry) || entry;
const sub = level.subtrack, hash = createHash('sha256');
let count = 0, sum = 0;
const t0 = performance.now();
for (let dist = 0; dist < sub.totalDist; dist += 4) {
  const point = sub.pts.find((pt) => pt.dist >= dist) || sub.pts[sub.pts.length - 1];
  const nx = -Math.sin(point.heading), ny = Math.cos(point.heading);
  for (const out of [0, 8, -8, 25, -25, 60, -60]) {
    const value = level.climb(point.dist, point.x + nx * out, point.y + ny * out, Math.abs(out) - 6.5);
    hash.update(String(value));
    sum += value;
    count++;
  }
}
console.log('heights:', count, 'heights, sum', sum.toFixed(6), 'hash', hash.digest('hex').slice(0, 16), 'ms', (performance.now() - t0).toFixed(0));
