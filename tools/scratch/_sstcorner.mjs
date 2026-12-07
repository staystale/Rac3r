// _sstcorner.mjs - what stands round a corner: the loose objects (by kind, counted), the barriers' points and the solids within R m of a spot
//   SST=1 node tools/scratch/_sstcorner.mjs <level> <x> <y> [R=14]
import * as L from '../../src/lab.ts';
const [levelId, xs, ys, rs = '14'] = process.argv.slice(2), cx = Number(xs), cy = Number(ys), R = Number(rs);
L.setLevel(levelId);
const lv = L.LEVEL, near = (px, py) => Math.hypot(px - cx, py - cy) < R;
const kinds = {};
for (const c of lv.cones || []) if (near(c.x, c.y)) kinds[c.kind] = (kinds[c.kind] || 0) + 1;
console.log('loose objects within', R, 'm:', JSON.stringify(kinds));
const stacks = (lv.cones || []).filter((c) => c.kind === 'tyrestack' && near(c.x, c.y)).map((c) => `(${c.x.toFixed(0)},${c.y.toFixed(0)})`);
console.log('tyrestacks:', stacks.join(' '));
for (const b of lv.barriers || []) { const pts = b.pts.filter(([px, py]) => near(px, py)); if (pts.length) console.log('barrier', b.kind, pts.length, 'pts', pts.slice(0, 6).map(([px, py]) => `(${px.toFixed(0)},${py.toFixed(0)})`).join(' ')); }
const sub = lv.subtrack; let best = null;
for (const p of sub.pts) { if (near(p.x, p.y)) best = best || p; }
console.log('first track point near:', best && `(${best.x.toFixed(0)},${best.y.toFixed(0)}) d${best.dist.toFixed(0)}`);
console.log('lanes within:', (lv.lanes || []).filter((ln) => ln.pts.some(([px, py]) => near(px, py))).length);
// each tyre stack's distance from the road's middle (the road's edge is half its width)
import { querySubtrack } from '../../src/world/tyrewall.ts';
console.log('road half width', sub.width / 2, '| stacks: dist from the road middle:',
  (lv.cones || []).filter((c) => c.kind === 'tyrestack' && near(c.x, c.y)).map((c) => `(${c.x.toFixed(0)},${c.y.toFixed(0)}) ${querySubtrack(sub, c.x, c.y).dist.toFixed(1)}`).join(' | '));
