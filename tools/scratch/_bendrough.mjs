// scratch: HOW SMOOTH A ROAD'S CORNERS ARE - each level's race road resampled every 2 m; its
// curvature (deg of turn a metre) at each point; the roughness = the curvature's change from one
// 2 m step to the next (deg/m per 2 m): its 95th percentile and worst, and how many points jump by
// more than 2 deg/m (a visible kink at game zoom). A hill climb's course only (to its finish). node tools/scratch/_bendrough.mjs level ...
import * as L from '../../src/lab.ts';

const STEP = 2;
for (const id of process.argv.slice(2)) {
  L.setLevel(id);
  // (a hill climb: its course only - the stop zone, the ghost join and the run-up left out)
  const sub = L.LEVEL.subtrack, finish = L.LEVEL.stage ? L.LEVEL.stage.finish : Infinity;
  const pts = sub.pts.filter((point) => point.dist <= finish), line = [[pts[0].x, pts[0].y]];
  let carry = 0;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = [pts[i - 1].x, pts[i - 1].y], seg = Math.hypot(pts[i].x - ax, pts[i].y - ay);
    let along = STEP - carry;
    while (along <= seg) { line.push([ax + (pts[i].x - ax) * along / seg, ay + (pts[i].y - ay) * along / seg]); along += STEP; }
    carry = seg - (along - STEP);
  }
  const head = [];
  for (let i = 1; i < line.length; i++) head.push(Math.atan2(line[i][1] - line[i - 1][1], line[i][0] - line[i - 1][0]));
  const curv = [];
  for (let i = 1; i < head.length; i++) curv.push(Math.atan2(Math.sin(head[i] - head[i - 1]), Math.cos(head[i] - head[i - 1])) * 180 / Math.PI / STEP);
  const rough = [];
  for (let i = 1; i < curv.length; i++) rough.push(Math.abs(curv[i] - curv[i - 1]));
  const sorted = [...rough].sort((first, second) => first - second);
  console.log(id.padEnd(18), 'points', line.length, 'roughness p95', sorted[Math.floor(sorted.length * 0.95)].toFixed(2),
    'worst', sorted.at(-1).toFixed(1), 'kinks >2', rough.filter((value) => value > 2).length,
    'max curvature', Math.max(...curv.map(Math.abs)).toFixed(1), 'deg/m');
  if (process.env.WHERE) console.log('  kinks at m', rough.map((value, i) => value > 2 ? (i + 1) * STEP : null).filter((at) => at !== null).join(' '));
}
