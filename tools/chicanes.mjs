// chicanes.mjs - the corners of a circuit and its chicanes (two bends of opposite hand close together): road distance m
// of the run-in, the corner's start and end, the turn (deg, + left) and the radius. For choosing a stretch for tools/aisectioncheck.mjs.
// node tools/chicanes.mjs <level>
import './lib/seedrandom.mjs';
import * as L from '../src/lab.ts';
const level = process.argv[2] || 'oultonpork-fosters';
L.setLevel(level);
const sub = L.LEVEL.subtrack, total = sub.totalDist, STEP_M = 3, MIN_CURV = 1 / 150, JOIN_M = 40, CHICANE_GAP_M = 70;
const wrap = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));
const runs = []; let open = null;
for (let at = 0; at < total; at += STEP_M) {
  const turn = wrap(L.onTrack(sub, (at + STEP_M) % total, 0, {}).rot - L.onTrack(sub, at, 0, {}).rot);
  if (Math.abs(turn) / STEP_M > MIN_CURV) {
    if (open && at - open.end <= JOIN_M && Math.sign(turn) === open.sign) { open.end = at + STEP_M; open.turn += turn; }
    else { open = { start: at, end: at + STEP_M, turn, sign: Math.sign(turn) }; runs.push(open); }
  }
}
const corners = runs.filter((run) => Math.abs(run.turn) > 0.35);
console.log(`${level}: lap ${total.toFixed(0)} m, width ${sub.width} m, ${corners.length} corners`);
corners.forEach((run, index) => {
  const next = corners[index + 1], gap = next ? next.start - run.end : Infinity;
  const isChicane = next && Math.sign(next.turn) !== Math.sign(run.turn) && gap < CHICANE_GAP_M;
  console.log(`${String(index).padStart(2)} ${run.start.toFixed(0).padStart(5)}-${run.end.toFixed(0).padEnd(5)} turn ${(run.turn * 180 / Math.PI).toFixed(0).padStart(5)} deg radius ${((run.end - run.start) / Math.abs(run.turn)).toFixed(0).padStart(4)} m${isChicane ? `   CHICANE with the next (gap ${gap.toFixed(0)} m): run-in ${(run.start - 150).toFixed(0)} exit ${(next.end + 150).toFixed(0)}` : ''}`);
});
