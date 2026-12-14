// world/levels/wrcstage.ts - A TRACED WRC STAGE, LAID (Fafe, Panzerplatte, El Condor, Whaanga
// Coast, Corsica and Mexico, after the Col de Turini, Ouninpohja, Sardinia, Safari and Acropolis):
// one builder for a road traced by tools/wrcstagetrace.mjs with its heights, half scale, laid as
// acropolis.ts lays its road (a run-up, the start, the finish, a stop zone, one ghost segment, the
// rise fitted and without a climb inside a hairpin), dressed as the generated rally stages are
// (world/levels/wrcdress.ts), painted edge lines on a tarmac stage only, no drops beside the
// road. A stage is its spec: the road, its surface, its look and its own scenery (fafe.ts,
// panzer.ts).
import { createSubtrack, ghostSegment } from '../subtrack.ts';
import { onTrack, querySubtrack } from '../tyrewall.ts';
import { solidsFromProps } from '../barriers.ts';
import { hillClimbOf } from '../../highway/hillground.ts';
import { REACH } from '../../highway/gorge.ts';
import { fitClimbRoad } from './climbcurves.ts';
import { wrcStageDressing } from './wrcdress.ts';
import { hillRoadOf, riseAlong, straightOn } from './spikes.ts';
import { spikeStones } from './spikesdress.ts';
import { conesOffRoad, propsOffRoad, withoutOverlaps } from './acropolisdress.ts';
import { flattenHairpinRise } from './hairpinrise.ts';
import { jumpRise, placeJumps } from './ouninpohjadress.ts';
import type { Jump } from './ouninpohjadress.ts';
import type { BushPlan, Cone, Cover, Level, Point, Prop, Subtrack, Surface } from '../types.ts';

// m: the run-up before the start and the stop zone after the finish; the margin round the road;
// the hillside is laid this far ahead of the furthest road distance asked about
const RUNUP_M = 60, STOP_M = 100, MARGIN_M = 150, LAY_AHEAD_M = 300;
// m: the spacing a crowd's or board's footprint is sampled at against the road; a board's size
// when it has none of its own (the solid box barriers.ts gives it)
const CROWD_STEP_M = 1, BOARD_W_M = 18, BOARD_H_M = 1.2;

/** What makes one traced stage: its road, its look and its own scenery. */
export interface WrcStageSpec {
  id: string;
  name: string;
  /** The traced centre line, game m, and the rise above the start at each point, m. */
  road: Point[];
  rises: number[];
  widthM: number;
  /** The road's surface and the ground beside it. */
  surface: Surface;
  base: Surface;
  /** The stage dressing's seed, its theme (wrcdress.ts) and the hour of the day. */
  seed: number;
  theme: string;
  hour: number;
  /** The share of the trees that are firs (pines), 0..1. */
  firShare: number;
  bushes?: BushPlan;
  /** The jump crests wanted (each placed on a straight stretch near it), none for no jump. */
  jumps: Jump[];
  /**
   * The stage's own scenery.
   * @param sub the road
   * @param endDist the road distance the scenery runs to, m
   * @param jumps the crests placed
   * @param dress the stage dressing's props (kept clear of)
   */
  scenery: (sub: Subtrack, endDist: number, jumps: Jump[], dress: Prop[]) => Prop[];
  /**
   * The stage's loose scenery (cactus: a hit snaps it), none when it has none.
   * @param sub the road
   * @param endDist the road distance the scenery runs to, m
   * @param props the level's props (kept clear of)
   */
  loose?: (sub: Subtrack, endDist: number, props: Prop[]) => Cone[];
  /** The stage's scenery water (a sea, a lake), none when it has none. */
  covers?: (sub: Subtrack) => Cover[];
  /**
   * True to drop a dressing crowd whose whole footprint (not only its centre) is not clear of the
   * road: a stage of tight bends puts a hairpin crowd's end on the road.
   */
  crowdsClear?: boolean;
  /** True to drop a sponsor board whose footprint is not clear of the road (a bend swings it). */
  boardsClear?: boolean;
  /** True to paint the tarmac stage's edge lines (as the Col de Turini), none for gravel. */
  lines?: boolean;
}

/**
 * Whether a prop's whole footprint is clear of the road's edge.
 * @param sub the road
 * @param prop the prop
 * @returns true when clear
 */
function footprintClear(sub: Subtrack, prop: Prop): boolean {
  const board = prop.kind === 'board';
  const width = board ? prop.signW ?? BOARD_W_M : prop.w || 0, height = board ? BOARD_H_M
    : prop.h || 0, cosR = Math.cos(prop.rot || 0), sinR = Math.sin(prop.rot || 0);
  for (let along = -width / 2; along <= width / 2; along += CROWD_STEP_M) {
    for (const across of [-height / 2, height / 2]) {
      const x = prop.x + cosR * along - sinR * across, y = prop.y + sinR * along + cosR * across;
      if (querySubtrack(sub, x, y).dist < sub.width / 2) return false;
    }
  }
  return true;
}

/**
 * Builds a traced WRC stage (on first use: world/load.ts buildLevel).
 * @param spec the stage
 * @returns the level
 */
export function buildWrcStage(spec: WrcStageSpec): Level {
  const fitted = fitClimbRoad(spec.road, spec.rises), road = fitted.road;
  // (no climb inside a hairpin: its two legs meet at one height - hairpinrise.ts)
  const rises = flattenHairpinRise(road, fitted.rises);
  const count = road.length;
  const stop = straightOn(road[count - 1], road[count - 2], STOP_M);
  const runUp = straightOn(road[0], road[1], RUNUP_M).reverse();
  const pts = [...road, ...stop, ...runUp], ghostIdx = count + stop.length - 1;
  const sub = ghostSegment(createSubtrack(pts, spec.widthM,
    [{ startDist: 0, endDist: 1e9, surface: spec.surface }], [], true, REACH), ghostIdx);
  const courseDists = sub.pts.slice(0, count).map((point) => point.dist);
  const finish = courseDists[count - 1], stopEnd = sub.pts[ghostIdx].dist;
  const roadX = pts.map((point) => point[0]), roadY = pts.map((point) => point[1]);
  const bounds = { x0: Math.min(...roadX) - MARGIN_M, x1: Math.max(...roadX) + MARGIN_M,
    y0: Math.min(...roadY) - MARGIN_M, y1: Math.max(...roadY) + MARGIN_M };
  const line = (dist: number) => {
    const pose = onTrack(sub, dist, 0, {});
    return { kind: 'chequered', x: pose.x, y: pose.y, len: 1.6, wid: spec.widthM, rot: pose.rot };
  };
  const spawn = onTrack(sub, sub.totalDist - 6, 0, {});
  const jumps = placeJumps(sub, finish, spec.jumps);
  const baseRise = riseAlong(courseDists, stopEnd, rises);
  const hill = hillClimbOf(hillRoadOf(sub, stopEnd),
    (dist: number) => baseRise(dist) + jumpRise(jumps, dist), LAY_AHEAD_M);
  // (a gravel or slab stage: no painted lines, like the generated rally stages - stagegen.ts)
  sub.noLines = !spec.lines;
  const stones = spikeStones(sub, stopEnd).filter((stone) => (stone.s || 0) < 0.9);
  // (the generated rally stages' own dressing: corners, start and finish, boards, service park)
  const dressing = wrcStageDressing(sub, spec.seed, finish, ghostIdx, spec.theme);
  const dress = propsOffRoad(sub, dressing.props).filter((prop) => !(spec.crowdsClear
    && prop.kind === 'crowd') && !(spec.boardsClear && prop.kind === 'board')
    || footprintClear(sub, prop));
  const scenery = spec.scenery(sub, stopEnd, jumps, dress);
  const props: Prop[] = withoutOverlaps([...scenery, ...stones, ...dress]);
  return {
    id: spec.id, name: spec.name, base: spec.base, subtrack: sub, bounds,
    firShare: spec.firShare, hour: spec.hour, bushes: spec.bushes,
    floor: Math.ceil(Math.max(-bounds.x0, bounds.x1, -bounds.y0, bounds.y1)),
    camber: { maxDeg: 0, refR: 60, crown: 0.03, edge: 5, sections: [] },
    climb: (dist: number, x: number, y: number, outM: number) => hill(dist > stopEnd
      ? dist - sub.totalDist : dist, x, y, outM),
    zones: [], bumps: [], covers: spec.covers ? spec.covers(sub) : [],
    paint: [line(0), line(finish)], boards: [], seams: false,
    cones: [...conesOffRoad(sub, dressing.cones, props),
      ...(spec.loose ? spec.loose(sub, stopEnd, props) : [])], props, barriers: [],
    solids: solidsFromProps(props), lanes: [],
    stage: { finish },
    // (the shade's height from the road, no cliff looks: no road is ever "near" for droplooks.ts)
    roadRiseAt: () => null,
    spawn: { x: spawn.x, y: spawn.y, heading: spawn.rot },
  } as Level;
}
