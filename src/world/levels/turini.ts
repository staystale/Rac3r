// world/levels/turini.ts - COL DE TURINI (?turini, TODO 3c item 2: one famous WRC stage remade from
// the map data as the venues are; the Monte-Carlo Rally's night stage). The real Route de Turini
// (D 2566) from Moulinet up to the col, at half scale (the owner's rule for road stages): ~6 km,
// 21 hairpins, a climb of ~390 m. The road is traced (tools/turinitrace.mjs -> venues/turini.ts:
// the same way as Spikes Peak's) and laid as Spikes Peak is: a point-to-point stage (a run-up,
// the start line, the finish at the col, a stop zone, the loop closed by one ghost segment), the
// ground rising with the road and falling away beside it (highway/hillground.ts), the road fitted
// as curves (climbcurves.ts). Dressed as the Alpes-Maritimes: firs, the rock cut, a village at
// the start, spectators at the hairpins, stones, posts on the drops. NO snow or ice is drawn -
// the weather lays it (Level.snowy biases the plan to snow, as the snow stages; the owner's
// rule). A NIGHT stage (Level.hour 20.5, when the setup picks no hour and the day clock is on).
// WHAT IT IS MEANT TO FAIL YOU AT: the hairpins on a narrow road with a drop beside it, and ice
// and snow in the shade (the weather).
import { createSubtrack, ghostSegment } from '../subtrack.ts';
import { onTrack, querySubtrack } from '../tyrewall.ts';
import { SURFACES } from '../surfaces.ts';
import { solidsFromProps } from '../barriers.ts';
import { hillClimbOf } from '../../highway/hillground.ts';
import { REACH } from '../../highway/gorge.ts';
import { TURINI_ROAD, TURINI_RISE } from './venues/turini.ts';
import { fitClimbRoad } from './climbcurves.ts';
import { flattenHairpinRise } from './hairpinrise.ts';
import { hillRoadOf, riseAlong, straightOn } from './spikes.ts';
import { looseStones, spikeDropPosts, spikeRocks, spikeStones } from './spikesdress.ts';
import { turiniCrowds, turiniCut, turiniFirs, turiniVillage } from './turinidress.ts';
import type { Cone, Level, Prop, Subtrack } from '../types.ts';

// m: the road's width (the real road is ~5.5 m; the game's narrowest road width is kept, the
// owner judges it on the phone); the run-up and the stop zone; the ground's margin round the road
const TURINI_ROAD_M = 7, TURINI_RUNUP_M = 60, TURINI_STOP_M = 60, TURINI_MARGIN_M = 150;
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

/**
 * Builds COL DE TURINI (on first use: world/load.ts buildLevel).
 * @returns the level
 */
export function buildTurini(): Level {
  const fitted = fitClimbRoad(TURINI_ROAD, TURINI_RISE), road = fitted.road;
  // (no climb inside a hairpin: its two legs meet at one height - hairpinrise.ts)
  const rises = flattenHairpinRise(road, fitted.rises);
  const count = road.length;
  const stop = straightOn(road[count - 1], road[count - 2], TURINI_STOP_M);
  // (the run-up ends one point before the start line: the closing segment is the last real one)
  const runUp = straightOn(road[0], road[1], TURINI_RUNUP_M).reverse();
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
  // (no drops beside the road: the Spikes Peak drop on a bend's outside held the demo car that ran
  // wide - a cliff it could not climb back out of; the owner's rule is nothing unavoidable)
  const dropAt = () => 0;
  // (the two-way road's centre line, as the highway's twisty road: render/road.ts)
  sub.laneDash = [0];
  const stones = spikeStones(sub, stopEnd);
  const marks = spikeDropPosts(sub, finish, dropAt, true);
  const cut = turiniCut(sub, finish), houses = turiniVillage(sub);
  const trees = turiniFirs(sub, stopEnd, [...cut, ...houses]);
  const gantry = (dist: number) => {
    const pose = onTrack(sub, dist, 0, {});
    return { kind: 'gantry', x: pose.x, y: pose.y, wid: TURINI_ROAD_M + 8, rot: pose.rot
      + Math.PI / 2 } as Prop;
  };
  const props: Prop[] = [...trees, ...cut, ...houses, ...turiniCrowds(sub, finish),
    ...marks.boulders.map((boulder) => ({ ...boulder, s: Math.min(boulder.s || 1, 1) })),
    gantry(2), gantry(finish)];
  // (the climb's shade and the drop looks read the nearest road's height: render/glshade.ts)
  const roadRiseAt = (x: number, y: number) => {
    const hit = querySubtrack(sub, x, y);
    if (!Number.isFinite(hit.dist)) return null;
    const dist = hit.trackDist > stopEnd ? hit.trackDist - sub.totalDist : hit.trackDist;
    return { rise: rise(dist), outM: hit.dist - TURINI_ROAD_M / 2 };
  };
  return {
    id: 'turini', name: TURINI_NAME, ghostDir: 'up', base: SURFACES.grass, subtrack: sub, bounds,
    snowy: true, hour: TURINI_HOUR, firShare: 1,
    floor: Math.ceil(Math.max(-bounds.x0, bounds.x1, -bounds.y0, bounds.y1)),
    camber: { maxDeg: 0, refR: 60, crown: 0.03, edge: 5, sections: [] },
    climb: (dist: number, x: number, y: number, outM: number) => hill(dist > stopEnd
      ? dist - sub.totalDist : dist, x, y, outM),
    zones: [], bumps: [], covers: [], paint: [line(0), line(finish)], boards: [], seams: false,
    cones: awayFromProps([...spikeRocks(sub, finish, true), ...marks.posts,
      ...looseStones(stones, sub, true)], props, sub),
    props,
    barriers: [], solids: solidsFromProps(props), lanes: [],
    stage: { finish }, roadRiseAt, roadside: dropAt,
    spawn: { x: spawn.x, y: spawn.y, heading: spawn.rot },
  } as Level;
}
