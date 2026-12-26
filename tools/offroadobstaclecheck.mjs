// offroadobstaclecheck.mjs - node check of the drivers' obstacle rule (src/ai/driverObstacle.ts):
// a car on the road steps round a tyre lying on the road and a post at its very edge, and round
// nothing that stands off the road (a tyre wall past a corner's exit, where the racing line runs
// from the inside to the outside, was read as on the road). Every place across the road, five
// headings, along the whole lap. node tools/offroadobstaclecheck.mjs [level ...]
import * as L from '../src/lab.ts';
import { createCones } from '../src/cones.ts';
import { activeLamps } from '../src/world/lamps.ts';
import { racingLine, OBST_CLEAR } from '../src/ai/line.ts';
import { obstacleStep } from '../src/ai/driverObstacle.ts';

const LEVELS = process.argv.length > 2 ? process.argv.slice(2)
  : ['stock-car', 'grass-track', 'brands-snatch', 'knobhill', 'castle-cum'];
const SPEED = 20, NEAR_M = 45, ACROSS_M = 0.8, YAWS = [-0.3, -0.15, 0, 0.15, 0.3];
// m from the road's edge a driver's plan keeps (driverDrive.ts WANDER_EDGE), and past which an
// object is off the road (driverObstacle.ts)
const PLAN_EDGE_M = 1.1, OFF_ROAD_M = 0.5;
const TYRE_R = 0.35, AHEAD_M = 14;
let failed = 0;

/** Prints one result line and counts a failure. */
function check(what, isOk, detail) {
  console.log((isOk ? 'ok   ' : 'FAIL ') + what + ' - ' + detail);
  if (!isOk) failed++;
}

/**
 * Whether a car set down on the road steps round one object.
 * @param line the racing line
 * @param place the line point (at), m off the road's middle (off) and the nose's turn (yaw)
 * @param object the object
 * @returns true when the rule steers it aside
 */
function stepsRound(line, place, object) {
  const point = line.pts[place.at], lat = place.off - point.off, heading = point.h;
  const car = { x: point.x - Math.sin(heading) * lat, y: point.y + Math.cos(heading) * lat,
    heading: heading + place.yaw, spec: { wid: 1.8 } };
  if (Math.hypot(object.x - car.x, object.y - car.y) > NEAR_M) return false;
  const wrap = (pos) => ((pos % line.n) + line.n) % line.n;
  return obstacleStep({ line, main: line, state: {}, traits: {} }, car, { obstacles: [object] },
    line, place.at, wrap, SPEED, 0.5, point.off, lat, line.hw - PLAN_EDGE_M, lat, 0.01) !== null;
}

/** The level's loose objects and lamp posts standing off the road, as the game lists them. */
function offRoadObjects(line) {
  const cones = createCones(), sub = L.LEVEL.subtrack;
  cones.reset();
  const loose = cones.list.filter((obj) => obj.kind !== 'banger' && obj.kind !== 'caravan');
  const posts = activeLamps().map((lamp) => ({ x: lamp.x, y: lamp.y, r: lamp.solid.r ?? 0.3,
    fixed: true }));
  return [...loose, ...posts].filter((obj) =>
    L.querySubtrack(sub, obj.x, obj.y).dist > line.hw + OFF_ROAD_M);
}

for (const levelId of LEVELS) {
  L.setLevel(levelId);
  L.clearWear();
  const line = racingLine(L.LEVEL), objects = offRoadObjects(line), widest = line.hw - PLAN_EDGE_M;
  let places = 0, wrong = 0, tyres = 0, missed = 0, posts = 0, missedPosts = 0;
  for (let at = 0; at < line.n; at += 2) {
    for (let off = -widest; off <= widest; off += ACROSS_M) {
      for (const yaw of YAWS) {
        places++;
        const near = objects.filter((obj) => Math.hypot(obj.x - line.pts[at].x,
          obj.y - line.pts[at].y) < NEAR_M + line.hw);
        wrong += near.filter((obj) => stepsRound(line, { at, off, yaw }, obj)).length;
      }
    }
    // a tyre lying on the line ahead, and a post at the road's edge beside the widest plan
    const there = line.pts[(at + Math.round(AHEAD_M / line.sp)) % line.n];
    tyres++;
    if (!stepsRound(line, { at, off: line.pts[at].off, yaw: 0 },
      { x: there.x, y: there.y, r: TYRE_R })) missed++;
    if (there.R < 400 || Math.abs(there.off - line.pts[at].off) > 0.3) continue;
    const edge = line.hw + OFF_ROAD_M + 0.1 - there.off;
    posts++;
    if (!stepsRound(line, { at, off: line.hw - 0.5, yaw: 0 }, { fixed: true, r: OBST_CLEAR,
      x: there.x - Math.sin(there.h) * edge, y: there.y + Math.cos(there.h) * edge })) missedPosts++;
  }
  check(levelId + ': nothing off the road is stepped round', wrong === 0,
    `${wrong} false in ${places} places, ${objects.length} objects off the road`);
  check(levelId + ': a tyre on the line ahead is', missed === 0, `${missed} missed of ${tyres}`);
  check(levelId + ': a post at the road\'s edge is', missedPosts === 0,
    `${missedPosts} missed of ${posts} straight places`);
}
console.log(failed ? `FAIL: ${failed}` : 'offroadobstaclecheck: all ok');
process.exit(failed ? 1 : 0);
