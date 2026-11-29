// world/levels/spikes.ts - SPIKES PEAK, THE HILL CLIMB (owner 11-22: its own track type, a single
// real road like Pikes Peak - the full true course at half scale, real grades, one run up; the name
// SPIKES PEAK). The road: the real course traced (venues/spikes.ts, tools/spikestrace.mjs), 9.99
// km, 718 m up, 23 hairpins as tight as the real ones (5.1-14.9 m). ROUND 2: the road
// and its climb - tarmac, point to point as a rally stage (a run-up, the start line, the finish at
// the summit, a stop zone, the loop closed by one ghost segment: world/subtrack.ts ghostSegment),
// the ground rising with it and the hillside between its legs blended (highway/hillground.ts).
// Next rounds: the dressing (drops, armco at the worst corners, rocks and trees by height, the
// start gantry and the summit), the AI, the menu.
// WHAT IT IS MEANT TO FAIL YOU AT: the tight hairpins on a steep road, the drops at their outside.
import { createSubtrack, ghostSegment } from '../subtrack.ts';
import { onTrack, querySubtrack } from '../tyrewall.ts';
import { SURFACES } from '../surfaces.ts';
import { hillClimbOf, hillRoadsideOf } from '../../highway/hillground.ts';
import { REACH } from '../../highway/gorge.ts';
import { STEP } from '../../highway/presets.ts';
import { SPIKES5_ROAD, SPIKES5_RISE } from './venues/spikes5.ts';
import { looseStones, spikeDropPosts, spikeStones, spikeRocks } from './spikesdress.ts';
import { fitClimbRoad } from './climbcurves.ts';
import { boxRound, clearOfLanes, climbEnds } from './climbends.ts';
import type { Level, Point } from '../types.ts';

// m: the road's width (the twisty road's two 3.5 m lanes and 0.6 m shoulders:
// highway/presets.ts); the run-up to the start line and the stop zone past the summit (the
// generated stages' 60 m: stagegen.ts placeStopZone); the ground's margin round the road
const SPIKES_ROAD_M = 8.2, SPIKES_RUNUP_M = 60, SPIKES_STOP_M = 60, SPIKES_MARGIN_M = 150;
// m the hillside is laid ahead of the furthest road distance the ground is asked about (laying the
// whole 10 km at once is seconds of work: highway/hillground.ts)
const SPIKES_LAY_AHEAD_M = 300;
// m: no drop where another part of the road comes this near - the drop reaches
// ~36 m past the edge and eases back up before the lookup's REACH (50 m), so REACH + half the road
// + a margin; the endless road's 120 m (hillground.ts DROP_CLEAR_M) left drops only on the first
// 2.3 km here, every switchback within 120 m of another
const SPIKES_DROP_CLEAR_M = 60;
// ?climbends - m: every hill climb's run-up and stop zone (owner 11-29: "Extend further"): a car
// braking from 200 km/h stops in ~150 m and one coasting on runs ~300-500 m; at 1.5 km the road's
// end is ~30 s of driving on at 180 km/h past the finish (or back from the start) - out of reach
// in normal play
export const CLIMB_ENDS_M = 1500;
// m past the road's edge the new road's verge is cleared of stones (?climbends)
const SPIKES_VERGE_M = 5;
// m between the points the run-up and the stop zone are laid with (the road's own spacing)
const SPIKES_PT_M = 2;
/**
 * Points straight on from an end of the road, every SPIKES_PT_M.
 * @param from the end point
 * @param toward the point before it (the heading runs from this to `from`)
 * @param lengthM how far, m
 * @returns the points, nearest first
 */
export function straightOn(from: Point, toward: Point, lengthM: number): Point[] {
  const heading = Math.atan2(from[1] - toward[1], from[0] - toward[0]), out: Point[] = [];
  for (let along = SPIKES_PT_M; along <= lengthM; along += SPIKES_PT_M)
    out.push([from[0] + Math.cos(heading) * along, from[1] + Math.sin(heading) * along]);
  return out;
}

/**
 * The road's rise at a road distance: the course's own (along it), the summit's on
 * the stop zone, the start's on the run-up.
 * @param courseDists each course point's road distance, m
 * @param stopEnd the stop zone's end, m
 * @param rises the course's rise at each of its points, m
 * @returns m above the start at a road distance
 */
export function riseAlong(courseDists: number[], stopEnd: number, rises: number[]):
  (dist: number) => number {
  const last = courseDists.length - 1, courseEnd = courseDists[last];
  return (dist) => {
    if (!(dist > 0) || dist > stopEnd) return 0;
    if (dist >= courseEnd) return rises[last];
    // (the pair either side: a binary search - the points are closer in the curves; a guess by
    // index walked from there cost the drops' looks 5-12 ms a shade chunk)
    let low = 0, high = last - 1;
    while (low < high) {
      const mid = (low + high + 1) >> 1;
      if (courseDists[mid] <= dist) low = mid; else high = mid - 1;
    }
    const i = low;
    const span = courseDists[i + 1] - courseDists[i] || 1, share = (dist - courseDists[i]) / span;
    return rises[i] + (rises[i + 1] - rises[i]) * share;
  };
}

/**
 * The road as the hillside reads it (highway/hillground.ts HillRoad): STEP m apart, the course
 * and the stop zone.
 * @param sub the road
 * @param stopEnd the stop zone's end, m
 * @returns its points
 */
export function hillRoadOf(sub: ReturnType<typeof createSubtrack>, stopEnd: number) {
  const pts: { x: number; y: number; s: number }[] = [];
  for (let dist = 0; dist <= stopEnd; dist += STEP) {
    const pose = onTrack(sub, dist, 0, {});
    pts.push({ x: pose.x, y: pose.y, s: dist });
  }
  return { _hw: { pts } };
}

/**
 * Builds SPIKES PEAK (on first use: world/load.ts buildLevel).
 * @returns the level
 */
export function buildSpikes(): Level {
  // (the ~5 km course - three real stretches joined by sweepers: venues/spikes5.ts - fitted as
  // curves from the trace: world/levels/climbcurves.ts)
  const { road, rises } = fitClimbRoad(SPIKES5_ROAD, SPIKES5_RISE);
  const count = road.length;
  const oldStop = straightOn(road[count - 1], road[count - 2], SPIKES_STOP_M);
  // (the run-up ends one point before the start line: the closing segment is the last real one)
  const oldRunUp = straightOn(road[0], road[1], SPIKES_RUNUP_M).reverse();
  // (the map - its box and stones - from the road with its old ends; ?climbends runs the drivable
  // road on inside it: climbends.ts)
  const mapPts = [...road, ...oldStop, ...oldRunUp], oldGhostIdx = count + oldStop.length - 1;
  const bounds = boxRound(mapPts, SPIKES_MARGIN_M);
  const { stop, runUp, lanes } = climbEnds(road, oldStop, oldRunUp, bounds, CLIMB_ENDS_M);
  const pts = [...road, ...stop, ...runUp], ghostIdx = count + stop.length - 1;
  // (the road's lookup reaching REACH, as the endless road's - the drop eases back up before it
  // ends; at the 18 m default it stepped back to the hillside there)
  const roadOf = (points: Point[], ghostAt: number) => ghostSegment(createSubtrack(points,
    SPIKES_ROAD_M, [{ startDist: 0, endDist: 1e9, surface: SURFACES.tarmac }], [], true, REACH),
  ghostAt);
  const sub = roadOf(pts, ghostIdx), mapSub = lanes.length ? roadOf(mapPts, oldGhostIdx) : sub;
  const courseDists = sub.pts.slice(0, count).map((point) => point.dist);
  const finish = courseDists[count - 1], stopEnd = sub.pts[ghostIdx].dist;
  const line = (dist: number) => {
    const pose = onTrack(sub, dist, 0, {});
    return { kind: 'chequered', x: pose.x, y: pose.y, len: 1.6, wid: SPIKES_ROAD_M,
      rot: pose.rot };
  };
  const spawn = onTrack(sub, sub.totalDist - 6, 0, {});
  // (the run-up's road distances run on past the ghost to the loop's end: read as before the
  // start - its rise none, and the hillside not laid out to them)
  const hillRoad = hillRoadOf(sub, stopEnd);
  const hill = hillClimbOf(hillRoad, riseAlong(courseDists, stopEnd, rises), SPIKES_LAY_AHEAD_M);
  // (the kept drop code - past the verge on a bend's outside the ground falls away DROP_M, where
  // no other part of the road comes near: highway/hillground.ts)
  const drop = hillRoadsideOf(hillRoad, SPIKES_DROP_CLEAR_M);
  // (the two-way road's centre line, as the highway's twisty road: render/road.ts)
  sub.laneDash = [0];
  const props = clearOfLanes(spikeStones(mapSub, mapSub.pts[oldGhostIdx].dist), lanes,
    SPIKES_ROAD_M / 2 + SPIKES_VERGE_M);
  // (posts and boulders along the drops' edges - spikesdress.ts)
  const marks = spikeDropPosts(sub, finish, (dist, offset) => drop(dist > stopEnd
    ? dist - sub.totalDist : dist, offset, sub.width / 2));
  props.push(...marks.boulders);
  const rise = riseAlong(courseDists, stopEnd, rises);
  // (the drops' looks: the nearest road's height and how far past its edge - render/droplooks.ts)
  const roadRiseAt = (x: number, y: number) => {
    const hit = querySubtrack(sub, x, y);
    if (!Number.isFinite(hit.dist)) return null;
    const dist = hit.trackDist > stopEnd ? hit.trackDist - sub.totalDist : hit.trackDist;
    return { rise: rise(dist), outM: hit.dist - SPIKES_ROAD_M / 2 };
  };
  return {
    id: 'spikes-peak', name: 'Spikes Peak',
    // (its bests and ghosts by direction: one run, up - game/ghostrun.ts)
    ghostDir: 'up',
    base: SURFACES.gravel,                    // the mountain's broken rock
    subtrack: sub, bounds,
    floor: Math.ceil(Math.max(-bounds.x0, bounds.x1, -bounds.y0, bounds.y1)),
    camber: { maxDeg: 0, refR: 60, crown: 0.03, edge: 5, sections: [] },
    climb: (dist: number, x: number, y: number, outM: number) => hill(dist > stopEnd
      ? dist - sub.totalDist : dist, x, y, outM),
    zones: [], bumps: [], covers: [], paint: [line(0), line(finish)], boards: [], seams: false,
    // (the scenery stones and the drops' boulders loose stones - shoved when hit, as
    // the movable stones - in place of rock props a car drove through)
    cones: [...spikeRocks(sub, finish), ...marks.posts,
      ...looseStones(props)],
    props: props.filter((prop) => prop.kind !== 'rock'),
    barriers: [], solids: [],
    lanes: [],
    stage: { finish }, roadRiseAt,
    roadside: (dist: number, offset: number, halfWidth: number) => drop(dist > stopEnd
      ? dist - sub.totalDist : dist, offset, halfWidth),
    spawn: { x: spawn.x, y: spawn.y, heading: spawn.rot },
  } as Level;
}
