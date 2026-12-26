// tools/shelsleytrace.mjs - SHELSLEY SQUALLS' ROAD AS GAME DATA (the English hill climb, owner
// 11-23: Shelsley Walsh at full size, solo against the clock). From the real course
// (tools/venues/shelsley.osm.json: (c) OpenStreetMap contributors, ODbL - its two raceway ways,
// the lead-in from the paddock and the hill) and its heights (tools/venues/shelsley.elev.json:
// EU-DEM 25 m via Open Topo Data, a sample every STEP_M; fetched with --fetch, only the points'
// coordinates sent, 100 a call):
//   1. the ways chained from the bottom (the end nearest START), resampled every FINE_M, at FULL
//      size (game m = real m), x east, y SOUTH (the screen's down), the start line at the origin,
//      the lead-in dropped and the course cut at COURSE_M (the event's 1,000 yards);
//   2. smoothed (Taubin: no shrink, the ends held - the map's straight pieces between its nodes);
//   3. the heights smoothed (a median, then a mean) and kept as they are (full size: real grades);
//   4. written to src/world/levels/venues/shelsley.ts: the road every OUT_M m and its rise there.
// Reports the course, its rise and grades, and its corners (turns of TURN_DEG or more over 30 m).
//   node tools/shelsleytrace.mjs [--fetch: the heights again] [--fetchosm: the map again] [--dry]
// [--venue prescot]: PRESCOT FREE (Prescott, the long course) the same way - its line HAND-CLEANED
// (OSM's ways there overlap and double back: see PRESCOT_ROUTE).
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

// PRESCOT FREE's route, hand-cleaned from OSM's three raceway ways (fetched from the OSM API to
// tools/venues/prescot.osm.json): way 300949282 holds the lower climb from the paddock AND
// Ettore's loop, closing on itself; 300949284 (one way) leaves the loop for Pardon, the
// Semi-circle, the Esses and the finish; 300949283 is the club course's cut-through (not used).
// The long course: the lower climb up to the junction (282, its end back to node 17), down the
// loop's east side and round its foot (282 nodes 0, then 15 back to 1 - driven right-handed),
// then 284 from its node 1 (its node 0 is 282's node 1, already in). Each [way, from, to] node
// range (to < from: walked backwards).
const PRESCOT_ROUTE = [[300949282, 35, 17], [300949282, 0, 0], [300949282, 15, 1],
  [300949284, 1, 36]];
// MORE CLIMBS (?moreclimbs): each of these is one chain of OSM raceway ways in the order driven
// (`chain`, way ids: each way is turned end to end to meet the one before; the first one's start
// is the paddock end), the course cut `leadInM` m from the chain's start and `courseM` m long
// (the real published length). Fetched with --fetchosm (the ways by id; Overpass).
const VENUES = {
  shelsley: { osm: 'tools/venues/shelsley.osm.json', elev: 'tools/venues/shelsley.elev.json',
    out: 'src/world/levels/venues/shelsley.ts', ways: [661290386, 306501331],
    paddock: [52.26506, -2.40908], leadInM: 76, courseM: 914.4, name: 'SHELSLEY', title:
    "SHELSLEY SQUALLS' ROAD", real: 'The real Shelsley Walsh course (1,000 yards, start -> finish)' },
  // (the long course: 1,127 yards; the paddock end of the lower climb, its lead-in the rest)
  prescot: { osm: 'tools/venues/prescot.osm.json', elev: 'tools/venues/prescot.elev.json',
    out: 'src/world/levels/venues/prescot.ts', ways: [300949282, 300949284, 300949283],
    paddock: [51.96577, -2.02336], leadInM: 25, courseM: 1030.5, name: 'PRESCOT', title:
    "PRESCOT FREE's ROAD", real: 'The real Prescott long course (1,127 yards, start -> finish),'
    + ' hand-cleaned', route: PRESCOT_ROUTE },
  // GURSTON DOWN (Wiltshire, ~970 m): one way, the drop from the start first
  gurston: { osm: 'tools/venues/gurston.osm.json', elev: 'tools/venues/gurston.elev.json',
    out: 'src/world/levels/venues/gurston.ts', ways: [581020630], chain: true, leadInM: 30,
    courseM: 970, name: 'GURSTON', title: "GURSTON DOWN's ROAD",
    real: 'The real Gurston Down course (about 970 m, start -> finish)' },
  // HAREWOOD (Yorkshire, ~1,450 m): fifteen short ways chained from the start
  harewood: { osm: 'tools/venues/harewood.osm.json', elev: 'tools/venues/harewood.elev.json',
    out: 'src/world/levels/venues/harewood.ts', chain: true, leadInM: 0, courseM: 1434,
    ways: [186889916, 186892846, 186892837, 186892830, 186892848, 186892836, 186892825,
      186892835, 186892847, 186892813, 186892811, 186892833, 186892819, 186892822, 186892839],
    name: 'HAREWOOD', title: "HAREWOOD's ROAD",
    real: 'The real Harewood course (about 1,450 m, start -> finish)' },
  // LOTON PARK (Shropshire, ~1,350 m): one way, 190 m of paddock road before the start line and
  // the return loop after the finish (the course ends where the hill tops out)
  loton: { osm: 'tools/venues/loton.osm.json', elev: 'tools/venues/loton.elev.json',
    out: 'src/world/levels/venues/loton.ts', ways: [377112802], chain: true, leadInM: 190,
    courseM: 1349, name: 'LOTON', title: "LOTON PARK's ROAD",
    real: 'The real Loton Park course (about 1,350 m, start -> finish)' },
  // HAIRUNA PASS (?harunapass; Mount Haruna's road down to Ikaho, Gunma): a DOWNHILL, the ways of
  // prefectural roads 33 / 15 chained from the pass toward Ikaho (tools/scratch/n28-chain-haruna.mjs),
  // the course the 1,600 m with the linked hairpins, 6,750 m on from the chain's start; heights SRTM
  // 30 m (the 10 m GSI data is not on Open Topo Data), the median and mean wider (the cells read the
  // trees) and the fall made steady (no crest the road does not have)
  haruna: { osm: 'tools/venues/haruna.osm.json', elev: 'tools/venues/haruna.elev.json',
    out: 'src/world/levels/venues/haruna.ts', chain: true, pathFile: 'tools/venues/haruna.path.json', leadInM: 6750, courseM: 1600,
    ways: [197294652, 77893073, 197294653, 405586761, 405586760, 691869703, 1574747382,
      1576969851, 1576969852, 1574747381, 1574747384, 691869704, 1574747383, 691869698,
      691869699, 214799973, 405586759],
    dem: 'srtm30m', source: 'SRTM 30 m (srtm30m)', medianN: 9, meanN: 5, steadyFall: true,
    name: 'HARUNA', title: "HAIRUNA PASS's ROAD",
    real: 'The real Mount Haruna road, Gunma (1,600 m of it, downhill, the linked hairpins)' },
};
const VENUE = VENUES[process.argv.includes('--venue') ? process.argv[process.argv.indexOf('--venue')
  + 1] : 'shelsley'];
const OSM = VENUE.osm, ELEV = VENUE.elev, OUT = VENUE.out;
// the hill's raceway ways and the start: the lead-in's paddock end (lat, lon)
const WAYS = VENUE.ways, PADDOCK = VENUE.paddock;
// real m: the lead-in dropped before the start line (the lead-in way's own length); the course
// (Shelsley: 1,000 yards, standardised 1907); the heights' spacing; the fine resample; the output
// spacing
const LEAD_IN_M = VENUE.leadInM, COURSE_M = VENUE.courseM, STEP_M = 20, FINE_M = 1, OUT_M = 2;
// heights: the median's and the mean's samples (STEP_M apart)
// the share of a steady-fall road's measured heights kept (the rest the straight fall)
const STEADY_SHARE = 0.6;
const MEDIAN_N = VENUE.medianN || 3, MEAN_N = VENUE.meanN || 3;
// a corner: the heading turning TURN_DEG or more over TURN_SPAN_M
const TURN_DEG = 15, TURN_SPAN_M = 30;
const EARTH_M = 6371008.8, RAD = Math.PI / 180;

/** lat/lon -> local metres (x east, y north) about an origin. */
const toLocal = (lat, lon, origin) => [(lon - origin[1]) * RAD * EARTH_M
  * Math.cos(origin[0] * RAD), (lat - origin[0]) * RAD * EARTH_M];
const toLatLon = ([x, y], origin) => [origin[0] + y / EARTH_M / RAD,
  origin[1] + x / (EARTH_M * Math.cos(origin[0] * RAD)) / RAD];

/** The OSM ways (fetched with --fetch from the Overpass API, by their ids). */
async function osmOf() {
  if (existsSync(OSM) && !process.argv.includes('--fetchosm')) return JSON.parse(readFileSync(OSM,
    'utf8'));
  const query = `[out:json][timeout:25];way(id:${WAYS.join(',')});out geom;`;
  const body = await (await fetch('https://overpass-api.de/api/interpreter', { method: 'POST',
    body: new URLSearchParams({ data: query }) })).json();
  writeFileSync(OSM, JSON.stringify(body) + '\n');
  return body;
}

/** The chain venues' ways in the order given, each turned to start where the one before ended. */
function chainWays(osm) {
  const pts = [];
  for (const id of WAYS) {
    let geom = osm.elements.find((el) => el.id === id).geometry.map((pt) => [pt.lat, pt.lon]);
    if (pts.length) {
      const tail = pts[pts.length - 1];
      const far = (pt) => Math.hypot(...toLocal(pt[0], pt[1], tail));
      if (far(geom[geom.length - 1]) < far(geom[0])) geom = geom.reverse();
      pts.push(...geom.slice(1));
    } else pts.push(...geom);
  }
  return pts;
}

/** The ways chained from the one end nearest the paddock (bottom -> top), lat/lon pairs. */
function chainRoad(osm) {
  // (a road found as the shortest path over the OSM ways: lat/lon pairs in driving order)
  if (VENUE.pathFile) return JSON.parse(readFileSync(VENUE.pathFile, 'utf8'));
  if (VENUE.chain) return chainWays(osm);
  if (VENUE.route) return VENUE.route.flatMap(([id, from, to]) => {
    const geom = osm.elements.find((el) => el.id === id).geometry;
    const step = to >= from ? 1 : -1, out = [];
    for (let i = from; i !== to + step; i += step) out.push([geom[i].lat, geom[i].lon]);
    return out;
  });
  const ways = WAYS.map((id) => osm.elements.find((el) => el.id === id));
  const pts = [];
  for (const way of ways) {
    let geom = way.geometry.map((pt) => [pt.lat, pt.lon]);
    const tail = pts.length ? pts[pts.length - 1] : PADDOCK;
    const far = (pt) => Math.hypot(...toLocal(pt[0], pt[1], tail));
    if (far(geom[geom.length - 1]) < far(geom[0])) geom = geom.reverse();
    pts.push(...(pts.length ? geom.slice(1) : geom));
  }
  return pts;
}

/** Resamples a polyline of [x, y] every step (its own units). */
function resample(pts, step) {
  const out = [pts[0]];
  let carry = step;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], len = Math.hypot(bx - ax, by - ay);
    let at = carry;
    for (; at <= len; at += step) out.push([ax + (bx - ax) * at / len, ay + (by - ay) * at / len]);
    carry = at - len;
  }
  return out;
}

// the smoothing: passes of a lambda / mu pair over KERN samples either side (FINE_M apart: the
// map's nodes 20-40 m apart left kinks at each under a lighter smoothing)
const SMOOTH_PASSES = 30, KERN = 6, LAMBDA = 0.5, MU = -0.53;

/** Taubin smoothing of an open path (its ends held): corners rounded, nothing shrunk. */
function smoothOpen(path) {
  let cur = path.map((pt) => [...pt]);
  const pass = (factor) => cur.map((pt, i) => {
    if (i < KERN || i + KERN >= cur.length) return pt;
    let sx = 0, sy = 0;
    for (let k = -KERN; k <= KERN; k++) if (k) {
      sx += cur[i + k][0];
      sy += cur[i + k][1];
    }
    return [pt[0] + factor * (sx / (2 * KERN) - pt[0]), pt[1] + factor * (sy / (2 * KERN) - pt[1])];
  });
  for (let p = 0; p < SMOOTH_PASSES; p++) {
    cur = pass(LAMBDA);
    cur = pass(MU);
  }
  return cur;
}

/** Median then mean smoothing of a height profile. */
function smoothHeights(heights) {
  const med = heights.map((h, i) => {
    const win = heights.slice(Math.max(0, i - (MEDIAN_N >> 1)), i + (MEDIAN_N >> 1) + 1)
      .sort((one, two) => one - two);
    return win[win.length >> 1];
  });
  return med.map((h, i) => {
    const win = med.slice(Math.max(0, i - (MEAN_N >> 1)), i + (MEAN_N >> 1) + 1);
    return win.reduce((sum, v) => sum + v, 0) / win.length;
  });
}

/** The heights at each sample (Open Topo Data, EU-DEM 25 m), saved with --fetch. */
async function heightsOf(samples) {
  if (existsSync(ELEV) && !process.argv.includes('--fetch')) {
    const saved = JSON.parse(readFileSync(ELEV, 'utf8'));
    if (saved.points.length === samples.length) return saved.points.map((pt) => pt.h);
    throw new Error(ELEV + ' does not match the course: run with --fetch');
  }
  const heights = [];
  for (let i = 0; i < samples.length; i += 100) {
    const locs = samples.slice(i, i + 100).map((pt) => `${pt[0].toFixed(6)},${pt[1].toFixed(6)}`)
      .join('|');
    const body = await (await fetch(`https://api.opentopodata.org/v1/${VENUE.dem || 'eudem25m'}?locations=${locs}`))
      .json();
    if (body.status !== 'OK') throw new Error('opentopodata: ' + JSON.stringify(body).slice(0, 200));
    heights.push(...body.results.map((row) => row.elevation));
    await new Promise((done) => setTimeout(done, 1100));
  }
  writeFileSync(ELEV, JSON.stringify({ source: `${VENUE.source || 'EU-DEM 25 m (eudem25m)'} via Open Topo Data, `
    + 'api.opentopodata.org', fetched: new Date().toISOString().slice(0, 10), stepM: STEP_M,
  points: samples.map((pt, i) => ({ lat: +pt[0].toFixed(6), lon: +pt[1].toFixed(6),
    h: heights[i] })) }) + '\n');
  return heights;
}

// ---- 1. the road, bottom -> top (real m about the paddock, x east, y north)
const latlon = chainRoad(await osmOf());
// the origin of the local metres: the paddock, or a chain venue's first point
const ORIGIN = PADDOCK || latlon[0];
const local = latlon.map(([lat, lon]) => toLocal(lat, lon, ORIGIN));
const fineAll = resample(local, FINE_M);
const fromIdx = Math.round(LEAD_IN_M / FINE_M), course = fineAll.slice(fromIdx, fromIdx
  + Math.round(COURSE_M / FINE_M) + 1);
// ---- 2. full size, y down, the start line at the origin, smoothed
const origin = course[0];
const path = smoothOpen(course.map(([x, y]) => [x - origin[0], -(y - origin[1])]));
// ---- 3. the heights every STEP_M along the course (real), smoothed, above the start
const coarse = resample(course, STEP_M);
const raw = await heightsOf(coarse.map((pt) => toLatLon(pt, ORIGIN)));
const smooth = smoothHeights(raw);
// a steady fall (a downhill road): the heights made non-increasing (pool adjacent violators), so
// the DEM's noise leaves no crest the road does not have
if (VENUE.steadyFall) {
  const blocks = [];
  for (const value of smooth) {
    blocks.push({ sum: value, n: 1 });
    while (blocks.length > 1 && blocks.at(-2).sum / blocks.at(-2).n < blocks.at(-1).sum / blocks.at(-1).n) {
      const last = blocks.pop();
      blocks.at(-1).sum += last.sum;
      blocks.at(-1).n += last.n;
    }
  }
  let at = 0;
  for (const block of blocks) for (let k = 0; k < block.n; k++) smooth[at++] = block.sum / block.n;
  // the DEM's flats (trees, a cut) would be a level stretch between falls: blended with the
  // straight fall from the first height to the last (STEADY_SHARE of the measured heights), so no
  // stretch falls less than (1 - STEADY_SHARE) of the mean grade; the grade then changes slowly
  const first = smooth[0], last = smooth.at(-1), count = smooth.length - 1;
  const blended = smooth.map((height, i) => STEADY_SHARE * height
    + (1 - STEADY_SHARE) * (first + (last - first) * i / count));
  for (let i = 0; i < smooth.length; i++) {
    const win = blended.slice(Math.max(0, i - 3), i + 4);
    smooth[i] = win.reduce((sum, value) => sum + value, 0) / win.length;
  }
}
const out = resample(path, OUT_M);
const riseAt = (share) => {
  const at = share * (smooth.length - 1), low = Math.floor(at), high = Math.min(low + 1,
    smooth.length - 1);
  return smooth[low] + (smooth[high] - smooth[low]) * (at - low) - smooth[0];
};
const rises = out.map((pt, i) => riseAt(i / (out.length - 1)));
// ---- the report: the course, its grades, its corners
const steepest = (span) => {
  const step = Math.round(span / STEP_M);
  let worst = 0;
  for (let i = 0; i + step < smooth.length; i++) worst = Math.max(worst,
    (smooth[i + step] - smooth[i]) / span);
  return +(worst * 100).toFixed(1);
};
const heads = out.map((pt, i) => {
  const a = out[Math.max(0, i - 1)], b = out[Math.min(out.length - 1, i + 1)];
  return Math.atan2(b[1] - a[1], b[0] - a[0]);
});
const half = Math.round(TURN_SPAN_M / OUT_M / 2), corners = [];
for (let i = half; i + half < out.length; i++) {
  const turn = Math.atan2(Math.sin(heads[i + half] - heads[i - half]),
    Math.cos(heads[i + half] - heads[i - half])) / RAD;
  const last = corners[corners.length - 1];
  if (Math.abs(turn) < TURN_DEG) continue;
  if (last && i * OUT_M - last.toM <= OUT_M * 2 && Math.sign(turn) === last.dir) {
    last.toM = i * OUT_M;
    last.deg = Math.max(last.deg, Math.abs(turn));
  } else corners.push({ atM: i * OUT_M, toM: i * OUT_M, dir: Math.sign(turn),
    deg: Math.abs(turn) });
}
const report = {
  course: { m: (out.length - 1) * OUT_M, riseM: +rises[rises.length - 1].toFixed(1),
    meanGrade: +(rises[rises.length - 1] / ((out.length - 1) * OUT_M) * 100).toFixed(1),
    steepest100m: steepest(100), steepest40m: steepest(40) },
  // (+ a right-hander on the screen, y down)
  corners: corners.map((corner) => `${corner.atM}-${corner.toM} m ${corner.dir > 0 ? 'R' : 'L'}`
    + ` ${Math.round(corner.deg)} deg/30 m`),
};
console.log(JSON.stringify(report, null, 1));
const fmt = (value) => +value.toFixed(2);
/** An array's items as source lines of at most 98 characters (the lint's 100). */
const wrapItems = (items) => {
  const lines = [];
  let line = ' ';
  for (const item of items) {
    const text = ' ' + item + ',';
    if (line.length + text.length > 98) {
      lines.push(line);
      line = ' ';
    }
    line += text;
  }
  lines.push(line);
  return lines.join('\n');
};
if (!process.argv.includes('--dry')) {
  writeFileSync(OUT, [
    ...(VENUE.chain ? [`// world/levels/venues/${VENUE.name.toLowerCase()}.ts - ${VENUE.title} (GENERATED by`,
      `// tools/shelsleytrace.mjs --venue ${VENUE.name.toLowerCase()}: do not edit by hand).`,
      `// ${VENUE.real} at full size,`,
      `// game m, x east, y south, every ${OUT_M} m. Road: (c)`] : [
    VENUE.route ? `// world/levels/venues/prescot.ts - ${VENUE.title} (GENERATED by`
      : "// world/levels/venues/shelsley.ts - SHELSLEY SQUALLS' ROAD (GENERATED by",
    VENUE.route ? '// tools/shelsleytrace.mjs --venue prescot: do not edit by hand). The real'
      : '// tools/shelsleytrace.mjs: do not edit by hand). The real Shelsley Walsh course (1,000',
    VENUE.route ? '// Prescott long course (1,127 yards, start -> finish, hand-cleaned) at full size,' + String.fromCharCode(10)
      + `// game m, x east, y south, every ${OUT_M} m. Road: (c)`
      : `// yards, start -> finish) at full size, game m, x east, y south, every ${OUT_M} m. Road: (c)`]),
    `// OpenStreetMap contributors, ODbL. Heights: ${VENUE.source || 'EU-DEM 25 m'} via Open Topo Data (smoothed).`,
    `// ${report.course.m} m, rise ${report.course.riseM} m (mean ${report.course.meanGrade} %).`,
    "import type { Point } from '../../types.ts';",
    '',
    "/** The road's centre line, start -> finish (game m). */",
    `export const ${VENUE.name}_ROAD: Point[] = [`,
    wrapItems(out.map(([x, y]) => `[${fmt(x)}, ${fmt(y)}]`)),
    '];',
    '',
    `/** The road's rise above the start at each point of ${VENUE.name}_ROAD (m). */`,
    `export const ${VENUE.name}_RISE: number[] = [`,
    wrapItems(rises.map(fmt)),
    '];',
    ''].join('\n'));
  console.log('wrote', OUT);
}
