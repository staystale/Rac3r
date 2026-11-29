// world/levels/shelsley.ts - SHELSLEY SQUALLS (?shelsley; Shelsley Walsh, the name approved by the
// owner 11-22), the English hill climb for Story's early rungs (owner 11-23: "popular ones you can
// throw a cheap car round and come back to later in another class"): the real course traced
// (venues/shelsley.ts, tools/shelsleytrace.mjs) at FULL SIZE - 912 m, 103 m up (the event's
// 1,000 yards and 100 m), a mean 11 %, steepest ~20 % over 100 m in the height data. Its corners:
// a left at ~100 m, a left at ~250 m, then THE S at ~500-620 m - a hard braking left (the only
// braking point) into an uphill right - and the straight to the finish. Tarmac, the road
// SHELSLEY_ROAD_M wide (the real 3.7-5 m roughly doubled: room for one car, tight), point to point
// as Spikes Peak's (world/levels/spikes.ts: its run-up, start line, finish, stop zone, the ground
// rising with the road, the hillside laid from it), solo against the clock with ghosts, under
// HILL CLIMBS. A WOODED VALLEY: trees both sides thinning from the road, bales on each corner's
// outside, spectators at the S (world/levels/shelsleydress.ts); grass off the road. What the
// player is meant to fail at: carrying speed up a steep, narrow, tree-lined lane, and braking for
// the S. North up.
import { createSubtrack, ghostSegment } from '../subtrack.ts';
import { onTrack, querySubtrack } from '../tyrewall.ts';
import { SURFACES } from '../surfaces.ts';
import { solidsFromProps } from '../barriers.ts';
import { hillClimbOf } from '../../highway/hillground.ts';
import { SHELSLEY_RISE, SHELSLEY_ROAD } from './venues/shelsley.ts';
import { CLIMB_ENDS_M, hillRoadOf, riseAlong, straightOn } from './spikes.ts';
import { FIX } from '../../core/fixes.ts';
import { fitClimbRoad } from './climbcurves.ts';
import { shelsleyEdges, shelsleyFarWoods, shelsleyTrees } from './shelsleydress.ts';
import type { Level, Point, Prop, Subtrack } from '../types.ts';

// m: the road's width (a number change: the owner judges it on the phone); the ground's margin
// round the road
const SHELSLEY_ROAD_M = 7.5, SHELSLEY_MARGIN_M = 120;
// m: the run-up and the stop zone, out of sight past the start and the finish
const SHELSLEY_OUT_OF_SIGHT_M = 250;
// m the hillside is laid ahead of the furthest road distance asked about (Spikes Peak's)
const SHELSLEY_LAY_AHEAD_M = 300;

/**
 * The valley's trees along the run-up too, and the woods across the rest of
 * the map.
 * @param sub the road
 * @param ghostIdx the stop zone's last point (the run-up starts at the next)
 * @param bounds the map's box
 * @returns the trees
 */
function shelsleyWoodsOut(sub: Subtrack, ghostIdx: number,
  bounds: { x0: number; x1: number; y0: number; y1: number }): Prop[] {
  return [...shelsleyTrees(sub, sub.totalDist, sub.pts[ghostIdx + 1].dist, 0x5e16),
    ...shelsleyFarWoods(sub, bounds)];
}

/**
 * ?climbends: the far woods' box - the map's as it was with the ends SHELSLEY_OUT_OF_SIGHT_M
 * long (the band of trees along the road runs on along the longer ends: shelsleyTrees); the whole
 * map's box filled 10 m apart would multiply the trees several times over (9500 now).
 * @param road the course's points
 * @param bounds the map's box
 * @returns the box
 */
function woodsBoundsOf(road: Point[], bounds: { x0: number; x1: number; y0: number; y1: number }) {
  if (!FIX.climbends) return bounds;
  const count = road.length, pts = [...road,
    ...straightOn(road[count - 1], road[count - 2], SHELSLEY_OUT_OF_SIGHT_M),
    ...straightOn(road[0], road[1], SHELSLEY_OUT_OF_SIGHT_M)];
  const allX = pts.map((point) => point[0]), allY = pts.map((point) => point[1]);
  return { x0: Math.min(...allX) - SHELSLEY_MARGIN_M, x1: Math.max(...allX) + SHELSLEY_MARGIN_M,
    y0: Math.min(...allY) - SHELSLEY_MARGIN_M, y1: Math.max(...allY) + SHELSLEY_MARGIN_M };
}

/** A wooded English hill climb's own data (Shelsley's, Prescot's: world/levels/prescot.ts). */
export interface WoodedClimb {
  id: string;
  name: string;
  // the traced road (game m) and its rise above the start at each point
  road: Point[];
  rises: number[];
  // the spectators' places (shelsleydress.ts shelsleyEdges; Shelsley's own when left out)
  crowds?: [number, number, number, number][];
}

/**
 * Builds SHELSLEY SQUALLS (on first use: world/load.ts buildLevel).
 * @returns the level
 */
export function buildShelsley(): Level {
  return buildWoodedClimb({ id: 'shelsley-squalls', name: 'Shelsley Squalls', road: SHELSLEY_ROAD,
    rises: SHELSLEY_RISE });
}

/**
 * Builds a wooded English hill climb from its traced road: the run-up, the start and finish
 * lines, the stop zone, the ground rising with the road, the valley's trees, bales and crowds.
 * @param climb the climb's own data
 * @returns the level
 */
export function buildWoodedClimb(climb: WoodedClimb): Level {
  // (the road fitted as curves from the trace - world/levels/climbcurves.ts)
  const { road, rises } = fitClimbRoad(climb.road, climb.rises);
  const count = road.length;
  const endsM = FIX.climbends ? CLIMB_ENDS_M : SHELSLEY_OUT_OF_SIGHT_M;
  const stop = straightOn(road[count - 1], road[count - 2], endsM);
  // (the run-up ends one point before the start line: the closing segment is the last real one)
  const runUp = straightOn(road[0], road[1], endsM).reverse();
  const pts = [...road, ...stop, ...runUp], ghostIdx = count + stop.length - 1;
  const sub = ghostSegment(createSubtrack(pts, SHELSLEY_ROAD_M,
    [{ startDist: 0, endDist: 1e9, surface: SURFACES.tarmac }], [], true), ghostIdx);
  const courseDists = sub.pts.slice(0, count).map((point) => point.dist);
  const finish = courseDists[count - 1], stopEnd = sub.pts[ghostIdx].dist;
  const roadX = pts.map((point) => point[0]), roadY = pts.map((point) => point[1]);
  const bounds = { x0: Math.min(...roadX) - SHELSLEY_MARGIN_M,
    x1: Math.max(...roadX) + SHELSLEY_MARGIN_M,
    y0: Math.min(...roadY) - SHELSLEY_MARGIN_M, y1: Math.max(...roadY) + SHELSLEY_MARGIN_M };
  const line = (dist: number) => {
    const pose = onTrack(sub, dist, 0, {});
    return { kind: 'chequered', x: pose.x, y: pose.y, len: 1.6, wid: SHELSLEY_ROAD_M,
      rot: pose.rot };
  };
  const spawn = onTrack(sub, sub.totalDist - 6, 0, {});
  const hill = hillClimbOf(hillRoadOf(sub, stopEnd), riseAlong(courseDists, stopEnd, rises),
    SHELSLEY_LAY_AHEAD_M);
  const rise = riseAlong(courseDists, stopEnd, rises);
  const trees = [...shelsleyTrees(sub, stopEnd), ...shelsleyWoodsOut(sub, ghostIdx,
    woodsBoundsOf(road, bounds))];
  const { bales, crowds } = shelsleyEdges(sub, finish, climb.crowds);
  const props = [...trees, ...crowds];
  // (the climb's shade and the drop looks read the nearest road's height: render/glshade.ts)
  const roadRiseAt = (x: number, y: number) => {
    const hit = querySubtrack(sub, x, y);
    if (!Number.isFinite(hit.dist)) return null;
    const dist = hit.trackDist > stopEnd ? hit.trackDist - sub.totalDist : hit.trackDist;
    return { rise: rise(dist), outM: hit.dist - SHELSLEY_ROAD_M / 2 };
  };
  return {
    id: climb.id, name: climb.name,
    // (its bests and ghosts by direction: one run, up - game/ghostrun.ts)
    ghostDir: 'up',
    base: SURFACES.grass,
    subtrack: sub, bounds,
    floor: Math.ceil(Math.max(-bounds.x0, bounds.x1, -bounds.y0, bounds.y1)),
    camber: { maxDeg: 0, refR: 60, crown: 0.03, edge: 5, sections: [] },
    climb: (dist: number, x: number, y: number, outM: number) => hill(dist > stopEnd
      ? dist - sub.totalDist : dist, x, y, outM),
    zones: [], bumps: [], covers: [], paint: [line(0), line(finish)], boards: [], seams: false,
    cones: bales, props, barriers: [], solids: solidsFromProps(trees),
    lanes: [],
    stage: { finish }, roadRiseAt,
    spawn: { x: spawn.x, y: spawn.y, heading: spawn.rot },
  } as Level;
}
