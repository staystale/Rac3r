// world/levels/sardinia.ts - SARDINIA (?sardinia, TODO 3c item 2: the third WRC stage, after the
// Col de Turini and Ouninpohja): Rally Italia Sardegna - narrow rough rocky gravel through scrub.
// The road is a grade-2 track near Pattada / Monte Lerno (OSM way 143209038), traced by
// tools/sardiniatrace.mjs with its real heights (venues/sardinia.ts), half scale, ~4.1 km, 6.5 m
// wide; laid like ouninpohja.ts (a run-up, the start line, the finish, a stop zone, one ghost
// segment) but with no drops beside it. The crests are the real heights' (59 m of rise in all).
// The rock is granite boulders kept 5 m off the road's edge, the scrub small cork oaks. WHAT IT
// IS MEANT TO FAIL YOU AT: a rough narrow road with rock close, over the real rises.
import { createSubtrack, ghostSegment } from '../subtrack.ts';
import { onTrack } from '../tyrewall.ts';
import { SURFACES } from '../surfaces.ts';
import { solidsFromProps } from '../barriers.ts';
import { hillClimbOf } from '../../highway/hillground.ts';
import { REACH } from '../../highway/gorge.ts';
import { SARDINIA_ROAD, SARDINIA_RISE } from './venues/sardinia.ts';
import { fitClimbRoad } from './climbcurves.ts';
import { wrcStageDressing } from './wrcdress.ts';
import { hillRoadOf, riseAlong, straightOn } from './spikes.ts';
import { spikeStones } from './spikesdress.ts';
import { scrubOf } from './sardiniadress.ts';
import type { Level, Prop } from '../types.ts';

// m: the road's width (a narrow Sardinian track, ASSUMED); the run-up and the stop zone; the margin
const SARDINIA_ROAD_M = 6.5, SARDINIA_RUNUP_M = 60, SARDINIA_STOP_M = 100, SARDINIA_MARGIN_M = 150;
// m the hillside is laid ahead of the furthest road distance asked about
const SARDINIA_LAY_AHEAD_M = 300;
/** The stage's name (a parody; the owner's register decides). */
export const SARDINIA_NAME = 'Sardinia Sardine';
/** The stage's length at half scale, m (the menu shows it before the stage is built). */
export const SARDINIA_KM_M = 4090;

/**
 * Builds OUNINPOHJA (on first use: world/load.ts buildLevel).
 * @returns the level
 */
export function buildSardinia(): Level {
  const { road, rises } = fitClimbRoad(SARDINIA_ROAD, SARDINIA_RISE);
  const count = road.length;
  const stop = straightOn(road[count - 1], road[count - 2], SARDINIA_STOP_M);
  const runUp = straightOn(road[0], road[1], SARDINIA_RUNUP_M).reverse();
  const pts = [...road, ...stop, ...runUp], ghostIdx = count + stop.length - 1;
  const sub = ghostSegment(createSubtrack(pts, SARDINIA_ROAD_M,
    [{ startDist: 0, endDist: 1e9, surface: SURFACES.gravel }], [], true, REACH), ghostIdx);
  const courseDists = sub.pts.slice(0, count).map((point) => point.dist);
  const finish = courseDists[count - 1], stopEnd = sub.pts[ghostIdx].dist;
  const roadX = pts.map((point) => point[0]), roadY = pts.map((point) => point[1]);
  const bounds = { x0: Math.min(...roadX) - SARDINIA_MARGIN_M, x1: Math.max(...roadX)
    + SARDINIA_MARGIN_M, y0: Math.min(...roadY) - SARDINIA_MARGIN_M, y1: Math.max(...roadY)
    + SARDINIA_MARGIN_M };
  const line = (dist: number) => {
    const pose = onTrack(sub, dist, 0, {});
    return { kind: 'chequered', x: pose.x, y: pose.y, len: 1.6, wid: SARDINIA_ROAD_M,
      rot: pose.rot };
  };
  const spawn = onTrack(sub, sub.totalDist - 6, 0, {});
  const baseRise = riseAlong(courseDists, stopEnd, rises);
  // (the crests are the real heights'; authored jump crests were tried and dropped: the demo driver
  // left the road after the second one and wedged in the scrub 27 m off)
  const rise = baseRise;
  const hillRoad = hillRoadOf(sub, stopEnd);
  const hill = hillClimbOf(hillRoad, rise, SARDINIA_LAY_AHEAD_M);
  // (no drops beside the road: scrub on a hillside - a drop beside the narrow road threw the demo
  // car 25 m down a cliff it could not climb back)
  // (a gravel or dirt stage: no painted lines, like the generated rally stages - stagegen.ts)
  sub.noLines = true;
  const stones = spikeStones(sub, stopEnd).filter((stone) => (stone.s || 0) < 0.9);
  // (the generated rally stages' own dressing: corners, start and finish, boards, service park)
  const dressing = wrcStageDressing(sub, 3301, finish, ghostIdx, 'desert');
  const props: Prop[] = [...scrubOf(sub, stopEnd),
    ...stones, ...dressing.props];
  return {
    id: 'sardinia', name: SARDINIA_NAME, base: SURFACES.dirt, subtrack: sub,
    bounds,
    firShare: 0, hour: 12,
    floor: Math.ceil(Math.max(-bounds.x0, bounds.x1, -bounds.y0, bounds.y1)),
    camber: { maxDeg: 0, refR: 60, crown: 0.03, edge: 5, sections: [] },
    climb: (dist: number, x: number, y: number, outM: number) => hill(dist > stopEnd
      ? dist - sub.totalDist : dist, x, y, outM),
    zones: [], bumps: [], covers: [], paint: [line(0), line(finish)], boards: [], seams: false,
    cones: dressing.cones, props, barriers: [], solids: solidsFromProps(props), lanes: [],
    stage: { finish },
    // (the shade's height from the road, no cliff looks: no road is ever "near" for droplooks.ts)
    roadRiseAt: () => null,
    spawn: { x: spawn.x, y: spawn.y, heading: spawn.rot },
  } as Level;
}
