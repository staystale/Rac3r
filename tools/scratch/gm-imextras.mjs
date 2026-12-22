// gm-imextras.mjs - what OSM does not carry at Imola, laid beside the mapped lap and written into
// tools/venues/imola.json's "extra" (read by tools/osmvenue.mjs as ways): the gravel traps on the
// outside of the corners (the map has none), a stand-in from the real circuit's known layout, not
// a trace. The pit lane and the stands are the map's own. Run after osmvenue has written
// venues/imola.ts:
//   node tools/scratch/gm-imextras.mjs   then   node tools/osmvenue.mjs tools/venues/imola.json
import fs from 'node:fs';
import { lapLine, STEP_M, toLatLon, turnAt } from './gm-imlap.mjs';

const CONFIG_PATH = 'tools/venues/imola.json';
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

// THE GRAVEL TRAPS: on the outside of the corners (a stand-in), from IN_M off the centre out to a
// depth that ramps up and down along the corner. [name, from, to (lap m), depth (real m)]
const IN_M = 13;
const CLEAR_M = 20;
const TRAPS = [
  ['Tamburello 1', 890, 950, 22], ['Tamburello 2', 955, 1012, 22], ['Tamburello 3', 1085, 1148, 22],
  ['Villeneuve 1', 1525, 1585, 22], ['Villeneuve 2', 1610, 1675, 24], ['Tosa', 1880, 2010, 36],
  ['Piratella', 2520, 2610, 26], ['Acque Minerali 1', 2935, 2990, 26],
  ['Acque Minerali 2', 3045, 3110, 26], ['Acque Minerali 3', 3125, 3160, 20],
  ['Alta 1', 3555, 3600, 26], ['Alta 2', 3600, 3645, 28], ['Rivazza 1', 4330, 4410, 32],
  ['Rivazza 2', 4455, 4535, 32],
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
