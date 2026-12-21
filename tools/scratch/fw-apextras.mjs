// fw-apextras.mjs - what OSM does not carry at Albert Park, laid beside the mapped lap and written
// into tools/venues/albertpark.json's "extra" (read by tools/osmvenue.mjs as ways): the pit lane
// and the pit building and paddock behind it, the grandstands, gravel traps on the outside of the
// slow corners and the walls / fences all round (the map has none of them). All stand-ins from the
// real circuit's known layout, not a trace. Run after osmvenue has written venues/albertpark.ts:
//   node tools/scratch/fw-apextras.mjs   then   node tools/osmvenue.mjs tools/venues/albertpark.json
import fs from 'node:fs';
import { lapLine, STEP_M, toLatLon, turnAt } from './fw-aplap.mjs';

const CONFIG_PATH = 'tools/venues/albertpark.json';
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

// THE PIT LANE: along the pit straight on the lake side (the driver's right), 18 real m off the
// lap, as Mugello's mapped lane runs; the pit building and the paddock behind it
const PIT_FROM_M = 300;
const PIT_TO_M = 900;
const PIT_OFFSET_M = 18;
// the lane starts and ends ON the lap's centre line (as Mugello's mapped lane does) and moves out
// to PIT_OFFSET_M over PIT_RAMP_M, so each end joins the track
const PIT_RAMP_M = 90;
const pitFirst = metresToIndex(PIT_FROM_M);
const pitLast = metresToIndex(PIT_TO_M);
const pitPoints = [];
for (let i = pitFirst; i <= pitLast; i += 2) {
  const edge = Math.min(i - pitFirst, pitLast - i) * STEP_M / PIT_RAMP_M;
  const eased = edge >= 1 ? 1 : edge * edge * (3 - 2 * edge);
  pitPoints.push(beside(i, 1, PIT_OFFSET_M * eased));
}
pitPoints.push(beside(pitLast, 1, 0));
add('laid beside the pit straight (the map carries no pit lane)',
  { highway: 'raceway', name: 'Pit Lane', sport: 'motor' }, pitPoints.map(toLatLon));
add('the pit building (laid: the circuit builds its garages along the pit straight each year)',
  { building: 'yes', name: 'Pit garages' }, band(360, 700, 1, 26, 40));
add('the paddock behind the pit building (laid)', { amenity: 'parking', name: 'Paddock' },
  band(320, 760, 1, 46, 100));

// THE GRANDSTANDS (laid, the temporary stands of the Grand Prix): [from, to, side, near, far, name]
const STANDS = [
  [430, 760, -1, 20, 31, 'Main Grandstand'], [905, 975, 1, 24, 33, 'Turn 1 Grandstand'],
  [1650, 1730, -1, 22, 31, 'Turn 3 Grandstand'], [2430, 2500, -1, 22, 31, 'Hairpin Grandstand'],
  [4690, 4760, -1, 22, 31, 'Lakeside Grandstand'], [4960, 5040, -1, 20, 29, 'Chicane Grandstand'],
];
for (const [from, to, side, near, far, name] of STANDS) {
  add('a grandstand of the race (laid beside the lap: the map has the park\'s own, not these)',
    { building: 'grandstand', name }, band(from, to, side, near, far));
}

// THE GRAVEL TRAPS: on the outside of the slow corners (a stand-in), from IN_M off the centre out
// to a depth that ramps up and down along the corner. [name, from, to (lap m), depth (real m)]
const IN_M = 13;
const CLEAR_M = 20;
const TRAPS = [
  ['Turn 14 right', 70, 190, 22], ['Turn 1', 930, 1010, 24], ['Turn 3', 1670, 1740, 28],
  ['Turn 5', 1995, 2060, 18], ['Lakeside hairpin', 2435, 2490, 30], ['Turn 11', 4700, 4750, 26],
  ['Turn 12', 4940, 5040, 22], ['Turn 14', 5205, 5260, 20],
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

// THE WALLS AND FENCES all round, WALL_OFF_M from the centre (RAIL_BACK_M behind a trap): a street
// circuit's walls stand close; chain link where spectators walk (the pit straight, Lakeside Drive)
const WALL_OFF_M = 12;
const RAIL_BACK_M = 5;
const KEEP_M = 14;
const FENCED = [[200, 1000], [2650, 3860], [5100, 5260]];
const pit = pitPoints;
const nearPit = (point) => pit.some(([px, py]) => Math.hypot(point[0] - px, point[1] - py) < 12);
const fenceIndexes = [];
for (const side of [1, -1]) {
  let run = [];
  let runFenced = false;
  const flush = () => {
    if (run.length > 2) add('laid beside the lap (the map carries no barriers)',
      { barrier: runFenced ? 'fence' : 'guard_rail' }, run.map(toLatLon));
    if (run.length > 2 && runFenced) fenceIndexes.push(extra.length - 1);
    run = [];
  };
  for (let i = 0; i < count; i += 2) {
    let back = 0;
    for (let j = -3; j <= 3; j++) back = Math.max(back, depth[side][wrap(i + j)]);
    const point = beside(i, side, back > 0 ? back + RAIL_BACK_M : WALL_OFF_M);
    const fenced = FENCED.some(([from, to]) => i * STEP_M >= from && i * STEP_M <= to);
    const near = !farFromRoad(point, i) || lap.some((q, j) => {
      const gap = Math.min(Math.abs(j - i), count - Math.abs(j - i)) * STEP_M;
      return gap > 60 && Math.hypot(point[0] - q[0], point[1] - q[1]) < KEEP_M;
    });
    if (near || nearPit(point)) { flush(); continue; }
    if (run.length && fenced !== runFenced) flush();
    runFenced = fenced;
    run.push(point);
  }
  flush();
}
console.log(report.join('\n'));
const kinds = {};
for (const item of extra) kinds[JSON.stringify(item.tags)] = (kinds[JSON.stringify(item.tags)] || 0) + 1;
console.log(kinds);
const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
config.extra = extra;
config.rails = fenceIndexes.map((index) => `extra ${index}`);
fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2) + '\n');
