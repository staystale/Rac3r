// gk-extras.mjs - what OSM does not carry at Circuit Zandvoort, laid beside the mapped lap and
// written into tools/venues/zandvoort.json's "extra" (read by tools/osmvenue.mjs as ways): the
// grandstands round the corners (the map has the main stand only) and the gravel beds on the
// outside of the corners the map has none (the real ones are mapped natural=shingle and stay).
// Stand-ins from the real circuit's known layout, not a trace. Run after osmvenue has written
// venues/zandvoort.ts:
//   node tools/scratch/gk-extras.mjs   then   node tools/osmvenue.mjs tools/venues/zandvoort.json
import fs from 'node:fs';
import { lapLine, STEP_M, toLatLon, turnAt } from './gk-lap.mjs';

const CONFIG_PATH = 'tools/venues/zandvoort.json';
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

// THE GRANDSTANDS (laid): [from, to (lap m), side, near, far, name], beyond the gravel beds
const STANDS = [
  [690, 790, -1, 38, 48, 'Tarzan Grandstand'], [1150, 1250, 1, 36, 46, 'Hugenholtz Grandstand'],
  [1990, 2090, -1, 38, 48, 'Scheivlak Grandstand'], [4050, 4170, -1, 38, 48, 'Arie Luyendyk Grandstand'],
];
for (const [from, to, side, near, far, name] of STANDS) {
  add('a grandstand of the race (laid beside the lap: the map has the main stand only)',
    { building: 'grandstand', name }, band(from, to, side, near, far));
}

// THE GRAVEL BEDS: on the outside of the corners the map has none: [name, from, to (lap m), depth]
const IN_M = 11;
const CLEAR_M = 20;
const TRAPS = [['Gerlachbocht', 1010, 1100, 24], ['Hunserug', 1560, 1640, 20],
  ['Hans Ernst', 3470, 3600, 22], ['Kumho', 3810, 3920, 24]];
const farFromRoad = (point, index) => {
  for (let j = 0; j < count; j++) {
    const gap = Math.min(Math.abs(j - index), count - Math.abs(j - index)) * STEP_M;
    if (gap > 60 && Math.hypot(point[0] - lap[j][0], point[1] - lap[j][1]) < CLEAR_M) return false;
  }
  return true;
};
const report = [];
for (const [name, from, to, maxDepth] of TRAPS) {
  const first = metresToIndex(from);
  const last = metresToIndex(to);
  let net = 0;
  for (let i = first; i <= last; i++) net += turnAt(lap, wrap(i), 2);
  const side = net > 0 ? -1 : 1;
  const ramp = Math.min(metresToIndex(30), Math.round((last - first) * 0.35));
  const run = [];
  for (let i = first; i <= last; i++) {
    const k = Math.min(i - first, last - i) / ramp;
    const weight = k >= 1 ? 1 : Math.sin(Math.max(k, 0) * Math.PI / 2);
    let reach = IN_M + (maxDepth - IN_M) * weight;
    while (reach > IN_M + 1 && !farFromRoad(beside(wrap(i), side, reach), wrap(i))) reach -= 2;
    if (reach > IN_M + 1) run.push([wrap(i), reach]);
  }
  report.push(`${name.padEnd(14)} ${side > 0 ? 'right' : 'left '} ${from}-${to} points ${run.length}`);
  if (run.length < 3) continue;
  add('laid beside the lap (the map carries no gravel bed here)', { natural: 'shingle' },
    ring(run.map(([j]) => beside(j, side, IN_M)), run.map(([j, reach]) => beside(j, side, reach))));
}
console.log(report.join('\n'));
const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
config.extra = extra;
fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2) + '\n');
console.log('extras', extra.length);
