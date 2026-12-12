// _shortcutcheck.mjs: least distance (m, past its radius) of the new hills and pits to the dune
// shortcut's straight line (found as dakar.ts layShortcut finds it, on the laid route points)
import { readFileSync } from 'node:fs';
import * as L from '../../src/lab.ts';
import * as S from '../../src/world/state.ts';
const nb = JSON.parse(readFileSync('tools/scratch/out_i/newbumps.json', 'utf8'));
const segDist = (px, py, a, b, c, d) => { const dx = c - a, dy = d - b, t = Math.max(0, Math.min(1, ((px - a) * dx + (py - b) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(px - a - dx * t, py - b - dy * t); };
for (const id of Object.keys(nb)) {
  L.setLevel(id);
  const lv = S.LEVEL, fin = lv.stage.finish;
  const route = lv.subtrack.pts.filter((p) => p.dist <= fin && p.dist % 6 < 3).filter((_, i, a) => i === 0 || a[i].dist - a[i - 1].dist > 3);
  const span = Math.round(450 / 6);
  let best = 0, bestTurn = 0;
  for (let index = 10; index + span < route.length - 10; index += 5) {
    const turn = route[index + span].heading - route[index].heading;
    if (Math.abs(turn) > Math.abs(bestTurn)) { best = index; bestTurn = turn; }
  }
  const a = route[best], b = route[best + span];
  let least = 1e9;
  for (const bump of nb[id]) least = Math.min(least, segDist(bump.x, bump.y, a.x, a.y, b.x, b.y) - bump.r);
  console.log(id, 'route pts', route.length, 'shortcut', a.x.toFixed(0), a.y.toFixed(0), '->', b.x.toFixed(0), b.y.toFixed(0), 'least gap new bump rim to line', least.toFixed(1));
}
