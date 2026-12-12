// _dakarhills.mjs: the new hills and pits per Dakar stage and their clearances (DAKARHILLS=1 DAKAR=1)
import * as L from '../../src/lab.ts';
import * as S from '../../src/world/state.ts';
import * as T from '../../src/world/terrain.ts';
const segDist = (px, py, a, b, c, d) => { const dx = c - a, dy = d - b, t = Math.max(0, Math.min(1, ((px - a) * dx + (py - b) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(px - a - dx * t, py - b - dy * t); };
for (const id of ['dakar-1', 'dakar-2', 'dakar-3']) {
  L.setLevel(id);
  const lv = S.LEVEL, dk = lv.dakar;
  const bumps = lv.bumps;
  const hills = bumps.filter((b) => b.kind === 'hump' && b.h >= 1.99 && b.r >= 10 && b.r <= 25);
  const pits = bumps.filter((b) => b.kind === 'dip' && b.d >= 0.99 && b.r >= 4 && b.r <= 12);
  const lengthKm = lv.stage.finish / 1000;
  let minGate = 1e9, minLand = 1e9, minRoute = 1e9;
  const route = lv.subtrack.pts;
  for (const b of [...hills, ...pits]) {
    for (const g of dk.gates) { const nx = -Math.sin(g.heading), ny = Math.cos(g.heading); minGate = Math.min(minGate, segDist(b.x, b.y, g.x - nx * g.half, g.y - ny * g.half, g.x + nx * g.half, g.y + ny * g.half) - b.r); }
    for (const m of dk.landmarks) if (['village', 'well', 'camp', 'finish'].includes(m.kind)) minLand = Math.min(minLand, Math.hypot(b.x - m.x, b.y - m.y) - b.r - m.size / 2);
    for (let i = 0; i < route.length; i += 3) minRoute = Math.min(minRoute, Math.hypot(b.x - route[i].x, b.y - route[i].y) - b.r);
  }
  console.log(id, 'km', lengthKm.toFixed(2), 'hills', hills.length, 'pits', pits.length, 'total bumps', bumps.length,
    'minGateGap', minGate.toFixed(1), 'minLandmarkGap', minLand.toFixed(1), 'minRouteGap', minRoute.toFixed(1),
    'hill h', hills.map((h) => h.h.toFixed(1)).join(','), 'r', hills.map((h) => h.r.toFixed(0)).join(','));
  console.log('   pits d', pits.map((h) => h.d.toFixed(1)).join(','), 'r', pits.map((h) => h.r.toFixed(0)).join(','));
}
