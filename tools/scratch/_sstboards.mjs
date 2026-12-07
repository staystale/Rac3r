// _sstboards.mjs - the SST dressing against the road: each solid prop of the level that is a JUMP board, its footprint, and the closest its
// samples come to the lap (the propcheck's rule: under half the road less 0.5 m is on it). node tools/scratch/_sstboards.mjs [level]
import * as L from '../../src/lab.ts';
L.setLevel(process.argv[2] || 'sst-nitrousnook');
const st = L.LEVEL.subtrack, hw = st.width / 2;
const jumpBoards = (L.LEVEL.props || []).filter((prop) => prop.kind === 'board' && prop.label === 'JUMP');
for (const board of jumpBoards) {
  const solid = (L.LEVEL.solids || []).find((one) => Math.abs(one.x - board.x) < 0.01 && Math.abs(one.y - board.y) < 0.01);
  let worst = 1e9;
  if (solid) {
    const c = Math.cos(solid.rot), s = Math.sin(solid.rot);
    for (let u = -solid.w / 2; u <= solid.w / 2 + 1e-6; u += Math.min(1, solid.w / 2 || 1)) for (let v = -solid.h / 2; v <= solid.h / 2 + 1e-6; v += Math.min(1, solid.h / 2 || 1)) {
      worst = Math.min(worst, L.onGroundQuery(() => L.querySubtrack(st, solid.x + c * u - s * v, solid.y + s * u + c * v)).dist);
    }
  }
  console.log(`JUMP board (${board.x.toFixed(1)}, ${board.y.toFixed(1)}) rot ${board.rot.toFixed(2)} solid ${solid ? `${solid.w}x${solid.h}` : 'none'} closest to the lap ${worst.toFixed(1)} m (limit ${hw - 0.5})`);
}
const crowds = (L.LEVEL.props || []).filter((prop) => prop.kind === 'crowd' && (prop.seed || 0) >= 40);
console.log('crowds at the ramps:', crowds.length, crowds.map((c) => `(${c.x.toFixed(0)},${c.y.toFixed(0)})`).join(' '));
const flags = (L.LEVEL.props || []).filter((prop) => prop.kind === 'flag' && prop.col === '#e23b2e');
console.log('red flags:', flags.length, flags.map((f) => `(${f.x.toFixed(0)},${f.y.toFixed(0)})`).join(' '));
