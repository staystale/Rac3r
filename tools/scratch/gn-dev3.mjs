// gn-dev3.mjs - how far the mapped line (at the game's scale) lies from the traced lap: every 5 m
// of the mapped line to the nearest trace point, the worst few with where they are.
//   MONTREAL=1 node tools/scratch/gn-dev3.mjs
import { LEVELS } from '../../src/world/levels/index.ts';
import { buildLevel } from '../../src/world/load.ts';
import { MONTREAL_VENUE as DATA } from '../../src/world/levels/venues/montreal.ts';

const level = buildLevel(LEVELS.find((entry) => entry.id === 'montreal'));
const trace = level.subtrack.pts;
const raw = DATA.pieces[0].pts.map((p) => [p[0] / 2, p[1] / 2]);
const dense = [];
let along = 0;
for (let i = 1; i < raw.length; i++) {
  const [ax, ay] = raw[i - 1], [bx, by] = raw[i], len = Math.hypot(bx - ax, by - ay);
  for (let t = 0; t < len; t += 5) dense.push({ x: ax + (bx - ax) * t / len, y: ay + (by - ay) * t / len,
    m: along + t });
  along += len;
}
const gaps = dense.map((p) => ({ ...p, gap: Math.min(...trace.filter((_, i) => i % 2 === 0)
  .map((q) => Math.hypot(p.x - q.x, p.y - q.y))) }));
gaps.sort((a, b) => b.gap - a.gap);
for (const g of gaps.slice(0, 8)) console.log('gap', g.gap.toFixed(1), 'raw m', g.m.toFixed(0),
  g.x.toFixed(0), g.y.toFixed(0));
process.exit(0);
