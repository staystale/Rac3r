// _shadehist.mjs - per level: the hill-shade bands the ground actually gets (render/tilesShade.ts
// sampleHeights + shadeLevels over 64 m squares round the level's props), as a histogram, with the
// ground's absolute height there. A level whose cells all fall in one or two bands reads flat.
// node tools/scratch/_shadehist.mjs <level ids>   (env SARDINIA=1 etc. for the switch levels)
import * as L from '../../src/lab.ts';
import { addStageLevels } from '../../src/stagegen.ts';
import * as S from '../../src/world/state.ts';
import * as T from '../../src/world/terrain.ts';
import { roadHeights } from '../../src/render/roadheight.ts';
import { sampleHeights, shadeLevels } from '../../src/render/tilesShade.ts';
addStageLevels();
for (const id of process.argv.slice(2)) {
  L.setLevel(id);
  const lv = S.LEVEL, anchors = [...(lv.cones || []), ...(lv.props || [])];
  const pts = anchors.filter((_, k) => k % Math.max(1, Math.floor(anchors.length / 40)) === 0);
  const hist = new Map(); let n = 0, hsum = 0, hmin = 1e9, hmax = -1e9;
  for (const p of pts) {
    const cx = p.x ?? p[0], cy = p.y ?? p[1];
    const cells = 128, cell = 0.5, heights = sampleHeights(cells, cell, cells * cell, cx, cy);
    const wrc = process.env.WRCSHADE === '1' && !!lv.roadRiseAt && id !== 'spikes-peak';
    const levels = shadeLevels(heights, cells, cell, !!lv.roadRiseAt && !wrc, wrc ? roadHeights(cells, cell, cx - cells * cell / 2, cy - cells * cell / 2) : undefined).levels;
    for (const v of levels) { const k = (Math.round(v * 100) / 100).toFixed(2); hist.set(k, (hist.get(k) || 0) + 1); n++; }
    const h = T.visualHeightAt(cx, cy); hsum += h; hmin = Math.min(hmin, h); hmax = Math.max(hmax, h);
  }
  const rows = [...hist.entries()].sort((a, b) => +a[0] - +b[0]).map(([k, v]) => `${k}:${(100 * v / n).toFixed(0)}%`);
  console.log(id.padEnd(22), 'h mean', (hsum / pts.length).toFixed(1), 'range', hmin.toFixed(1), hmax.toFixed(1), '| shade', rows.join(' '));
}
