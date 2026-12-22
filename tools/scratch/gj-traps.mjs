// gj-traps.mjs - the Red Bull Ring's gravel traps (the map carries none), laid on the outside of
// every corner that turns the lap more than MIN_TURN_DEG, written into tools/venues/redbullring.json
// "extra" (read by tools/osmvenue.mjs as ways). Stand-ins from the real circuit's layout (wide
// gravel on the outside of Turn 1, Remus, Schlossgold and the fast right-handers), not a trace.
//   node tools/scratch/gj-traps.mjs   then   node tools/osmvenue.mjs tools/venues/redbullring.json
import fs from 'node:fs';
import { REDBULLRING_VENUE as DATA } from '../../src/world/levels/venues/redbullring.ts';

const CONFIG_PATH = 'tools/venues/redbullring.json';
const ORIGIN = [47.2197, 14.7647];
const STEP_M = 4;
const mLat = 111320;
const mLon = 111320 * Math.cos(ORIGIN[0] * Math.PI / 180);
const toLatLon = ([x, y]) => [+(ORIGIN[0] - y / mLat).toFixed(7), +(ORIGIN[1] + x / mLon).toFixed(7)];
// the road's edge is 7 real m off the centre; a trap starts IN_M out and runs to its depth
const IN_M = 11;
const CLEAR_M = 20;
const MIN_TURN_DEG = 55;
const SPAN = 6;
const DEPTH_M = 26;

/** The lap's centre line, one point every STEP_M, in driving order. */
function lapLine() {
  const raw = [];
  for (const [name, dir] of DATA.layouts.gp) {
    const pts = DATA.pieces.find((piece) => piece.name === name).pts;
    for (const point of dir > 0 ? pts : pts.slice().reverse()) {
      const last = raw.at(-1);
      if (!last || Math.hypot(point[0] - last[0], point[1] - last[1]) > 0.5) raw.push(point);
    }
  }
  const line = [raw[0]];
  let carry = 0;
  for (let i = 1; i < raw.length; i++) {
    const [ax, ay] = raw[i - 1];
    const [bx, by] = raw[i];
    const length = Math.hypot(bx - ax, by - ay);
    let at = STEP_M - carry;
    for (; at <= length; at += STEP_M) line.push([ax + (bx - ax) * at / length, ay + (by - ay) * at / length]);
    carry = length - (at - STEP_M);
  }
  return line;
}
const lap = lapLine();
const count = lap.length;
const wrap = (index) => ((index % count) + count) % count;
const heading = (j) => {
  const a = lap[wrap(j)];
  const b = lap[wrap(j + 1)];
  return Math.atan2(b[1] - a[1], b[0] - a[0]);
};
/** Heading change over SPAN samples each side, radians (positive: clockwise on screen). */
function turnAt(index) {
  let delta = heading(index + SPAN) - heading(index - SPAN);
  while (delta > Math.PI) delta -= 2 * Math.PI;
  while (delta < -Math.PI) delta += 2 * Math.PI;
  return delta;
}
/** The point offset m from the centre at sample index; side +1 is the driver's right. */
function beside(index, side, offset) {
  const a = lap[wrap(index - 1)];
  const b = lap[wrap(index + 1)];
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const [dx, dy] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const [x, y] = lap[wrap(index)];
  return [x - dy * side * offset, y + dx * side * offset];
}
const farFromRoad = (point, index) => lap.every((q, j) => {
  const gap = Math.min(Math.abs(j - index), count - Math.abs(j - index)) * STEP_M;
  return gap <= 60 || Math.hypot(point[0] - q[0], point[1] - q[1]) >= CLEAR_M;
});

// corner runs: samples where the turn over 2 * SPAN samples exceeds the threshold
const limit = MIN_TURN_DEG * Math.PI / 180 / 2;
const extra = [];
const report = [];
for (let i = 0; i < count;) {
  if (Math.abs(turnAt(i)) < limit * 0.8) { i++; continue; }
  const sign = Math.sign(turnAt(i));
  const first = i;
  while (i < count && Math.sign(turnAt(i)) === sign && Math.abs(turnAt(i)) >= limit * 0.5) i++;
  const last = i - 1;
  if (last - first < 6) continue;
  // the outside of a clockwise (right) turn is the left, side -1
  const side = sign > 0 ? -1 : 1;
  const run = [];
  const ramp = Math.min(8, Math.floor((last - first) / 3));
  for (let k = first - 4; k <= last + 4; k++) {
    const edge = Math.min(k - (first - 4), last + 4 - k) / Math.max(1, ramp);
    const weight = edge >= 1 ? 1 : Math.sin(Math.max(edge, 0) * Math.PI / 2);
    let reach = IN_M + (DEPTH_M - IN_M) * weight;
    while (reach > IN_M + 1 && !farFromRoad(beside(k, side, reach), wrap(k))) reach -= 2;
    if (reach > IN_M + 1) run.push([wrap(k), reach]);
  }
  if (run.length < 4) continue;
  const inner = run.map(([j]) => beside(j, side, IN_M));
  const outer = run.map(([j, reach]) => beside(j, side, reach));
  const points = [...inner, ...outer.slice().reverse()];
  points.push(points[0]);
  extra.push({ source: 'laid beside the lap (the map carries no gravel traps)',
    tags: { natural: 'shingle' }, pts: points.map(toLatLon) });
  report.push(`${first * STEP_M}-${last * STEP_M} m ${side > 0 ? 'right' : 'left'} `
    + `${(Math.abs(turnAt((first + last) >> 1)) * 360 / Math.PI).toFixed(0)} deg`);
}
console.log(report.join('\n'));
const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
config.extra = extra;
fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2) + '\n');
console.log('traps', extra.length);
