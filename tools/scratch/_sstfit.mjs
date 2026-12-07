// _sstfit.mjs - why an SST board or flag does not fit at a lip: per distance back and side, which test fails.
//   SST=1 node tools/scratch/_sstfit.mjs <level> <lip> [halfLength=9 (board) | 0.35 (flag)] [offset=8.5]
import * as L from '../../src/lab.ts';
import { trackKit } from '../../src/world/levels/kit.ts';
const [levelId, lipArg, halfArg = '9', offArg = '8.5'] = process.argv.slice(2);
L.setLevel(levelId);
const level = L.LEVEL, kit = trackKit(level.subtrack, 31, level.lanes || []), lip = Number(lipArg), half = Number(halfArg);
for (const side of [1, -1]) for (let back = 10; back <= 74; back += back < 34 ? 6 : 8) {
  const spot = kit.at(lip - back, side * Number(offArg)), rot = kit.rot(lip - back), cos = Math.cos(rot), sin = Math.sin(rot);
  const inside = (px, py, pad) => { const a = (px - spot.x) * cos + (py - spot.y) * sin, c = -(px - spot.x) * sin + (py - spot.y) * cos; return Math.abs(a) < half + pad && Math.abs(c) < Math.min(half, 0.6) + pad; };
  const road = [-half, 0, half].some((along) => !kit.clear(spot.x + cos * along, spot.y + sin * along, 0.5));
  const barrier = (level.barriers || []).filter((r) => r.kind !== 'building').find((r) => r.pts.some((p) => inside(p[0], p[1], 0.4)));
  const loose = (level.cones || []).find((c) => inside(c.x, c.y, 0.4));
  console.log(`side ${side} back ${back}: road ${road} barrier ${barrier ? barrier.kind : '-'} loose ${loose ? loose.kind + '@' + loose.x.toFixed(0) + ',' + loose.y.toFixed(0) : '-'}`);
}
// the solids near the first spot tried, to see what blocks it
{
  const spot = kit.at(lip - 10, Number(offArg)), near = (level.solids || []).filter((s) => Math.hypot(s.x - spot.x, s.y - spot.y) < 40);
  console.log('solids within 40 m of the flag spot:', near.map((s) => `${s.kind}@${s.x.toFixed(0)},${s.y.toFixed(0)} ${s.w}x${s.h} rot ${s.rot?.toFixed(2)}`).join('; '));
}
