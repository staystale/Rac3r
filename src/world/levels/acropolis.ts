// world/levels/acropolis.ts - ACROPOLIS (?acropolis, TODO 3c item 2: the fifth and last WRC stage,
// after the Col de Turini, Ouninpohja, Sardinia and Safari): the Acropolis Rally's Greece - rough
// rocky mountain gravel, hot, dusty, stone walls, olive trees. The road is the dirt road
// Perachora - Megara above Loutraki (OSM way 630236299, ASSUMED to be near the rally's Loutraki
// stages), traced by tools/acropolistrace.mjs with its EU-DEM heights (venues/acropolis.ts), half
// scale, 2.3 km, 6 m wide, 184 m of climb; laid like sardinia.ts (a run-up, the start, the
// finish, a stop zone, one ghost segment), dressed as the generated rally stages are
// (world/levels/wrcdress.ts), no painted lines, no drops, the fair rules on, no climb inside a
// hairpin. WHAT IT IS MEANT TO FAIL YOU AT: a narrow rocky climb with walls and boulders close.
import { createSubtrack, ghostSegment } from '../subtrack.ts';
import { onTrack } from '../tyrewall.ts';
import { SURFACES } from '../surfaces.ts';
import { solidsFromProps } from '../barriers.ts';
import { hillClimbOf } from '../../highway/hillground.ts';
import { REACH } from '../../highway/gorge.ts';
import { ACROPOLIS_ROAD, ACROPOLIS_RISE } from './venues/acropolis.ts';
import { fitClimbRoad } from './climbcurves.ts';
import { wrcStageDressing } from './wrcdress.ts';
import { hillRoadOf, riseAlong, straightOn } from './spikes.ts';
import { spikeStones } from './spikesdress.ts';
import {
  conesOffRoad, hillsideOf, propsOffRoad, stoneWallsOf, withoutOverlaps,
} from './acropolisdress.ts';
import { flattenHairpinRise } from './hairpinrise.ts';
import type { Level, Prop } from '../types.ts';

// m: the road's width (a narrow Greek mountain road, ASSUMED); the run-up and the stop zone;
// the margin
const ACROPOLIS_ROAD_M = 6, ACROPOLIS_RUNUP_M = 60, ACROPOLIS_STOP_M = 100;
const ACROPOLIS_MARGIN_M = 150;
// m the hillside is laid ahead of the furthest road distance asked about
const ACROPOLIS_LAY_AHEAD_M = 300;
/** The stage's name (a parody; the owner's register decides). */
export const ACROPOLIS_NAME = 'Acropolis Anchovy';
/** The stage's length at half scale, m (the menu shows it before the stage is built). */
export const ACROPOLIS_KM_M = 2300;

/**
 * Builds ACROPOLIS (on first use: world/load.ts buildLevel).
 * @returns the level
 */
export function buildAcropolis(): Level {
  const fitted = fitClimbRoad(ACROPOLIS_ROAD, ACROPOLIS_RISE), road = fitted.road;
  // (no climb inside a hairpin: its two legs meet at one height - hairpinrise.ts)
  const rises = flattenHairpinRise(road, fitted.rises);
  const count = road.length;
  const stop = straightOn(road[count - 1], road[count - 2], ACROPOLIS_STOP_M);
  const runUp = straightOn(road[0], road[1], ACROPOLIS_RUNUP_M).reverse();
  const pts = [...road, ...stop, ...runUp], ghostIdx = count + stop.length - 1;
  const sub = ghostSegment(createSubtrack(pts, ACROPOLIS_ROAD_M,
    [{ startDist: 0, endDist: 1e9, surface: SURFACES.gravel }], [], true, REACH), ghostIdx);
  const courseDists = sub.pts.slice(0, count).map((point) => point.dist);
  const finish = courseDists[count - 1], stopEnd = sub.pts[ghostIdx].dist;
  const roadX = pts.map((point) => point[0]), roadY = pts.map((point) => point[1]);
  const bounds = { x0: Math.min(...roadX) - ACROPOLIS_MARGIN_M, x1: Math.max(...roadX)
    + ACROPOLIS_MARGIN_M, y0: Math.min(...roadY) - ACROPOLIS_MARGIN_M, y1: Math.max(...roadY)
    + ACROPOLIS_MARGIN_M };
  const line = (dist: number) => {
    const pose = onTrack(sub, dist, 0, {});
    return { kind: 'chequered', x: pose.x, y: pose.y, len: 1.6, wid: ACROPOLIS_ROAD_M,
      rot: pose.rot };
  };
  const spawn = onTrack(sub, sub.totalDist - 6, 0, {});
  const baseRise = riseAlong(courseDists, stopEnd, rises);
  // (the crests are the real heights'; authored jump crests were tried and dropped: the demo driver
  // left the road after the second one and wedged in the scrub 27 m off)
  const rise = baseRise;
  const hillRoad = hillRoadOf(sub, stopEnd);
  const hill = hillClimbOf(hillRoad, rise, ACROPOLIS_LAY_AHEAD_M);
  // (no drops beside the road: scrub on a hillside - a drop beside the narrow road threw the demo
  // car 25 m down a cliff it could not climb back)
  // (a gravel or dirt stage: no painted lines, like the generated rally stages - stagegen.ts)
  sub.noLines = true;
  const stones = spikeStones(sub, stopEnd).filter((stone) => (stone.s || 0) < 0.9);
  // (the generated rally stages' own dressing: corners, start and finish, boards, service park)
  const dressing = wrcStageDressing(sub, 5503, finish, ghostIdx, 'desert');
  const dress = propsOffRoad(sub, dressing.props);
  const hillside = hillsideOf(sub, stopEnd, dress);
  const walls = stoneWallsOf(sub, stopEnd, [...dress, ...hillside]);
  const props: Prop[] = withoutOverlaps([...hillside, ...walls, ...stones, ...dress]);
  return {
    id: 'acropolis', name: ACROPOLIS_NAME, base: SURFACES.dirt, subtrack: sub,
    bounds,
    firShare: 0, hour: 13,
    floor: Math.ceil(Math.max(-bounds.x0, bounds.x1, -bounds.y0, bounds.y1)),
    camber: { maxDeg: 0, refR: 60, crown: 0.03, edge: 5, sections: [] },
    climb: (dist: number, x: number, y: number, outM: number) => hill(dist > stopEnd
      ? dist - sub.totalDist : dist, x, y, outM),
    zones: [], bumps: [], covers: [], paint: [line(0), line(finish)],
    boards: [], seams: false,
    cones: conesOffRoad(sub, dressing.cones, props), props, barriers: [],
    solids: solidsFromProps(props), lanes: [],
    stage: { finish },
    // (the shade's height from the road, no cliff looks: no road is ever "near" for droplooks.ts)
    roadRiseAt: () => null,
    spawn: { x: spawn.x, y: spawn.y, heading: spawn.rot },
  } as Level;
}
