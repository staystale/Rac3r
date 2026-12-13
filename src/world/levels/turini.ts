// world/levels/turini.ts - COL DE TURINI (TODO 3c item 2: one famous WRC stage remade from
// the map data as the venues are; the Monte-Carlo Rally's night stage). The real Route de Turini
// (D 2566) from Moulinet up to the col, at half scale (the owner's rule for road stages): ~6 km,
// 21 hairpins, a climb of ~390 m. The road is traced (tools/turinitrace.mjs -> venues/turini.ts:
// the same way as Spikes Peak's) and laid as Spikes Peak is: a point-to-point stage (a run-up,
// the start line, the finish at the col, a stop zone, the loop closed by one ghost segment), the
// ground rising with the road and falling away beside it (highway/hillground.ts), the road fitted
// as curves (climbcurves.ts). Dressed as the Alpes-Maritimes: firs, the rock cut, a village at
// the start, spectators at the hairpins, stones. NO snow or ice is drawn -
// the weather lays it (Level.snowy biases the plan to snow, as the snow stages; the owner's
// rule). A NIGHT stage (Level.hour 20.5, when the setup picks no hour and the day clock is on).
// WHAT IT IS MEANT TO FAIL YOU AT: the hairpins on a narrow road, and ice
// and snow in the shade (the weather).
import { createSubtrack, ghostSegment } from '../subtrack.ts';
import { onTrack, querySubtrack } from '../tyrewall.ts';
import { FIX } from '../../core/fixes.ts';
import { SURFACES } from '../surfaces.ts';
import { solidsFromProps } from '../barriers.ts';
import { hillClimbOf } from '../../highway/hillground.ts';
import { REACH } from '../../highway/gorge.ts';
import { TURINI_ROAD, TURINI_RISE } from './venues/turini.ts';
import { fitClimbRoad } from './climbcurves.ts';
import { RALLY_BUSHES } from './bushes.ts';
import { wrcStageDressing } from './wrcdress.ts';
import { flattenHairpinRise } from './hairpinrise.ts';
import { offTheRoad } from './turiniclear.ts';
import { hillRoadOf, riseAlong, straightOn } from './spikes.ts';
import { looseStones, spikeRocks, spikeStones } from './spikesdress.ts';
import { turiniCrowds, turiniCut, turiniFirs, turiniVillage } from './turinidress.ts';
import { offTheRoadByFootprint } from './turinifoot.ts';
import type { Cone, Level, Point, Prop, Subtrack } from '../types.ts';

// m: the road's width (the real road is ~5.5 m; the game's narrowest road width is kept, the
// owner judges it on the phone); the run-up and the stop zone; the ground's margin round the road
const TURINI_ROAD_M = 7, TURINI_STOP_M = 60, TURINI_MARGIN_M = 150;
export const TURINI_RUNUP_M = 60;
// m the hillside is laid ahead of the furthest road distance asked about (Spikes Peak's)
const TURINI_LAY_AHEAD_M = 300;
// the hour a Turini run starts at: night
const TURINI_HOUR = 20.5;
/** The stage's name (a parody; the owner's register decides). */
export const TURINI_NAME = 'Col de Turnip';
/** The stage's length at half scale, m (the menu shows it before the stage is built). */
export const TURINI_KM_M = 5970;

/**
 * The loose objects that do not lie inside a solid prop (a fir, a rock of the cut, a house).
 * @param cones the loose objects
 * @param props the props
 * @returns the ones clear of every solid prop
 */
function awayFromProps(cones: Cone[], props: Prop[], sub: Subtrack): Cone[] {
  const solid = props.filter((prop) => ['tree', 'rock', 'block'].includes(prop.kind));
  // (no boulder-size stone on the road, and none in its middle: a stone you cannot see coming on a
  // hairpin's inside is unfair)
  const onRoad = (cone: Cone) => querySubtrack(sub, cone.x, cone.y).dist < sub.width / 2;
  const middle = (cone: Cone) => querySubtrack(sub, cone.x, cone.y).dist < sub.width * 0.3;
  const inside = (cone: Cone, prop: Prop) => Math.hypot(prop.x - cone.x, prop.y - cone.y)
    < Math.max(prop.s || 0, (prop.w || 0) / 2, (prop.h || 0) / 2) * 0.9 + 0.6;
  return cones.filter((cone) => {
    const kind = cone.kind || '';
    if (kind.startsWith('stone') && middle(cone)) return false;
    if (kind === 'stonebig' && onRoad(cone)) return false;
    return !solid.some((prop) => inside(cone, prop));
  });
}

/** What differs between the one stage (turini) and the two reworked ones (turinirework.ts). */
export interface TuriniSpec {
  id: string; name: string;
  // the fitted road of this stage and its rise (above its own start), m
  road: Point[]; rises: number[];
  // the run-up behind the start line (the real road behind it for the second stage), start first
  runUp: Point[];
  // the village at the start; the seed of the stage dressing (wrcdress)
  village: boolean; seed: number;
  // ?turinirework: the dressing is kept off every leg by its whole footprint (turinifoot.ts)
  byFootprint: boolean;
}

/**
 * Builds COL DE TURINI (on first use: world/load.ts buildLevel).
 * @returns the level
 */
export function buildTurini(): Level {
  const fitted = fitClimbRoad(TURINI_ROAD, TURINI_RISE), road = fitted.road;
  // (no climb inside a hairpin: its two legs meet at one height - hairpinrise.ts)
  const flat = flattenHairpinRise(road, fitted.rises);
  // (?turinigrade: the whole climb scaled about the start - every grade by the dial, the hairpins
  // stay flat, so the two legs of a hairpin only meet closer; the hill ground, the props and the
  // stops all read this one rise)
  const rises = FIX.turinigrade > 0 ? flat.map((value) => flat[0]
    + (value - flat[0]) * FIX.turinigrade) : flat;
  // (the run-up ends one point before the start line: the closing segment is the last real one)
  const runUp = straightOn(road[0], road[1], TURINI_RUNUP_M).reverse();
  return buildTuriniFrom({ id: 'turini', name: TURINI_NAME, road, rises, runUp, village: true,
    seed: 1047, byFootprint: false });
}

/**
 * Builds a Turini level from a road, its rise and its dressing choices.
 * @param spec the stage
 * @returns the level
 */
export function buildTuriniFrom(spec: TuriniSpec): Level {
  const { road, rises, runUp } = spec;
  const count = road.length;
  const stop = straightOn(road[count - 1], road[count - 2], TURINI_STOP_M);
  const pts = [...road, ...stop, ...runUp], ghostIdx = count + stop.length - 1;
  const sub = ghostSegment(createSubtrack(pts, TURINI_ROAD_M,
    [{ startDist: 0, endDist: 1e9, surface: SURFACES.tarmac }], [], true, REACH), ghostIdx);
  const courseDists = sub.pts.slice(0, count).map((point) => point.dist);
  const finish = courseDists[count - 1], stopEnd = sub.pts[ghostIdx].dist;
  const roadX = pts.map((point) => point[0]), roadY = pts.map((point) => point[1]);
  const bounds = { x0: Math.min(...roadX) - TURINI_MARGIN_M, x1: Math.max(...roadX)
    + TURINI_MARGIN_M, y0: Math.min(...roadY) - TURINI_MARGIN_M, y1: Math.max(...roadY)
    + TURINI_MARGIN_M };
  const line = (dist: number) => {
    const pose = onTrack(sub, dist, 0, {});
    return { kind: 'chequered', x: pose.x, y: pose.y, len: 1.6, wid: TURINI_ROAD_M, rot: pose.rot };
  };
  const spawn = onTrack(sub, sub.totalDist - 6, 0, {});
  const rise = riseAlong(courseDists, stopEnd, rises);
  const hillRoad = hillRoadOf(sub, stopEnd);
  const hill = hillClimbOf(hillRoad, rise, TURINI_LAY_AHEAD_M);
  // (the two-way road's centre line, as the highway's twisty road: render/road.ts)
    // (no Spikes Peak cliff dressing - roadside drops, scree, drop posts, roadRiseAt - on a WRC
  // stage: plain verges, trees and rocks; owner 12-07)
  const stones = spikeStones(sub, stopEnd);
  const cut = turiniCut(sub, finish), houses = spec.village ? turiniVillage(sub) : [];
  const trees = turiniFirs(sub, stopEnd, [...cut, ...houses]);
  // (the generated rally stages' own dressing: corners, start and finish, boards, service park)
  const dressing = wrcStageDressing(sub, spec.seed, finish, ghostIdx, 'alpine');
  // (the corner dressing standing on the road moves to the outside of its bend)
  const solid = [...trees, ...cut, ...houses];
  const clear = <T extends { kind?: string; x: number; y: number }>(items: T[],
    blockers: { x: number; y: number; s?: number }[]) => spec.byFootprint
      ? offTheRoadByFootprint(sub, finish, items, blockers)
      : offTheRoad(sub, finish, items, blockers, FIX.turiniprops);
  // (the loose dressing stays put: each a metre across for the overlap test)
  const loose = dressing.cones.map((cone) => ({ x: cone.x, y: cone.y, s: 1 }));
  const crowds = clear(turiniCrowds(sub, finish), [...solid, ...loose]);
  const dress = clear(dressing.props, [...solid, ...crowds, ...loose]);
  const props: Prop[] = [...trees, ...cut, ...houses, ...crowds, ...dress];
  return {
    id: spec.id, name: spec.name, base: SURFACES.grass, subtrack: sub, bounds,
    snowy: true, hour: TURINI_HOUR, firShare: 1, bushes: RALLY_BUSHES,
    floor: Math.ceil(Math.max(-bounds.x0, bounds.x1, -bounds.y0, bounds.y1)),
    camber: { maxDeg: 0, refR: 60, crown: 0.03, edge: 5, sections: [] },
    climb: (dist: number, x: number, y: number, outM: number) => hill(dist > stopEnd
      ? dist - sub.totalDist : dist, x, y, outM),
    zones: [], bumps: [], covers: [], paint: [line(0), line(finish)], boards: [], seams: false,
    cones: [...awayFromProps([...spikeRocks(sub, finish),
      ...looseStones(stones, sub)], props, sub), ...clear(dressing.cones, props)],
    props,
    barriers: [], solids: solidsFromProps(props), lanes: [],
    stage: { finish },
    // (the shade's height from the road, no cliff looks: no road is ever "near" for droplooks.ts)
    roadRiseAt: () => null,
    spawn: { x: spawn.x, y: spawn.y, heading: spawn.rot },
  } as Level;
}
