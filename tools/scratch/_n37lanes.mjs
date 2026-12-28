// _n37lanes.mjs <level> - the level's lanes (width, surface, points, first and last place) and its
// barriers' count, to compare a level with a switch on and off. Measure only.
import { L, prepLevel } from './_n37lib.mjs';
prepLevel(process.argv[2]);
const st = L.LEVEL.subtrack;
for (const [index, lane] of (st.lanes || []).entries()) {
  const pts = lane.pts || [], a = pts[0], b = pts[pts.length - 1];
  console.log(`lane ${index} width ${lane.width} ${lane.surface?.id ?? lane.surface} points ${pts.length} from (${a?.x?.toFixed(0)}, ${a?.y?.toFixed(0)}) to (${b?.x?.toFixed(0)}, ${b?.y?.toFixed(0)})`);
}
console.log('barriers', (L.LEVEL.barriers || []).length, 'kinds', JSON.stringify((L.LEVEL.barriers || []).reduce((m, x) => { m[x.kind || x.type || '?'] = (m[x.kind || x.type || '?'] || 0) + 1; return m; }, {})));
