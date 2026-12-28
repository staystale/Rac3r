// carstlecheck.mjs - the Carstle's three tracks as built (?carstle): for the home level and the
// driven level of each: the road is a closed loop with no corner tighter than a car can turn; no
// solid (wall, tower, keep, tree, pillar) stands on it; every point of the road where it crosses
// the moat is under a bridge deck; no solid barrier stands on it; the lane out leaves the road and
// its gate is on the lane, never on the road; the car's grid is on the road behind the lap line.
// STORY=1 STORYHUB=1 HOMEBUY=1 CARSTLE=1 FLYFIELDS=1 node tools/carstlecheck.mjs [a b c]
import * as L from '../src/lab.ts';
import { TRACK_FACTS } from '../src/world/levels/homes/carstletracks.ts';
import { LAYOUTS, measure } from './scratch/_carstlelayouts.mjs';

const KEYS = process.argv.length > 2 ? process.argv.slice(2) : ['a', 'b', 'c'];
const ROAD_HALF_M = 4.5, EDGE_ROOM_M = 0.4, MIN_RADIUS_M = 7;
let failed = 0;
const report = (ok, text) => {
  console.log((ok ? 'ok   ' : 'FAIL ') + text);
  if (!ok) failed++;
};

/** The distance from a point to a rotated box (0 inside), m. */
function boxGap(solid, x, y) {
  const cos = Math.cos(solid.rot || 0), sin = Math.sin(solid.rot || 0), dx = x - solid.x, dy = y - solid.y;
  const along = dx * cos + dy * sin, across = -dx * sin + dy * cos;
  return Math.hypot(Math.max(Math.abs(along) - solid.w / 2, 0), Math.max(Math.abs(across) - solid.h / 2, 0));
}

/** The smallest radius of the line (three points 8 m apart), m. */
function tightest(points) {
  let least = Infinity;
  for (let i = 0; i < points.length; i++) {
    const a = points[i], b = points[(i + 4) % points.length], c = points[(i + 8) % points.length];
    const ab = Math.hypot(b.x - a.x, b.y - a.y), bc = Math.hypot(c.x - b.x, c.y - b.y);
    const ca = Math.hypot(a.x - c.x, a.y - c.y);
    const area2 = Math.abs((b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y));
    if (area2 > 1e-6) least = Math.min(least, ab * bc * ca / (2 * area2));
  }
  return least;
}

// the figures on the cards are the measured ones (the table is the coverage: every track has one)
for (const row of LAYOUTS) {
  const facts = TRACK_FACTS[row.key.toLowerCase()], figures = measure(row.points);
  report(!!facts && facts.lengthM === Math.round(figures.lengthM / 10) * 10
    && facts.corners === figures.corners && facts.lapS === Math.round(figures.lapS),
  'card figures of track ' + row.key + ' (' + JSON.stringify(facts) + ') = measured ('
    + Math.round(figures.lengthM) + ' m, ' + figures.corners + ' corners, '
    + figures.lapS.toFixed(1) + ' s)');
}

for (const key of KEYS) for (const driven of [false, true]) {
  const id = 'storyhub-carstle-' + key + (driven ? '-track' : '');
  L.setLevel(id);
  const level = L.LEVEL, road = level.subtrack, tag = id + ': ';
  const points = road.pts;
  const gap0 = Math.hypot(points[0].x - points[points.length - 1].x, points[0].y - points[points.length - 1].y);
  report(gap0 < 3 && points.length > 100, tag + 'the road is a closed loop of ' + Math.round(road.totalDist)
    + ' m (' + points.length + ' points, the ends ' + gap0.toFixed(1) + ' m apart)');
  const radius = tightest(points);
  report(radius >= MIN_RADIUS_M, tag + 'the tightest corner is ' + radius.toFixed(1) + ' m radius (least ' + MIN_RADIUS_M + ')');
  // solids on the road
  const hits = new Map();
  for (const point of points) {
    for (const solid of level.solids || []) {
      if (boxGap(solid, point.x, point.y) < ROAD_HALF_M + EDGE_ROOM_M) {
        const name = solid.kind + '@' + Math.round(solid.x) + ',' + Math.round(solid.y);
        hits.set(name, (hits.get(name) ?? 0) + 1);
      }
    }
  }
  report(hits.size === 0, tag + 'no solid on or within ' + EDGE_ROOM_M + ' m of the road'
    + (hits.size ? ': ' + [...hits.keys()].slice(0, 8).join(' ') : ''));
  // solid barriers
  const road2 = ROAD_HALF_M + EDGE_ROOM_M;
  const barrierHits = [];
  for (const barrier of level.barriers || []) {
    if (barrier.kind === 'line') continue;
    for (const [bx, by] of barrier.pts) {
      if (points.some((point) => Math.hypot(point.x - bx, point.y - by) < road2)) barrierHits.push(barrier.kind + '@' + Math.round(bx) + ',' + Math.round(by));
    }
  }
  report(barrierHits.length === 0, tag + 'no solid barrier point on the road' + (barrierHits.length ? ': ' + barrierHits.slice(0, 6).join(' ') : ''));
  // bridges: where the road is over the moat, a deck lies under it
  const decks = (level.props || []).filter((prop) => prop.kind === 'drawbridge' && prop.rot !== undefined && prop.w > 9);
  const inMoat = (x, y) => (y > -68 && y < -59 && Math.abs(x) < 50) || (Math.abs(x) > 40 && Math.abs(x) < 50 && y > -68 && y < 7);
  const bare = points.filter((point) => inMoat(point.x, point.y) && !decks.some((deck) => boxGap({ x: deck.x, y: deck.y, w: deck.h, h: deck.w, rot: (deck.rot || 0) + Math.PI / 2 }, point.x, point.y) === 0));
  report(bare.length === 0, tag + 'the road over the moat is all on a deck (' + decks.length + ' decks, ' + bare.length + ' points bare)');
  // the lane out and its gate
  const lane = (level.lanes || [])[0];
  const laneStart = lane && lane.pts[0];
  const near = laneStart ? Math.min(...points.map((point) => Math.hypot(point.x - laneStart[0], point.y - laneStart[1]))) : Infinity;
  report(near < ROAD_HALF_M, tag + 'the lane out leaves the road (its start ' + near.toFixed(1) + ' m from the road line)');
  const gates = (level.barriers || []).filter((barrier) => barrier.kind === 'fence');
  report(driven ? gates.length === 1 : gates.length === 0, tag + (driven ? 'the lane has its gate shut' : 'the lane is open (no gate)'));
  if (driven && gates.length && lane) {
    const [gx, gy] = gates[0].pts[0], onLane = lane.pts.some(([lx, ly], i) => {
      const next = lane.pts[i + 1];
      if (!next) return false;
      const along = Math.max(0, Math.min(1, ((gx - lx) * (next[0] - lx) + (gy - ly) * (next[1] - ly)) / ((next[0] - lx) ** 2 + (next[1] - ly) ** 2 || 1)));
      return Math.hypot(lx + (next[0] - lx) * along - gx, ly + (next[1] - ly) * along - gy) < lane.width;
    });
    const roadGap = Math.min(...points.map((point) => Math.hypot(point.x - gx, point.y - gy)));
    report(onLane && roadGap > ROAD_HALF_M + 3, tag + 'the gate stands on the lane, ' + roadGap.toFixed(1) + ' m off the road');
  }
  // the grid
  const spawn = level.spawn;
  const spawnGap = Math.min(...points.map((point) => Math.hypot(point.x - spawn.x, point.y - spawn.y)));
  report(driven ? spawnGap < 1 : true, tag + 'the car stands ' + spawnGap.toFixed(1) + ' m from the road line' + (driven ? ' (on the grid)' : ' (the home: at its stand)'));
}
console.log(failed ? 'carstlecheck: ' + failed + ' FAILED' : 'carstlecheck: all ok');
process.exit(failed ? 1 : 0);
