// gi-ilextras.mjs - what OSM does not carry at Interlagos, laid beside the mapped lap and written
// into tools/venues/interlagos.json's "extra" (read by tools/osmvenue.mjs as ways): the pit lane
// along the pit straight (the map's own "Pit Lane" is a long way over half the lap), the grand-
// stands at the corners and the gravel traps on the outside of the corners (the map has none). All
// stand-ins from the real circuit's known layout, not a trace. Run after osmvenue has written
// venues/interlagos.ts:
//   node tools/scratch/gi-ilextras.mjs   then   node tools/osmvenue.mjs tools/venues/interlagos.json
import fs from 'node:fs';
import { lapLine, STEP_M, toLatLon, turnAt } from './gi-illap.mjs';

const CONFIG_PATH = 'tools/venues/interlagos.json';
const lap = lapLine();
const count = lap.length;
const wrap = (index) => ((index % count) + count) % count;
const metresToIndex = (metres) => Math.round(metres / STEP_M);
const unit = (index) => {
  const a = lap[wrap(index - 1)];
  const b = lap[wrap(index + 1)];
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
};
/** The point `offset` real m from the centre at sample `index`; side +1 is the driver's right. */
const beside = (index, side, offset) => {
  const [dx, dy] = unit(index);
  const [x, y] = lap[wrap(index)];
  return [x - dy * side * offset, y + dx * side * offset];
};
const ring = (inner, outer) => {
  const points = [...inner, ...outer.slice().reverse()];
  points.push(points[0]);
  return points.map(toLatLon);
};
const band = (from, to, side, near, far) => {
  const indexes = [];
  for (let i = metresToIndex(from); i <= metresToIndex(to); i++) indexes.push(i);
  return ring(indexes.map((i) => beside(i, side, near)), indexes.map((i) => beside(i, side, far)));
};

const extra = [];
const add = (source, tags, pts) => extra.push({ source, tags, pts });

// THE PIT LANE: along the pit straight on the driver's left (the pit building, the pavilion the
// map carries, stands on that side), PIT_OFFSET_M off the lap; the lane starts and ends ON the
// lap's centre line and moves out over PIT_RAMP_M, so each end joins the track
const PIT_FROM_M = 250;
const PIT_TO_M = 640;
const PIT_OFFSET_M = 16;
const PIT_RAMP_M = 80;
const pitFirst = metresToIndex(PIT_FROM_M);
const pitLast = metresToIndex(PIT_TO_M);
const pitPoints = [];
for (let i = pitFirst; i <= pitLast; i += 2) {
  const edge = Math.min(i - pitFirst, pitLast - i) * STEP_M / PIT_RAMP_M;
  const eased = edge >= 1 ? 1 : edge * edge * (3 - 2 * edge);
  pitPoints.push(beside(i, -1, PIT_OFFSET_M * eased));
}
pitPoints.push(beside(pitLast, -1, 0));
add('laid beside the pit straight (the map\'s Pit Lane way runs on round half the lap)',
  { highway: 'raceway', name: 'Pit Lane', sport: 'motor' }, pitPoints.map(toLatLon));

// THE GRANDSTANDS (laid): [from, to, side, near, far, name], beyond the traps at the corners
const STANDS = [
  [790, 880, 1, 40, 50, 'Senna S Grandstand'], [1010, 1110, 1, 38, 48, 'Curva do Sol Grandstand'],
  [1780, 1870, 1, 40, 50, 'Descida do Lago Grandstand'],
  [3640, 3720, 1, 42, 52, 'Juncao Grandstand'],
];
for (const [from, to, side, near, far, name] of STANDS) {
  add('a grandstand of the race (laid beside the lap: the map has few)',
    { building: 'grandstand', name }, band(from, to, side, near, far));
}

// THE GRAVEL TRAPS: on the outside of the corners (a stand-in), from IN_M off the centre out to a
// depth that ramps up and down along the corner. [name, from, to (lap m), depth (real m)]
const IN_M = 13;
const CLEAR_M = 20;
const TRAPS = [
  ['Senna S 1', 700, 800, 34], ['Senna S 2', 836, 892, 30], ['Curva do Sol', 1004, 1132, 30],
  ['Descida do Lago', 1788, 1872, 34], ['Descida do Lago 2', 1968, 2060, 24],
  ['Ferradura', 2412, 2604, 32], ['Laranjinha', 2716, 2800, 24], ['Pinheirinho', 2820, 2960, 30],
  ['Bico de Pato', 3132, 3220, 24], ['Juncao', 3640, 3708, 40], ['Cafe', 3792, 3824, 20],
];
const farFromRoad = (point, index) => {
  for (let j = 0; j < count; j++) {
    const gap = Math.min(Math.abs(j - index), count - Math.abs(j - index)) * STEP_M;
    if (gap > 60 && Math.hypot(point[0] - lap[j][0], point[1] - lap[j][1]) < CLEAR_M) return false;
  }
  return true;
};
const depth = { 1: new Float32Array(count), [-1]: new Float32Array(count) };
const report = [];
for (const [name, from, to, maxDepth] of TRAPS) {
  const first = metresToIndex(from);
  const last = metresToIndex(to);
  let net = 0;
  for (let i = first; i <= last; i++) net += turnAt(lap, wrap(i), 2);
  const side = net > 0 ? -1 : 1;
  const ramp = Math.min(metresToIndex(30), Math.round((last - first) * 0.35));
  let used = 0;
  for (let i = first; i <= last; i++) {
    const k = Math.min(i - first, last - i) / ramp;
    const weight = k >= 1 ? 1 : Math.sin(Math.max(k, 0) * Math.PI / 2);
    let reach = IN_M + (maxDepth - IN_M) * weight;
    while (reach > IN_M + 1 && !farFromRoad(beside(wrap(i), side, reach), wrap(i))) reach -= 2;
    if (reach <= IN_M + 1) reach = 0;
    depth[side][wrap(i)] = Math.max(depth[side][wrap(i)], reach);
    used = Math.max(used, reach - IN_M);
  }
  report.push(`${name.padEnd(18)} ${side > 0 ? 'right' : 'left '} ${from}-${to} depth ${used.toFixed(0)} m`);
}
for (const side of [1, -1]) {
  const row = depth[side];
  let start = 0;
  while (start < count && row[start] > 0) start++;
  for (let k = 0; k < count;) {
    if (!(row[wrap(start + k)] > 0)) { k++; continue; }
    const run = [];
    while (k < count && row[wrap(start + k)] > 0) { run.push(wrap(start + k)); k++; }
    if (run.length < 3) continue;
    const inner = run.map((j) => beside(j, side, IN_M));
    const outer = run.map((j) => beside(j, side, row[j]));
    add('laid beside the lap (the map carries no gravel traps)', { natural: 'shingle' },
      ring(inner, outer));
  }
}
console.log(report.join('\n'));
const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
config.extra = extra;
fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2) + '\n');
