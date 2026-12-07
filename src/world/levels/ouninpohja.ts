// world/levels/ouninpohja.ts - OUNINPOHJA (?ouninpohja, TODO 3c item 2: the second famous WRC
// stage, after the Col de Turini): the Rally Finland classic - fast flowing gravel through forest
// and blind crests that launch the cars. The road is Ouninpohjantie (OSM), traced by
// tools/ouninpohjatrace.mjs with its real heights (venues/ouninpohja.ts), half scale, the middle
// 4.0 km of its 6.6 km (CUT_FROM_M); laid like turini.ts / spikes.ts (a run-up, the start line,
// the finish, a stop zone, the loop closed by one ghost segment). The jumps are AUTHORED crests
// added to the rise (ouninpohjadress.ts): symmetric humps on straight stretches, a gentle one
// first, the landing slope the take-off slope, spectators at each, the clear zone round the
// landing; the biggest has the yellow house by it. WHAT IT IS MEANT TO FAIL YOU AT: carrying
// speed over blind crests and landing late for the corner.
import { createSubtrack, ghostSegment } from '../subtrack.ts';
import { onTrack, querySubtrack } from '../tyrewall.ts';
import { SURFACES } from '../surfaces.ts';
import { solidsFromProps } from '../barriers.ts';
import { hillClimbOf, hillRoadsideOf } from '../../highway/hillground.ts';
import { REACH } from '../../highway/gorge.ts';
import { OUNINPOHJA_ROAD, OUNINPOHJA_RISE } from './venues/ouninpohja.ts';
import { fitClimbRoad } from './climbcurves.ts';
import { hillRoadOf, riseAlong, straightOn } from './spikes.ts';
import { spikeStones } from './spikesdress.ts';
import { forestOf, jumpFans, jumpRise, placeJumps } from './ouninpohjadress.ts';
import type { Level, Prop } from '../types.ts';

// m: the road's width (a Finnish gravel road, ASSUMED); the run-up and the stop zone; the margin
const OUNIN_ROAD_M = 7, OUNIN_RUNUP_M = 60, OUNIN_STOP_M = 100, OUNIN_MARGIN_M = 150;
// m of the traced road (game m, from its start) the stage runs between, and the traced points'
// spacing; m the hillside is laid ahead; m no drop where another part of the road comes this near
const CUT_FROM_M = 1550, CUT_TO_M = 5550, POINT_M = 2;
const OUNIN_LAY_AHEAD_M = 300, OUNIN_DROP_CLEAR_M = 60;
/** The stage's name (a parody; the owner's register decides). */
export const OUNIN_NAME = 'Ouninpoohja';
/** The stage's length at half scale, m (the menu shows it before the stage is built). */
export const OUNIN_KM_M = 4000;

/**
 * Builds OUNINPOHJA (on first use: world/load.ts buildLevel).
 * @returns the level
 */
export function buildOuninpohja(): Level {
  // (the CUT: the famous middle of the road, the full 6.6 km ran 6.7 min under the demo driver)
  const first = CUT_FROM_M / POINT_M, last = CUT_TO_M / POINT_M;
  const lift = OUNINPOHJA_RISE[first];
  const { road, rises } = fitClimbRoad(OUNINPOHJA_ROAD.slice(first, last + 1),
    OUNINPOHJA_RISE.slice(first, last + 1).map((rise) => rise - lift));
  const count = road.length;
  const stop = straightOn(road[count - 1], road[count - 2], OUNIN_STOP_M);
  const runUp = straightOn(road[0], road[1], OUNIN_RUNUP_M).reverse();
  const pts = [...road, ...stop, ...runUp], ghostIdx = count + stop.length - 1;
  const sub = ghostSegment(createSubtrack(pts, OUNIN_ROAD_M,
    [{ startDist: 0, endDist: 1e9, surface: SURFACES.gravel }], [], true, REACH), ghostIdx);
  const courseDists = sub.pts.slice(0, count).map((point) => point.dist);
  const finish = courseDists[count - 1], stopEnd = sub.pts[ghostIdx].dist;
  const roadX = pts.map((point) => point[0]), roadY = pts.map((point) => point[1]);
  const bounds = { x0: Math.min(...roadX) - OUNIN_MARGIN_M, x1: Math.max(...roadX)
    + OUNIN_MARGIN_M, y0: Math.min(...roadY) - OUNIN_MARGIN_M, y1: Math.max(...roadY)
    + OUNIN_MARGIN_M };
  const line = (dist: number) => {
    const pose = onTrack(sub, dist, 0, {});
    return { kind: 'chequered', x: pose.x, y: pose.y, len: 1.6, wid: OUNIN_ROAD_M, rot: pose.rot };
  };
  const spawn = onTrack(sub, sub.totalDist - 6, 0, {});
  const jumps = placeJumps(sub, finish);
  const baseRise = riseAlong(courseDists, stopEnd, rises);
  const rise = (dist: number) => baseRise(dist) + jumpRise(jumps, dist);
  const hillRoad = hillRoadOf(sub, stopEnd);
  const hill = hillClimbOf(hillRoad, rise, OUNIN_LAY_AHEAD_M);
  const drop = hillRoadsideOf(hillRoad, OUNIN_DROP_CLEAR_M);
  const dropAt = (dist: number, offset: number) => drop(dist > stopEnd ? dist - sub.totalDist
    : dist, offset, sub.width / 2);
  sub.laneDash = [0];
  const gantry = (dist: number) => {
    const pose = onTrack(sub, dist, 0, {});
    return { kind: 'gantry', x: pose.x, y: pose.y, wid: OUNIN_ROAD_M + 8, rot: pose.rot
      + Math.PI / 2 } as Prop;
  };
  const stones = spikeStones(sub, stopEnd).filter((stone) => (stone.s || 0) < 0.9);
  const props: Prop[] = [...forestOf(sub, stopEnd, jumps), ...jumpFans(sub, jumps),
    ...stones, gantry(2), gantry(finish)];
  const roadRiseAt = (x: number, y: number) => {
    const hit = querySubtrack(sub, x, y);
    if (!Number.isFinite(hit.dist)) return null;
    const dist = hit.trackDist > stopEnd ? hit.trackDist - sub.totalDist : hit.trackDist;
    return { rise: rise(dist), outM: hit.dist - OUNIN_ROAD_M / 2 };
  };
  return {
    id: 'ouninpohja', name: OUNIN_NAME, ghostDir: 'up', base: SURFACES.grass, subtrack: sub, bounds,
    firShare: 0.55, hour: 13,
    floor: Math.ceil(Math.max(-bounds.x0, bounds.x1, -bounds.y0, bounds.y1)),
    camber: { maxDeg: 0, refR: 60, crown: 0.03, edge: 5, sections: [] },
    climb: (dist: number, x: number, y: number, outM: number) => hill(dist > stopEnd
      ? dist - sub.totalDist : dist, x, y, outM),
    zones: [], bumps: [], covers: [], paint: [line(0), line(finish)], boards: [], seams: false,
    cones: [], props, barriers: [], solids: solidsFromProps(props), lanes: [],
    stage: { finish }, roadRiseAt, roadside: dropAt,
    spawn: { x: spawn.x, y: spawn.y, heading: spawn.rot },
  } as Level;
}
