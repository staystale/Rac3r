import * as L from '../../src/lab.ts';
import { addStageLevels } from '../../src/stagegen.ts';
addStageLevels();
const { racingLine } = await import('../../src/ai/line.ts');
const lv = process.argv[2] || 'sillystone';
L.setLevel(lv);
const line = racingLine(L.LEVEL), sub = L.LEVEL.subtrack, hw = sub.width/2;
console.log(lv, 'width', sub.width, 'n', line.n, 'sp', line.sp.toFixed(2), 'total', sub.totalDist.toFixed(0), 'corners', line.corners.length);
const cx = +process.argv[3], cy = +process.argv[4];
let bi = 0, bd = 1e9;
line.pts.forEach((p, i) => { const d = Math.hypot(p.x - cx, p.y - cy); if (d < bd) { bd = d; bi = i; } });
for (let k = -30; k <= 30; k += 2) {
  const i = (bi + k * 1 + line.n) % line.n, p = line.pts[i], c = sub.pts[i];
  const cr = (() => { const a = sub.pts[(i - 6 + line.n) % line.n], b = sub.pts[(i + 6) % line.n]; const t1 = Math.atan2(c.y - a.y, c.x - a.x), t2 = Math.atan2(b.y - c.y, b.x - c.x); let d = Math.atan2(Math.sin(t2 - t1), Math.cos(t2 - t1)); return (12 * line.sp) / Math.abs(d || 1e-6); })();
  console.log(String(k * line.sp).padStart(6), 'x', p.x.toFixed(0), 'y', p.y.toFixed(0), 'off', p.off.toFixed(2), 'R', p.R.toFixed(0), 'centreR', cr.toFixed(0), 'turn', p.turn);
}
process.exit(0);
