// _nitrousdata.mjs (from _lalivelydata.mjs) - NITROUS NOOK's venue data
// (world/levels/venues/nitrousnook.ts), laid by hand (the owner 11-22: the outdoor Nitro-style
// rallycross after Glen Helen - "the real jump over the track", about 1.3 km, about half dirt,
// banked dirt turns, the joker round one banked turn, floodlit): ONE path crossing itself TWICE -
// a figure of eight crossing at the middle on the CROSSOVER BRIDGE (world/venuecross.ts, at 90
// deg), and on its east lobe a CURL whose long north straight takes THE GAP JUMP over the lobe's
// own first straight (the lower road runs on under it at ground level; the car in the air passes
// over the cars on it: contact.ts, ?nitrousnook). Tarmac on the figure of eight's straights and
// the west lobe, dirt over the east lobe (the curl, the jump, the north loop); the JOKER a dirt
// lane round the outside of the west lobe's banked north-west corner. Game m = real m (share 1).
// The barriers' lines are written as data.rails (10 m off every road but the crossover's, none
// within 9.5 m of another road). node tools/scratch/_nitrousdata.mjs (scratch)
import fs from 'node:fs';
import { dressLines, layKit } from './_dresskits.mjs';

const STEP = 2;
const r1 = (v) => Math.round(v * 10) / 10;
// THE LAP's corners in driving order [x, y, radius m] (y down, north up): the start straight is
// the south-west diagonal running north-east OVER the crossover; the east lobe turning right all
// the way round - east along its first straight (the road UNDER the jump), a dirt hairpin south, a
// short run west, a hairpin north onto THE JUMP's straight (the kicker 80 m out of the hairpin,
// over the first straight), the north loop east and south down the long east side, west along the
// south side and north-west onto the second diagonal UNDER the bridge; the west lobe turning left
// (the north-west corner banked, the joker round its outside), the south-west corner back onto
// the start. None under MIN_R_M (half the road, 6.5 m, + no kerb + a car's width of margin)
const LAP = [
  [-60, 60, 20], [60, -60, 20], [140, -60, 20], [140, 50, 20], [95, 50, 18], [95, -150, 20],
  [165, -150, 22], [165, 72, 22], [72, 72, 25], [-60, -60, 20], [-125, -60, 25], [-125, 60, 25],
];
const MIN_R_M = 10;
// where the lap is cut into pieces [straight after corner i, share along it, piece name, surface]:
// each on a straight, so the piece's end lies on the road's own line (the joker leaves from the
// west straight's)
const CUT_AT = [
  [0, 0.25, 'Crossover over'], [0, 0.75, 'East run'], [1, 0.1, 'Under the jump', 'dirt'],
  [4, 0.08, 'The jump', 'dirt'], [6, 0.5, 'East side', 'dirt'], [7, 0.6, 'South side'],
  [8, 0.25, 'Crossover under'], [8, 0.75, 'West run'], [9, 0.4, 'West straight'],
  [10, 0.6, 'West side'],
];
// THE JOKER's corners: from the west straight's cut out round the north-west corner's outside,
// south down the joker straight, east onto the west side's cut
const JOKER_CORNERS = [[-165, -96, 18], [-168, 10, 18]];
// THE GAP JUMP on the jump's straight (heading north, rot -PI/2) over the east run's first
// straight (the lower road, y LOWER_Y): the kicker's lip LIP_GAP_M short of the lower road's near
// edge, the landing table's deck starting LAND_CLEAR_M past its far edge - the kicker a ramp
// (world/terrain.ts: t^2, steepest at its lip) KICK_H high over KICK_LEN, the landing a table
// (its rising face a table's first 30 %) LAND_H high over LAND_LEN, short so its face stands
// clear of the lower road. ACROSS THE WHOLE ROAD as L.A. Lively's: JUMP_PIECES pieces side by side,
// JUMP_STEP apart and twice that wide (cos^2 and its neighbour's sin^2 sum to one). L.A. Lively's
// 16 m gap (to its deck) cleared from 60-70 km/h (tools/scratch/_gapjump.mjs); this one's to its
// deck is ~21 m: a first guess, ~75-85 km/h - the 80 m run out of the hairpin to give it; to be
// measured
const JUMP_X = 95, LOWER_Y = -60, HALF_ROAD_M = 6.5, LIP_GAP_M = 3, LAND_CLEAR_M = 1,
  KICK_H = 2.4, KICK_LEN = 10, LAND_H = 2, LAND_LEN = 30, JUMP_STEP = 3.5, JUMP_PIECES = 5;
// (the lip; where the landing table's rising face starts, past the lower road's far edge)
const LIP_Y = LOWER_Y + HALF_ROAD_M + LIP_GAP_M;
const TABLE_START_Y = LOWER_Y - HALF_ROAD_M - LAND_CLEAR_M;

const arc = (cx, cy, r, a0, a1) => { const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * r / STEP)); const out = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return out; };
const line = (from, to) => { const n = Math.max(1, Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / STEP)); const out = []; for (let i = 0; i <= n; i++) out.push([from[0] + (to[0] - from[0]) * i / n, from[1] + (to[1] - from[1]) * i / n]); return out; };
const unit = ([ax, ay], [bx, by]) => { const len = Math.hypot(bx - ax, by - ay); return [(bx - ax) / len, (by - ay) / len]; };
// a corner's fillet: the arc of radius r between the line in and the line out
function fillet(prev, vert, next, radius) {
  const inDir = unit(prev, vert), outDir = unit(vert, next);
  const cross = inDir[0] * outDir[1] - inDir[1] * outDir[0];
  const turn = Math.acos(Math.max(-1, Math.min(1, inDir[0] * outDir[0] + inDir[1] * outDir[1])));
  const reach = radius * Math.tan(turn / 2), side = Math.sign(cross);
  const from = [vert[0] - inDir[0] * reach, vert[1] - inDir[1] * reach];
  // (the centre to the left of the way in for a left turn: y down, so a negative cross)
  const centre = [from[0] - inDir[1] * radius * side, from[1] + inDir[0] * radius * side];
  const a0 = Math.atan2(from[1] - centre[1], from[0] - centre[0]);
  return arc(centre[0], centre[1], radius, a0, a0 + turn * side);
}
const join = (parts) => parts.reduce((all, part) => {
  if (!all.length) return part.slice();
  const last = all[all.length - 1], first = part[0];
  return Math.hypot(last[0] - first[0], last[1] - first[1]) < 0.3 ? [...all, ...part.slice(1)]
    : [...all, ...part];
}, []);
// a path through corners (open: from, the corners, to)
function openPath(from, corners, to) {
  const verts = [from, ...corners.map(([x, y]) => [x, y]), to], parts = [];
  for (let i = 1; i < verts.length - 1; i++) {
    const arcPts = fillet(verts[i - 1], verts[i], verts[i + 1], corners[i - 1][2]);
    parts.push(line(parts.length ? parts[parts.length - 1].at(-1) : from, arcPts[0]), arcPts);
  }
  parts.push(line(parts.at(-1).at(-1), to));
  return join(parts);
}
// the closed lap from the first cut round to it again
const lapVerts = LAP.map(([x, y]) => [x, y]), count = LAP.length;
const arcs = LAP.map((corner, i) => fillet(lapVerts[(i - 1 + count) % count], lapVerts[i],
  lapVerts[(i + 1) % count], corner[2]));
const loopParts = [];
for (let i = 0; i < count; i++) loopParts.push(arcs[i], line(arcs[i].at(-1), arcs[(i + 1) % count][0]));
let loop = join(loopParts);
// (the checks: no corner under its least radius, none folding, no two corners' arcs overlapping;
// the cuts on the straights)
const straightOf = (i) => [arcs[i].at(-1), arcs[(i + 1) % count][0]];
LAP.forEach(([x, y, radius], i) => {
  if (radius < MIN_R_M) throw new Error(`corner ${x},${y}: radius ${radius} m`);
  const [from, to] = straightOf(i), [prevFrom, prevTo] = straightOf((i - 1 + count) % count);
  const heading = Math.atan2(to[1] - from[1], to[0] - from[0]);
  const before = Math.atan2(prevTo[1] - prevFrom[1], prevTo[0] - prevFrom[0]);
  if (Math.cos(heading - before) < -0.99) throw new Error(`corner ${x},${y}: folds`);
  const ahead = [LAP[(i + 1) % count][0] - x, LAP[(i + 1) % count][1] - y];
  if ((to[0] - from[0]) * ahead[0] + (to[1] - from[1]) * ahead[1] < 0)
    throw new Error(`corners ${x},${y} and the next overlap`);
});
const CUTS = CUT_AT.map(([i, share, name, surface]) => {
  const [from, to] = straightOf(i);
  return [from[0] + (to[0] - from[0]) * share, from[1] + (to[1] - from[1]) * share, name,
    ...(surface ? [surface] : [])];
});
const JOKER = { corners: JOKER_CORNERS,
  from: CUTS.find((cut) => cut[2] === 'West straight').slice(0, 2),
  to: CUTS.find((cut) => cut[2] === 'West side').slice(0, 2) };
// densified: every STEP m, then the cuts' points put in
const nearestIdx = (pts, [x, y]) => { let best = 0, bd = Infinity; pts.forEach(([px, py], i) => { const d = Math.hypot(px - x, py - y); if (d < bd) [bd, best] = [d, i]; }); return [best, bd]; };
// (each cut on the loop's line: a straight's point; insert it exactly)
for (const [x, y] of CUTS) {
  const [i, d] = nearestIdx(loop, [x, y]);
  if (d > 1.01 * STEP) throw new Error(`cut ${x},${y} is ${d.toFixed(1)} m off the lap`);
  if (d > 0.01) {
    const prev = loop[(i - 1 + loop.length) % loop.length], next = loop[(i + 1) % loop.length];
    const before = Math.hypot(prev[0] - x, prev[1] - y) < Math.hypot(next[0] - x, next[1] - y);
    loop.splice(before ? i : i + 1, 0, [x, y]);
  }
}
// rotated to start at the first cut
const startIdx = nearestIdx(loop, CUTS[0])[0];
loop = [...loop.slice(startIdx), ...loop.slice(0, startIdx)];
const cutIdx = CUTS.map((cut) => nearestIdx(loop, cut)[0]);
const pieces = CUTS.map(([, , name, surface], k) => {
  const from = cutIdx[k], until = k + 1 < CUTS.length ? cutIdx[k + 1] : loop.length;
  const pts = loop.slice(from, until + 1);
  if (k + 1 === CUTS.length) pts.push(loop[0]);
  return { name, ...(surface ? { surface } : {}), pts: pts.map(([x, y]) => [r1(x), r1(y)]) };
});
const jokerPts = openPath(JOKER.from, JOKER.corners, JOKER.to).map(([x, y]) => [r1(x), r1(y)]);
pieces.push({ name: 'Joker', surface: 'dirt', pts: jokerPts });
const lapNames = CUTS.map((cut) => cut[2]);
// (the joker loop: the lap with the joker in place of the west straight's piece)
const jokerNames = lapNames.map((name) => (name === 'West straight' ? 'Joker' : name));
// THE BARRIERS: a line RAIL_M off each side of every road (the course's concrete blocks and
// Armco), none along the crossover's pieces (the bridge's parapets and the cut's walls), none
// within KEEP_M of another road's centre (the joker's mouths, the crossing), runs of fewer than
// MIN_PTS points dropped (an 8 m leftover by the jump's crossing: 6, ~10 m)
const RAIL_M = 10, KEEP_M = 9.5, MIN_PTS = 6;
const offset = (pts, side, out) => pts.map(([x, y], i) => { const [ax, ay] = pts[Math.max(0, i - 1)], [bx, by] = pts[Math.min(pts.length - 1, i + 1)], len = Math.hypot(bx - ax, by - ay) || 1; return [r1(x - (by - ay) / len * out * side), r1(y + (bx - ax) / len * out * side)]; });
const segGap = (pts, [x, y]) => { let best = Infinity; for (let i = 0; i + 1 < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], dx = bx - ax, dy = by - ay; const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); best = Math.min(best, Math.hypot(x - ax - dx * t, y - ay - dy * t)); } return best; };
const allRoads = [loop, jokerPts];
const roadGap = (at) => Math.min(...allRoads.map((road) => segGap(road, at)));
// THE STRIP between the joker and the lap where they run apart holds no barrier: the joker's
// bales (world/levels/kit.ts jokerBales) - a rail there ended at the joker's mouths, an Armco end
// at a road. A point is in it when the lap and the joker's own road (its points off the lap)
// both lie within STRIP_M, on opposite sides
const STRIP_M = 30, JOKER_OWN_M = 8;
const jokerOwn = jokerPts.filter((point) => segGap(loop, point) > JOKER_OWN_M);
const nearestOn = (pts, [x, y]) => { let best = null, bd = Infinity; for (let i = 0; i + 1 < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], dx = bx - ax, dy = by - ay; const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); const px = ax + dx * t, py = ay + dy * t, d = Math.hypot(x - px, y - py); if (d < bd) [bd, best] = [d, [px - x, py - y]]; } return [bd, best]; };
const inStrip = (at) => {
  const [lapGap, toLap] = nearestOn(loop, at), [jokerGap, toJoker] = nearestOn(jokerOwn, at);
  if (lapGap > STRIP_M || jokerGap > STRIP_M) return false;
  return (toLap[0] * toJoker[0] + toLap[1] * toJoker[1]) / (lapGap * jokerGap || 1) < -0.3;
};
const rails = [];
for (const piece of pieces.filter((entry) => !/Crossover/.test(entry.name))) {
  for (const side of [1, -1]) {
    let run = [];
    for (const point of offset(piece.pts, side, RAIL_M)) {
      // (the lap's own rails along the strip are kept, as L.A. Lively's)
      const stripped = piece.name !== 'West straight' && inStrip(point);
      if (roadGap(point) > KEEP_M && !stripped) { run.push(point); continue; }
      if (run.length >= MIN_PTS) rails.push(run);
      run = [];
    }
    if (run.length >= MIN_PTS) rails.push(run);
  }
}
// THE BLOCKS (VenueData.buildings): none - an outdoor course on open ground
const BLOCKS = [];
// (each box kept BLOCK_KEEP_M off every road's centre: its corners and edges' middles)
const BLOCK_KEEP_M = 15;
const boxPts = ([, x, y, w, h]) => [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2], [x, y - h / 2], [x, y + h / 2], [x - w / 2, y], [x + w / 2, y], [x, y]];
const insideBox = ([, x, y, w, h], [px, py], grow = 0) => Math.abs(px - x) < w / 2 + grow && Math.abs(py - y) < h / 2 + grow;
const roadInBox = (box) => allRoads.some((road) => road.some((point) => insideBox(box, point, BLOCK_KEEP_M)));
const blockReport = BLOCKS.map((box) => `${box[0]}: ${Math.min(...boxPts(box).map(roadGap)).toFixed(1)} m${roadInBox(box) ? ' ROAD IN IT' : ''}`);
const buildings = BLOCKS.filter((box) => !roadInBox(box)).map(([name, x, y, w, h, rot, kind]) => ({ name, x, y, w, h, rot, kind }));
// THE STANDS (VenueData.stands): temporary bleachers behind the barriers where the crowd watches -
// inside the curl beside the jump, north of the north loop, south of the start's lobe, north of
// the west lobe by the joker
const STANDS = [
  ['Jump stand', 117, -10, 8, 36, 0], ['North stand', 130, -178, 60, 8, 0],
  ['Start stand', -90, 85, 50, 8, 0], ['Joker stand', -95, -100, 50, 8, 0],
];
const stands = STANDS.map(([name, x, y, w, h, rot]) => ({ name, x, y, w, h, rot }));
const standReport = STANDS.map((box) => `${box[0]}: ${Math.min(...boxPts(box).map(roadGap)).toFixed(1)} m`);
// THE FLOODLIGHTS (VenueSpec.landmarks 'pylon': world/lamps.ts, a pool 34 m round) every
// FLOOD_EVERY m round the lap and the joker, FLOOD_OUT m off the road's centre, on the side away
// from the nearest other road; none within FLOOD_KEEP_M of a road, a block, a stand or another,
// 6 m of a barrier line or FLOOD_CROSS_M of the crossing (a pylon there stood where the edge
// joins the portals' walls: a gap)
const FLOOD_EVERY = 50, FLOOD_OUT = 16, FLOOD_KEEP_M = 12, FLOOD_APART_M = 20, FLOOD_CROSS_M = 30;
const floods = [];
const floodClear = (at) => roadGap(at) > FLOOD_KEEP_M
  && ![...BLOCKS, ...STANDS].some((box) => insideBox(box, at, 3))
  && rails.every((rail) => segGap(rail, at) > 6) && Math.hypot(at[0], at[1]) > FLOOD_CROSS_M
  && floods.every((flood) => Math.hypot(flood.at[0] - at[0], flood.at[1] - at[1]) > FLOOD_APART_M)
  // (none in the joker's strip either: its bales and tape run down it, and a pylon there stood on
  // a tape post)
  && !inStrip(at);
for (const road of allRoads) {
  let run = FLOOD_EVERY / 2;
  for (let i = 1; i < road.length; i++) {
    run += Math.hypot(road[i][0] - road[i - 1][0], road[i][1] - road[i - 1][1]);
    if (run < FLOOD_EVERY) continue;
    const spots = [1, -1].map((side) => offset(road.slice(Math.max(0, i - 1), i + 2), side, FLOOD_OUT)[1]).filter(floodClear);
    if (!spots.length) continue;
    run = 0;
    floods.push({ at: spots[0], kind: 'pylon', size: 2 });
  }
}
// THE FLAGS (VenueSpec.landmarks): the event's colours, orange, black and white, along the front
// of the stands
const FLAG_COLS = ['#f07a1a', '#1d1f24', '#e8e6e0'];
const flags = STANDS.flatMap(([, x, y, w, h]) => {
  const along = w >= h, len = Math.max(w, h), out = [];
  for (let t = -len / 2 + 4; t <= len / 2 - 4; t += 12) {
    const spot = along ? [r1(x + t), r1(y + (y > 0 ? -h / 2 - 2 : h / 2 + 2))]
      : [r1(x - w / 2 - 2), r1(y + t)];
    if (roadGap(spot) > 8 && rails.every((rail) => segGap(rail, spot) > 1.5)) out.push(spot);
  }
  return out;
}).map((at, i) => ({ at, kind: 'flag', size: 1, col: FLAG_COLS[i % FLAG_COLS.length] }));
// THE LITTER (VenueSpec.litter): heaps of the highway's debris kinds behind the barriers - spare
// tyres in the lots, the event's barrels, pallets by the halls, a tarp - each [x, y, kit]
const KITS = {
  tyres: [[0, 0, 'tyre'], [0.9, 0.2, 'tyre'], [1.8, -0.1, 'tyre'], [0.4, 0.9, 'tyre'], [1.3, 1.0, 'tyre']],
  barrels: [[0, 0, 'barrel', '#f07a1a'], [0.9, 0.1, 'barrel', '#f07a1a'], [0.45, 0.85, 'barrel', '#1d1f24']],
  pallets: [[0, 0, 'pallet'], [1.6, 0.3, 'pallet'], [0.8, 1.5, 'box'], [2.6, 1.2, 'crate']],
  tarp: [[0, 0, 'tarp', '#f07a1a'], [1.7, 0.4, 'sandbag'], [1.9, -0.6, 'sandbag']],
};
const HEAPS = [[60, 20, 'tyres'], [-95, 0, 'pallets'], [200, -40, 'barrels'], [130, -115, 'tarp'],
  [-40, 100, 'tyres'], [40, -110, 'barrels']];
const litter = HEAPS.flatMap(([x, y, kit]) => KITS[kit].map(([dx, dy, kind, col]) =>
  ({ at: [r1(x + dx), r1(y + dy)], kind, ...(col ? { col } : {}) })));
const litterReport = HEAPS.map(([x, y, kit]) => `${kit}@${x},${y}: road ${roadGap([x, y]).toFixed(1)} rail ${Math.min(...rails.map((rail) => segGap(rail, [x, y]))).toFixed(1)}`);
// THE DRESSING (VenueSpec.dress): the shared kits (_dresskits.mjs) in the
// event's orange, black and white, each [x, y, heading deg, kit] (the kit laid along the heading,
// out to its right), where a street event has them: the PADDOCK in the lot east of the convention
// hall, off the course (its transporters, the teams' cars, flight cases, spare tyres, a motorhome
// with its bins); a TV CAMERA platform and FANS either end of the jump's stand; fans at the
// start's stand's west end; show cars in the infield by the avenue's stand. Each item kept
// DRESS_ROAD_M off every road's centre and DRESS_KEEP_M off a block, a stand's own keep-off, a
// flag or pylon (the kits' DRESS_*_M) and the litter; one that is not is left out and reported
const DRESS = [
  [210, 20, 90, 'paddock'], [215, -90, 90, 'transporters'], [200, 110, 0, 'motorhome'],
  [118, -100, 0, 'tvcamera'], [118, -125, 0, 'fans'], [-110, 100, 0, 'fans'],
  [-90, -20, 0, 'showcars'],
];
const DRESS_ROAD_M = 9.5, DRESS_KEEP_M = 2, DRESS_LITTER_M = 1.5;
const dressDropped = [];
const dressSite = { rails, stands, marks: [...flags, ...floods], isFree: (at, reach) =>
  roadGap(at) > DRESS_ROAD_M + reach
  && !BLOCKS.some((box) => insideBox(box, at, DRESS_KEEP_M + reach))
  && litter.every((item) => Math.hypot(item.at[0] - at[0], item.at[1] - at[1])
    > DRESS_LITTER_M + reach) };
const dressItems = DRESS.flatMap(([x, y, headingDeg, kit]) => {
  const heading = headingDeg * Math.PI / 180;
  const along = [Math.cos(heading), Math.sin(heading)], across = [-along[1], along[0]];
  const rot = Math.round(Math.atan2(along[1], along[0]) * 1000) / 1000;
  return layKit(kit, { origin: [x, y], along, across, rot, cols: FLAG_COLS }, dressSite,
    dressDropped);
});
// the jump as terrain (the level adds them: world/levels/nitrousnook-venue.ts), heading north (rot
// -PI/2): the kicker behind its lip, the landing table from where its face starts on
const across = Array.from({ length: JUMP_PIECES }, (_, i) => (i - (JUMP_PIECES - 1) / 2) * JUMP_STEP);
const jump = [
  ...across.map((off) => ({ kind: 'ramp', x: JUMP_X + off, y: LIP_Y + KICK_LEN / 2,
    rot: -Math.PI / 2, len: KICK_LEN, wid: 2 * JUMP_STEP, h: KICK_H })),
  ...across.map((off) => ({ kind: 'table', x: JUMP_X + off, y: TABLE_START_Y - LAND_LEN / 2,
    rot: -Math.PI / 2, len: LAND_LEN, wid: 2 * JUMP_STEP, h: LAND_H })),
];
// WRITE
const json = (value) => JSON.stringify(value).replace(/,(?=["[{\d-])/g, ', ').replace(/":(?=["[{\d-]|true|false)/g, '": ');
const lines = [
  '// nitrousnook.ts - written by tools/scratch/_nitrousdata.mjs (laid by hand: the outdoor',
  '// Nitro-style rallycross, a figure of eight crossing on the crossover bridge, its east lobe',
  '// curling round so its jump flies over its own first straight). Game m (share 1). Edit the',
  '// generator, not this file.',
  "import type { Bump } from '../../types.ts';",
  "import type { VenueData, VenueSpec } from '../../venue.ts';", '',
  'export const NITROUS_VENUE: VenueData = {', '  pieces: ['];
for (const piece of pieces) lines.push(`    ${json(piece)},`);
lines.push('  ],', '  layouts: {', `    rx: ${json(lapNames.map((name) => [name, 1]))},`,
  `    joker: ${json(jokerNames.map((name) => [name, 1]))},`, '  },');
for (const key of ['pitLanes', 'roads', 'footbridges', 'dirt', 'karting', 'tunnels', 'traps', 'tyres']) lines.push(`  ${key}: [],`);
lines.push('  stands: [');
for (const box of stands) lines.push(`    ${json(box)},`);
lines.push('  ],', '  buildings: [');
for (const box of buildings) lines.push(`    ${json(box)},`);
lines.push('  ],');
for (const key of ['paddocks', 'woods', 'homes']) lines.push(`  ${key}: [],`);
lines.push('  rails: [');
for (const pts of rails) lines.push(`    ${json({ kind: 'seen', pts })},`);
lines.push('  ],', '};', '',
  '// the floodlight pylons round the lap and the joker (VenueSpec.landmarks)',
  "export const NITROUS_FLOODS: NonNullable<VenueSpec['landmarks']> = [");
for (const flood of floods) lines.push(`  ${json(flood)},`);
lines.push('];', '', "// the event's flags along the front of the stands (VenueSpec.landmarks)",
  "export const NITROUS_FLAGS: NonNullable<VenueSpec['landmarks']> = [");
for (const flag of flags) lines.push(`  ${json(flag)},`);
lines.push('];', '', '// the litter behind the barriers (VenueSpec.litter)',
  "export const NITROUS_LITTER: NonNullable<VenueSpec['litter']> = [");
for (const item of litter) lines.push(`  ${json(item)},`);
lines.push('];', '', ...dressLines('NITROUS', dressItems, json, 'off the course'));
lines.push("// the gap jump over the track: the kicker (a ramp) and the landing (a table), game m",
  'export const NITROUS_JUMP: Bump[] = [');
for (const bump of jump) lines.push(`  ${json({ ...bump, rot: Math.round(bump.rot * 1e6) / 1e6 })},`);
lines.push('];', '');
// (the lap's length as laid, m: the venue calibrates its lap to it, so a metre here is a metre in
// the game)
const laidLapM = pieces.filter((piece) => CUTS.some((cut) => cut[2] === piece.name))
  .reduce((sum, piece) => sum + piece.pts.slice(1).reduce((run, point, i) =>
    run + Math.hypot(point[0] - piece.pts[i][0], point[1] - piece.pts[i][1]), 0), 0);
lines.push("// the lap's length as laid, m (VenueSpec.calibrate)",
  `export const NITROUS_LAP_M = ${laidLapM.toFixed(1)};`, '');
const wrapped = lines.flatMap((text) => { if (text.length <= 100) return [text]; const parts = []; let rest = text; while (rest.length > 100) { const cut = rest.lastIndexOf(', ', 98); if (cut < 12) break; parts.push(rest.slice(0, cut + 1)); rest = `      ${rest.slice(cut + 2)}`; } parts.push(rest); return parts; });
fs.writeFileSync('src/world/levels/venues/nitrousnook.ts', wrapped.join(String.fromCharCode(10)));
const len = (pts) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
const lapLen = pieces.filter((piece) => lapNames.includes(piece.name)).reduce((s, p) => s + len(p.pts), 0);
const dirtLen = pieces.filter((piece) => lapNames.includes(piece.name) && piece.surface).reduce((s, p) => s + len(p.pts), 0);
const jokerLen = pieces.filter((piece) => jokerNames.includes(piece.name)).reduce((s, p) => s + len(p.pts), 0);
console.log('lap', lapLen.toFixed(1), 'm (dirt', dirtLen.toFixed(0), 'm,', (100 * dirtLen / lapLen).toFixed(0), '%); joker loop', jokerLen.toFixed(1), 'm (+', (jokerLen - lapLen).toFixed(1), ')');
console.log('rails', rails.length, 'floods', floods.length, 'flags', flags.length, 'litter', litter.length);
console.log('blocks:', blockReport.join('; '));
console.log('stands:', standReport.join('; '));
console.log('litter:', litterReport.join('; '));
console.log('jump', JSON.stringify(jump));
// (each corner's turn and radius: the mix)
console.log('corners:', LAP.map(([x, y, radius], i) => {
  const prev = LAP[(i - 1 + count) % count], next = LAP[(i + 1) % count];
  const turn = Math.atan2(next[1] - y, next[0] - x) - Math.atan2(y - prev[1], x - prev[0]);
  const deg = Math.round(((turn * 180 / Math.PI + 540) % 360) - 180);
  return `${x},${y} r${radius} ${deg > 0 ? 'R' : 'L'}${Math.abs(deg)}`;
}).join('; '));
console.log('dressing:', dressItems.filter((item) => item.prop).length, 'props,',
  dressItems.filter((item) => !item.prop).length, 'loose; left out',
  dressDropped.length ? dressDropped.join('; ') : 'none');
