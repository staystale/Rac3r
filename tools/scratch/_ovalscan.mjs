// _ovalscan.mjs - static scan: a car at every place across the road, along the road, asked for
// the obstacle step with each object near it alone; hits by track distance and object.
import * as L from '../../src/lab.ts';
import { createCones } from '../../src/cones.ts';
import { racingLine } from '../../src/ai/line.ts';
import { obstacleStep } from '../../src/ai/driverObstacle.ts';
import { activeLamps } from '../../src/world/lamps.ts';
const lv = process.argv[2] ?? 'stock-car', V = +(process.argv[3] ?? 18);
L.setLevel(lv); L.clearWear();
const cones = createCones(); cones.reset();
const sub = L.LEVEL.subtrack, line = racingLine(L.LEVEL), hw = line.hw;
const objs = [...cones.list.filter((o) => !['banger', 'caravan'].includes(o.kind)).map((o) => ({ x: o.x, y: o.y, r: o.r, kind: o.kind })),
  ...activeLamps().map((o) => ({ x: o.x, y: o.y, r: o.solid.r ?? 0.3, fixed: true, kind: 'LAMP' }))];
console.log(lv, 'objects', objs.length, 'line n', line.n, 'sp', line.sp.toFixed(2), 'hw', hw);
const kinds = {}; for (const o of objs) { const q = L.querySubtrack(sub, o.x, o.y); o.d = q.trackDist; o.off = (q.side === 'left' ? 1 : -1) * q.dist; o.out = q.dist; const k = kinds[o.kind] ??= { n: 0, min: 1e9, max: 0 }; k.n++; k.min = Math.min(k.min, q.dist); k.max = Math.max(k.max, q.dist); }
console.log(JSON.stringify(kinds));
const idx = (p) => ((p % line.n) + line.n) % line.n, bins = {};
let states = 0;
for (let i = 0; i < line.n; i += 2) for (let off = -6.4; off <= 6.4; off += 0.8) for (const yaw of [-0.3, -0.15, 0, 0.15, 0.3]) {
  const p = line.pts[i], a = p.h, nx = -Math.sin(a), ny = Math.cos(a), lat = off - p.off;
  const car = { x: p.x + nx * lat, y: p.y + ny * lat, heading: a + yaw, vx: V * Math.cos(a), vy: V * Math.sin(a), spec: { wid: 1.8 } };
  states++;
  for (const o of objs) {
    if ((o.x - car.x) ** 2 + (o.y - car.y) ** 2 > 2025) continue;
    const hit = obstacleStep({ line, main: line, state: {} , traits: {} }, car, { obstacles: [o] }, line, i, idx, V, 0.5, p.off, lat, hw - 1.1, lat, 0.01);
    if (hit === null) continue;
    const b = Math.floor(p.dist / 20) * 20, B = bins[b] ??= { n: 0, off: {} };
    B.n++; const k = o.kind + (o.out > hw + 0.5 ? ' OFFROAD' : ' on') + ' ' + o.out.toFixed(0) + 'm'; B.off[k] = (B.off[k] || 0) + 1;
    (B.lat ??= []).push(off);
  }
}
console.log('states', states);
for (const b of Object.keys(bins).map(Number).sort((x, y) => x - y)) console.log(String(b).padStart(5), bins[b].n, 'car off middle', Math.min(...bins[b].lat).toFixed(1), Math.max(...bins[b].lat).toFixed(1), JSON.stringify(bins[b].off));
