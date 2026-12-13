import * as L from '../../src/lab.ts';
L.setLevel('turini'); const st = L.LEVEL.subtrack;
let n = 0; for (const b of L.LEVEL.props) { if (b.kind !== 'crowd') continue; const q = L.onGroundQuery(() => L.querySubtrack(st, b.x, b.y)); if (q.dist < 6) { console.log(JSON.stringify({ ...b, dist: +q.dist.toFixed(1), at: Math.round(q.trackDist) })); if (++n > 6) break; } }
