// what stands near road m AT (+-30) : node --import register.mjs _turinirework_at.mjs 3850
import * as L from '../../src/lab.ts';
L.setLevel('turini'); const st = L.LEVEL.subtrack, at = +process.argv[2], R = +(process.argv[3] || 30);
const p = L.onTrack(st, at, 0, {}); console.log('road point', at, p.x.toFixed(1), p.y.toFixed(1), 'heading', (p.rot * 57.3).toFixed(0));
for (const [src, list] of [['prop', L.LEVEL.props], ['solid', L.LEVEL.solids], ['cone', L.LEVEL.cones]]) for (const b of list || []) { const dx = b.x - p.x, dy = b.y - p.y; if (Math.hypot(dx, dy) < R && !['cone', 'tapepost', 'stone', 'stonemid', 'flag', 'chevron'].includes(b.kind)) { const q = L.onGroundQuery(() => L.querySubtrack(st, b.x, b.y)); console.log(src, b.kind, 'w', b.w, 'h', b.h, 's', b.s, 'rot', ((b.rot || 0) * 57.3).toFixed(0), 'road m', Math.round(q.trackDist), 'dist from centre', q.dist.toFixed(1)); } }
