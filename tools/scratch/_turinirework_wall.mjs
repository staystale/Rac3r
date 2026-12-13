// _turinirework_wall.mjs: ground-height steps (walls) near the road around road m AT: max |dh| per 1 m over a grid
import * as L from '../../src/lab.ts';
L.setLevel('turini'); const sub = L.LEVEL.subtrack, at = +process.argv[2], R = +(process.argv[3] || 60), p = L.onTrack(sub, at, 0, {});
const h = (x, y) => { const q = L.querySubtrack(sub, x, y); return L.LEVEL.climb(q.trackDist, x, y, Math.max(0, q.dist - sub.width / 2)); };
let worst = 0, wx = 0, wy = 0, wd = 0;
for (let x = p.x - R; x <= p.x + R; x += 1) for (let y = p.y - R; y <= p.y + R; y += 1) { const q = L.querySubtrack(sub, x, y); if (q.dist > 14) continue; const dx = Math.abs(h(x + 1, y) - h(x, y)), dy = Math.abs(h(x, y + 1) - h(x, y)); const g = Math.max(dx, dy); if (g > worst) { worst = g; wx = x; wy = y; wd = q.dist; } }
console.log('road m', at, 'worst ground step per metre within 14 m of a road:', worst.toFixed(2), 'm at', wx.toFixed(0), wy.toFixed(0), 'distance from road', wd.toFixed(1));
