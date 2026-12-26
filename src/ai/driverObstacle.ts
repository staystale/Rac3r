// ai/driverObstacle.ts: a circuit driver steps round a loose or standing obstacle in its way
// (cone, tyre, lamp post; on open ground a rock or a hill, read in its own frame - gateBlind.ts).
import { OBST_CLEAR } from "./line.ts";
import { OBJECT_MORE } from "./dodge.ts";
import { ownHit } from "./gateBlind.ts";
import { rockSpeed } from "./ownRead.ts";
import { carSurfMu } from "../physics/axlegrip.ts";
import type { ObstacleHit } from "./gateBlind.ts";
import type { AiCar, DriveCtx } from "./types.ts";
import type { Drv, AiPath } from "./driverCtx.ts";

/**
 * An obstacle off the road is not in the way - unless it is a standing post (a car off
 * the road steers round a lamp post too).
 * @param obstacle the obstacle
 * @param offCentre its m off the road's middle
 * @param edge m from the middle the road runs to
 * @returns true to pass it by
 */
const offRoadSkip = (obstacle: { fixed?: boolean }, offCentre: number, edge: number) =>
  !obstacle.fixed && Math.abs(offCentre) > edge;

/**
 * The target across the road that goes round the obstacle in the way, when there is room.
 * @param best the nearest obstacle in the way (oc: its place across the road there)
 * @param how the car's route-frame lateral and the room: where it plans to be, the target it has
 * @param how.myLat where it plans to be, m off the path
 * @param how.latLim the usual edge, m
 * @param how.onLine the line's m off the middle here
 * @returns the lateral to aim for, m off the path, or null for no room
 */
function aroundTarget(best: ObstacleHit, how: { myLat: number; latLim: number;
  onLine: number }): number | null {
  const clearance = best.r + OBST_CLEAR + 0.2;
  const cands = [best.oc + clearance, best.oc - clearance].filter(
      (cand) => Math.abs(how.onLine + cand) <= how.latLim).sort(
      (first, second) => Math.abs(first - how.myLat) - Math.abs(second - how.myLat));
  return cands.length ? cands[0] : null;
}

/**
 * The path point nearest an obstacle, looked for from the car's place to a little past it.
 * @param path the path
 * @param nearIdx the car's place on it
 * @param fwd m the obstacle is ahead of the car
 * @param obstacle the obstacle (x, y)
 * @returns the path index
 */
function closestAhead(path: AiPath, nearIdx: number, fwd: number,
  obstacle: { x: number; y: number }): number {
  const pts = path.pts, last = Math.min(path.n - 1, nearIdx + Math.ceil(fwd / path.sp) + 4);
  let best = nearIdx, bestD2 = Infinity;
  for (let pos = nearIdx; pos <= last; pos++) {
    const dist2 = (pts[pos].x - obstacle.x) ** 2 + (pts[pos].y - obstacle.y) ** 2;
    if (dist2 < bestD2) {
      bestD2 = dist2;
      best = pos;
    }
  }
  return best;
}

/**
 * The nearest obstacle in a car's way, in the road's frame (a car on its line) or in its own (a
 * driver running its own line to a gate).
 * @param drv the driver
 * @param car the car
 * @param read what it reads: obstacles, the path and where it plans to be
 * @param read.list the obstacles near
 * @param read.path its path
 * @param read.nearIdx its place on the path
 * @param read.idx wraps a path index
 * @param read.reach m ahead it sees
 * @param read.onLine the line's m off the middle here
 * @param read.myLat where it plans to be, m off the path
 * @returns the nearest in the way, or null
 */
function nearestInWay(drv: Drv, car: AiCar, read: { list: NonNullable<DriveCtx['obstacles']>;
  path: AiPath; nearIdx: number; idx: (pos: number) => number; reach: number; onLine: number;
  myLat: number }): ObstacleHit | null {
  const { line, main, state } = drv, { path, onLine } = read, pts = path.pts;
  const cosH = Math.cos(car.heading), sinH = Math.sin(car.heading);
  let best: ObstacleHit | null = null;
  for (const obstacle of read.list) {
    const relX = obstacle.x - car.x, relY = obstacle.y - car.y, fwd = relX * cosH + relY * sinH;
    if (fwd < 2 || fwd > read.reach) continue;
    const lat = -relX * sinH + relY * cosH;
    if (Math.abs(lat) > 8) continue;
    if (state.ownShape) {
      const pos = closestAhead(path, read.nearIdx, fwd, obstacle);
      const across = (obstacle.x - pts[pos].x) * -Math.sin(pts[pos].h)
        + (obstacle.y - pts[pos].y) * Math.cos(pts[pos].h);
      best = ownHit(best, { f: fwd, oc: across, lat, r: obstacle.r, pos,
        ground: (obstacle as { ground?: boolean }).ground },
        car.spec.wid / 2 + OBST_CLEAR);
      continue;
    }
    const pathPt = pts[read.idx(read.nearIdx + Math.round(fwd / path.sp))];
    const obstLat = (obstacle.x - pathPt.x) * -Math.sin(pathPt.h)
      + (obstacle.y - pathPt.y) * Math.cos(pathPt.h);
    // off the road: not in the way (a standing post is, to a car off the road too). Its place across
    // the road is read from where the line is beside IT: at a corner's exit the line crosses the
    // road, and read from the line beside the car a tyre wall past the edge was on the road
    const lineThere = path === main ? pathPt.off ?? onLine : 0;
    if (offRoadSkip(obstacle, lineThere + obstLat, path === main ? line.hw + 0.5 : 6)) continue;
    const inWay = Math.abs(obstLat - read.myLat) < obstacle.r + OBST_CLEAR;
    if (inWay && (!best || fwd < best.f)) best = { f: fwd, oc: obstLat, lat, r: obstacle.r };
  }
  return best;
}

/** Steps round a loose obstacle (cone, tyre) in the way; the dodge target, or null. */
export function obstacleStep(drv: Drv, car: AiCar, ctx: DriveCtx, path: AiPath, nearIdx: number,
    idx: (pos: number) => number, speed: number, prec: number, lineOff: number,
    myLat: number, latLim: number, latT: number, dt: number) {
  const { main, state } = drv;
  const onLine = path === main ? lineOff : 0;
  // ---- OBSTACLES (requirement: AI need to see tyres and cones as obstacles — although optional
  // ones haha — but try and avoid them on rally stages / tracks): ctx.obstacles = loose objects
  // near this car ({ x, y, r }, main.ts). One in my path ahead, on the road ->
  // step round it on the side with room; no room -> drive through (optional). Cars come first:
  // only when no car is in the way. A more
  // precise driver sees it further ahead.
  if (!ctx.obstacles) return null;
  const reach = 6 + speed * (0.6 + 0.6 * prec + OBJECT_MORE);
  const best = nearestInWay(drv, car, { list: ctx.obstacles, path, nearIdx, idx, reach, onLine,
    myLat });
  if (!best) return null;
  // (a driver running its own line to a gate: its line will be elsewhere at the obstacle than
  // where it aims now - ai/gateBlind.ts)
  const own = state.ownShape, shift = own && best.pos !== undefined
    ? own.nudgeAt(best.pos) - own.here : 0;
  const target = aroundTarget(best, { myLat: myLat + shift, latLim, onLine });
  // (and it holds to the speed it can swerve or stop from, after its reaction: ai/ownRead.ts)
  if (own && !best.ground) {
    const aside = target === null ? null : Math.abs(target - (myLat + shift));
    const rock = rockSpeed(best, aside, { car, traits: drv.traits, grip: carSurfMu(car) });
    own.readCap = Math.min(own.readCap ?? Infinity, rock);
  }
  if (target === null) return null;
  state.obst = (state.obst || 0) + dt;
  return target - latT - shift;
}
