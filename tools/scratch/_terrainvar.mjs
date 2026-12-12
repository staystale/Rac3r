// Per level: how much the ground's shading varies (visual slope over a grid round the road) and the
// base surfaces found - a flat-looking level shows near-zero slope spread.
import * as L from '../../src/lab.ts';
import { addStageLevels } from '../../src/stagegen.ts';
import * as T from '../../src/world/terrain.ts';
import * as S from '../../src/world/state.ts';
import { layersAt } from '../../src/world/wear.ts';
addStageLevels();
for (const id of process.argv.slice(2)) {
  L.setLevel(id);
  const lv = S.LEVEL; const bases = {}; let n = 0, sum = 0, sum2 = 0, hmin = 1e9, hmax = -1e9;
  const anchors = [...(lv.cones || []), ...(lv.props || [])];
  const pts = anchors.filter((_, k) => k % Math.max(1, Math.floor(anchors.length / 300)) === 0);
  for (const p of pts) for (const off of [-40, -25, -12, 12, 25, 40]) for (const along of [-10, 0, 10]) {
    const x = (p.x ?? p[0]) + off, y = (p.y ?? p[1]) + along;
    const slope = T.visualSlopeAt(x, y); const mag = Math.hypot(slope.gx, slope.gy);
    const h = T.visualHeightAt(x, y); hmin = Math.min(hmin, h); hmax = Math.max(hmax, h);
    n++; sum += mag; sum2 += mag * mag;
    const base = layersAt(x, y).base; bases[base] = (bases[base] || 0) + 1;
  }
  const mean = sum / n, sd = Math.sqrt(Math.max(0, sum2 / n - mean * mean));
  console.log(id.padEnd(22), 'pts', n, 'slope mean', mean.toFixed(4), 'sd', sd.toFixed(4),
    'height range', (hmax - hmin).toFixed(2), JSON.stringify(bases));
}
