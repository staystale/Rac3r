// _turinirework_props.mjs - every prop / loose object of Col de Turini within EDGE m of the road edge or on it.
// TURINIPROPS=1 [TURINI_ROAD_FILE=abs/road-new.mjs] node --import ./tools/scratch/turini/rework/register.mjs tools/scratch/_turinirework_props.mjs [label]
import * as L from '../../src/lab.ts';
L.setLevel('turini'); const lv = L.LEVEL, st = lv.subtrack, hw = st.width / 2, EDGE = 1.0, VERGE = 2.5;
const finish = lv.stage.finish; const rows = [];
const dist = (x, y) => L.onGroundQuery(() => L.querySubtrack(st, x, y));
function reach(b) { // footprint samples: [x,y] points of the piece
  const w = b.w || 0, h = b.h || 0, s = b.s || 0, r = Math.max(s / 2, 0.3), pts = [[b.x, b.y]];
  const c = Math.cos(b.rot || 0), sn = Math.sin(b.rot || 0);
  if (w && h) { for (const u of [-w / 2, 0, w / 2]) for (const v of [-h / 2, 0, h / 2]) pts.push([b.x + c * u - sn * v, b.y + sn * u + c * v]); return { pts, r: 0 }; }
  return { pts, r };
}
function edgeGap(b) { const f = reach(b); let best = 1e9, q0 = null; for (const p of f.pts) { const q = dist(p[0], p[1]); const g = q.dist - f.r - hw; if (g < best) { best = g; q0 = q; } } return { gap: best, at: q0.trackDist }; }
const seen = [];
// (a solid carries the real footprint w x h x rot: a board is 18 x 1.2, a crowd 14 x 4; the prop of the same place is skipped)
const solidAt = new Set((lv.solids || []).map((s) => s.x.toFixed(2) + ',' + s.y.toFixed(2)));
for (const [src, list] of [['solid', lv.solids], ['prop', (lv.props || []).filter((p) => !solidAt.has(p.x.toFixed(2) + ',' + p.y.toFixed(2)))], ['cone', lv.cones]]) for (const b of list || []) {
  if (['gantry', 'footbridge', 'chequered'].includes(b.kind)) continue;
  const { gap, at } = edgeGap(b); seen.push(1);
  if (gap <= VERGE) rows.push({ src, kind: b.kind, at: Math.round(at), gap: +gap.toFixed(2), x: +b.x.toFixed(1), y: +b.y.toFixed(1) });
}
const on = rows.filter((r) => r.gap < 0), near = rows.filter((r) => r.gap >= 0 && r.gap <= EDGE), verge = rows.filter((r) => r.gap > EDGE);
const kinds = (a) => Object.entries(a.reduce((m, r) => (m[r.kind] = (m[r.kind] || 0) + 1, m), {})).map(([k, v]) => k + ':' + v).join(' ');
console.log(process.argv[2] || 'turini', 'props+cones', seen.length, 'finish', Math.round(finish), '| on road (gap<0):', on.length, '| within 1 m of edge:', near.length, '| within 1-2.5 m:', verge.length);
console.log('  on road ', kinds(on)); console.log('  near    ', kinds(near)); console.log('  verge   ', kinds(verge));
const LIGHT = new Set(['cone', 'stone', 'stonemid', 'stonebig', 'tapepost', 'flag', 'chevron']);
for (const r of [...on, ...near].filter((r) => !LIGHT.has(r.kind)).sort((a, b) => a.at - b.at)) console.log('   ', r.src, r.kind, 'road m', r.at, 'edge gap', r.gap);
