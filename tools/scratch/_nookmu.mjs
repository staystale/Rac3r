// _nookmu.mjs: the main line's points I0..I1 on Nitrous Nook: where they are, the grip the speed plan
// reads (mu), the bend radius, and the ground's surface at the point and 1.5 m to either side.
import * as L from '../../src/lab.ts';
import { groundAt } from '../../src/world/wear.ts';
const lineMod = await import('../../src/ai/line.ts');
L.setLevel(process.env.LV || 'nitrousnook');
const main = lineMod.racingLine(L.LEVEL, null), lo = +(process.env.I0 || 715), hi = +(process.env.I1 || 745);
for (let i = lo; i < hi; i += 2) {
  const p = main.pts[i], q = main.pts[i + 1], head = Math.atan2(q.y - p.y, q.x - p.x);
  const side = (off) => groundAt(p.x - Math.sin(head) * off, p.y + Math.cos(head) * off).surface.id;
  console.log(i, p.x.toFixed(1), p.y.toFixed(1), 'R', p.R.toFixed(0), 'mu', p.mu.toFixed(2),
    'surf', groundAt(p.x, p.y).surface.id, 'L1.5', side(1.5), 'R1.5', side(-1.5), 'L4', side(4), 'R4', side(-4));
}
