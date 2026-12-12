// world/levels/safari.ts - SAFARI (?safari, TODO 3c item 2: the fourth WRC stage, after the Col de
// Turini, Ouninpohja and Sardinia): the Safari Rally's Kenya - fast rough red-earth road across
// open savannah, dust, flat-topped acacias, a water splash or two. The road is the track
// "Sandharvest kedong" near Naivasha (OSM way 815172853, ASSUMED to be near the rally's Kedong
// stage), traced by tools/safaritrace.mjs with its SRTM heights (venues/safari.ts), half scale,
// 3.9 km, 7.5 m wide; laid like sardinia.ts (a run-up, the start, the finish, a stop zone, one
// ghost segment), dressed as the generated rally stages are (world/levels/wrcdress.ts), no
// painted lines on the earth, no drops, the fair rules on. WHAT IT IS MEANT TO FAIL YOU AT: a
// fast loose road with dust, rocks and water across it.
import { createSubtrack, ghostSegment } from '../subtrack.ts';
import { onTrack } from '../tyrewall.ts';
import { SURFACES } from '../surfaces.ts';
import { solidsFromProps } from '../barriers.ts';
import { hillClimbOf } from '../../highway/hillground.ts';
import { REACH } from '../../highway/gorge.ts';
import { SAFARI_ROAD, SAFARI_RISE } from './venues/safari.ts';
import { fitClimbRoad } from './climbcurves.ts';
import { wrcStageDressing } from './wrcdress.ts';
import { hillRoadOf, riseAlong, straightOn } from './spikes.ts';
import { spikeStones } from './spikesdress.ts';
import { savannahOf, splashesOf } from './safaridress.ts';
import type { Level, Prop } from '../types.ts';

// m: the road's width (a wide Kenyan road, ASSUMED); the run-up and the stop zone; the margin
const SAFARI_ROAD_M = 7.5, SAFARI_RUNUP_M = 60, SAFARI_STOP_M = 100, SAFARI_MARGIN_M = 150;
// m the hillside is laid ahead of the furthest road distance asked about
const SAFARI_LAY_AHEAD_M = 300;
/** The stage's name (a parody; the owner's register decides). */
export const SAFARI_NAME = 'Safari Sapphire';
/** The stage's length at half scale, m (the menu shows it before the stage is built). */
export const SAFARI_KM_M = 3900;

/**
 * Builds SAFARI (on first use: world/load.ts buildLevel).
 * @returns the level
 */
export function buildSafari(): Level {
  const { road, rises } = fitClimbRoad(SAFARI_ROAD, SAFARI_RISE);
  const count = road.length;
  const stop = straightOn(road[count - 1], road[count - 2], SAFARI_STOP_M);
  const runUp = straightOn(road[0], road[1], SAFARI_RUNUP_M).reverse();
  const pts = [...road, ...stop, ...runUp], ghostIdx = count + stop.length - 1;
  const sub = ghostSegment(createSubtrack(pts, SAFARI_ROAD_M,
    [{ startDist: 0, endDist: 1e9, surface: SURFACES.gravel }], [], true, REACH), ghostIdx);
  const courseDists = sub.pts.slice(0, count).map((point) => point.dist);
  const finish = courseDists[count - 1], stopEnd = sub.pts[ghostIdx].dist;
  const roadX = pts.map((point) => point[0]), roadY = pts.map((point) => point[1]);
  const bounds = { x0: Math.min(...roadX) - SAFARI_MARGIN_M, x1: Math.max(...roadX)
    + SAFARI_MARGIN_M, y0: Math.min(...roadY) - SAFARI_MARGIN_M, y1: Math.max(...roadY)
    + SAFARI_MARGIN_M };
  const line = (dist: number) => {
    const pose = onTrack(sub, dist, 0, {});
    return { kind: 'chequered', x: pose.x, y: pose.y, len: 1.6, wid: SAFARI_ROAD_M,
      rot: pose.rot };
  };
  const spawn = onTrack(sub, sub.totalDist - 6, 0, {});
  const baseRise = riseAlong(courseDists, stopEnd, rises);
  // (the crests are the real heights'; authored jump crests were tried and dropped: the demo driver
  // left the road after the second one and wedged in the scrub 27 m off)
  const rise = baseRise;
  const hillRoad = hillRoadOf(sub, stopEnd);
  const hill = hillClimbOf(hillRoad, rise, SAFARI_LAY_AHEAD_M);
  // (no drops beside the road: scrub on a hillside - a drop beside the narrow road threw the demo
  // car 25 m down a cliff it could not climb back)
  // (a gravel or dirt stage: no painted lines, like the generated rally stages - stagegen.ts)
  sub.noLines = true;
  const stones = spikeStones(sub, stopEnd).filter((stone) => (stone.s || 0) < 0.9);
  // (the generated rally stages' own dressing: corners, start and finish, boards, service park)
  const dressing = wrcStageDressing(sub, 4407, finish, ghostIdx, 'desert');
  const props: Prop[] = [...savannahOf(sub, stopEnd, dressing.props),
    ...stones, ...dressing.props];
  return {
    id: 'safari', name: SAFARI_NAME, base: SURFACES.dirt, subtrack: sub,
    bounds,
    firShare: 0, hour: 11,
    floor: Math.ceil(Math.max(-bounds.x0, bounds.x1, -bounds.y0, bounds.y1)),
    camber: { maxDeg: 0, refR: 60, crown: 0.03, edge: 5, sections: [] },
    climb: (dist: number, x: number, y: number, outM: number) => hill(dist > stopEnd
      ? dist - sub.totalDist : dist, x, y, outM),
    zones: [], bumps: [], covers: splashesOf(sub, finish), paint: [line(0), line(finish)],
    boards: [], seams: false,
    cones: dressing.cones, props, barriers: [], solids: solidsFromProps(props), lanes: [],
    stage: { finish },
    // (the shade's height from the road, no cliff looks: no road is ever "near" for droplooks.ts)
    roadRiseAt: () => null,
    spawn: { x: spawn.x, y: spawn.y, heading: spawn.rot },
  } as Level;
}
