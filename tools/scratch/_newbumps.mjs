// _newbumps.mjs: dumps each Dakar stage's bumps as JSON (DAKAR=1; DAKARHILLS=0|1) to argv[2]
import { writeFileSync } from 'node:fs';
import * as L from '../../src/lab.ts';
import * as S from '../../src/world/state.ts';
const out = {};
for (const id of ['dakar-1', 'dakar-2', 'dakar-3']) {
  L.setLevel(id);
  const lv = S.LEVEL;
  out[id] = { bumps: lv.bumps.map((b) => ({ kind: b.kind, x: +b.x.toFixed(2), y: +b.y.toFixed(2), r: b.r, d: b.d, h: b.h, r0: b.r0, R: b.R, len: b.len, wid: b.wid, rot: b.rot })),
    gates: lv.dakar.gates, landmarks: lv.dakar.landmarks, bounds: lv.dakar.bounds, route: lv.subtrack.pts.filter((_, i) => i % 4 === 0).map((p) => [+p.x.toFixed(1), +p.y.toFixed(1)]),
    finish: lv.stage.finish, spawn: lv.spawn };
}
writeFileSync(process.argv[2], JSON.stringify(out));
