// _online.mjs <level>: which loose dressing sits ON the AI racing line (within 1.5 m) vs the road's edge
const id = process.argv[2];
process.env[id.toUpperCase()] = '1'; if (process.env.CLEAR) process.env.TURINICLEAR = '1';
const { setLevel } = await import('../../src/world/load.ts');
const world = await import('../../src/world/state.ts');
const { racingLine } = await import('../../src/ai/line.ts');
const { querySubtrack } = await import('../../src/world/tyrewall.ts');
setLevel(id);
const level = world.LEVEL, line = racingLine(level), pts = line.pts, n = line.n;
const half = level.subtrack.width / 2;
const segDist = (x, y) => { let best = 1e9; for (let i = 0; i < n - 1; i++) { const ax = pts[i].x, ay = pts[i].y, bx = pts[i + 1].x, by = pts[i + 1].y; const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy || 1; const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / len)); best = Math.min(best, Math.hypot(x - ax - t * dx, y - ay - t * dy)); } return best; };
const alongOf = (x, y) => { let bi = 0, bd = 1e9; const sp = level.subtrack.pts; for (let i = 0; i < sp.length; i++) { const d = Math.hypot(sp[i].x - x, sp[i].y - y); if (d < bd) { bd = d; bi = i; } } return sp[bi].dist; };
const END_M = 60, fin = level.stage.finish;
const mid = (c) => { const a = alongOf(c.x, c.y); return a > END_M && a < fin - END_M; };
const res = { onTrack: {}, onLine: {}, edge: {} }, worst = {};
const objs = [...level.cones, ...level.props.filter((p) => ['crowd', 'block', 'marshal'].includes(p.kind))];
for (const c of objs) {
  if (!mid(c)) continue;
  const kind = c.kind || 'cone', road = querySubtrack(level.subtrack, c.x, c.y).dist;
  if (road >= half) continue;
  res.onTrack[kind] = (res.onTrack[kind] || 0) + 1;
  const d = segDist(c.x, c.y);
  if (d <= 1.5) { res.onLine[kind] = (res.onLine[kind] || 0) + 1; worst[kind] = worst[kind] || [c.x, c.y]; }
  else res.edge[kind] = (res.edge[kind] || 0) + 1;
}
const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
console.log(id, 'width', level.subtrack.width, 'on the road', sum(res.onTrack), 'ON the AI line (<=1.5 m)', sum(res.onLine), 'off the line but on the road', sum(res.edge), JSON.stringify(res.onLine), 'first on-line', JSON.stringify(worst));
const startPt = pts[0], online = objs.filter(mid).filter((c) => querySubtrack(level.subtrack, c.x, c.y).dist < half && segDist(c.x, c.y) <= 1.5);
let best = null;
for (const a of online) { const near = online.filter((b) => Math.hypot(a.x - b.x, a.y - b.y) < 14); if (!best || near.length > best.n) best = { n: near.length, x: a.x, y: a.y }; }
if (best) { const p = pts.reduce((m, q) => (Math.hypot(q.x - best.x, q.y - best.y) < Math.hypot(m.x - best.x, m.y - best.y) ? q : m)); console.log('densest', JSON.stringify({ n: best.n, x: +best.x.toFixed(1), y: +best.y.toFixed(1), heading: +(p.h ?? p.heading ?? 0).toFixed(2) })); }
