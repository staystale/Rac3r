// dakar.ts - THE DAKAR STAGE GENERATOR (owner 11-09 / 11-10 / 12-06): an open-desert rally
// stage from a seed: a route across the Sahara, wide checkpoint GATES along it, dune fields of soft
// sand, rock fields, a few villages and wells, and rock formations (Deaf Valley's: buttes,
// hoodoos, arches) - and no road to follow (the route is only the engine's line: Subtrack.hidden).
// Laid as a point-to-point stage in the shape of world/levels/spikes.ts buildSpikes (a run-up, the
// start line, the finish, a stop zone, the loop closed by one ghost segment), so timing, the grid,
// the AI racers (they follow the route's racing line through the gates), resets and the stage
// position all work unchanged. The gates and landmarks are DATA on the level (Level.dakar): the
// gates are judged by game/gates.ts, the landmarks drawn by menu/dakarmap.ts.
// WHAT IT IS MEANT TO FAIL YOU AT: getting lost, and bogging down in soft sand. THE RISKY BONUS:
// the route skirts a dune field on the inside of a bend; straight across it is shorter, if you do
// not get stuck. NO extra hazards: just terrain, cactus, rocks and the other racers.
import { lcg } from './core/random.ts';
import { createSubtrack, ghostSegment } from './world/subtrack.ts';
import { solidsFromProps } from './world/barriers.ts';
import { SURFACES } from './world/surfaces.ts';
import { prepBumps } from './world/terrain.ts';
import { onTrack, querySubtrack } from './world/tyrewall.ts';
import type { Cone, Level, Point, Prop } from './world/types.ts';
import { STEP_M, Taken, beside } from './dakarlib.ts';
import type { Build, RoutePt } from './dakarlib.ts';
import { dakarField } from './dakarfield.ts';
import { layJunk } from './dakarjunk.ts';
import { layHillsAndPits } from './dakarhills.ts';
import { layPlaya } from './dakarplaya.ts';
import { makeGroundField } from './world/groundfield.ts';
import { clearOfRoute, layTerrain } from './dakarterrain.ts';
import type { DakarGate } from './world/dakartypes.ts';
import { CANYON, CLASSIC, DUNE_SEA, SALT_LAKE } from './dakartheme.ts';
import type { DakarTheme } from './dakartheme.ts';

// ---- the numbers (ASSUMED where the owner has not said: docs/specs/dakar.md) ----
/** m: the lookup reach round the route (the ground, the order). */
const REACH_M = 100;
/** m: the route's width (the engine's, never drawn) and the run-up and the stop zone. */
const ROUTE_W = 12, RUNUP_M = 60, STOP_M = 80;
/** m: a stage's length range (3-6 minutes at 55-80 km/h in dirt and sand), by seed. */
const LENGTH_MIN_M = 5200, LENGTH_SPAN_M = 1600;
/** m between gates (the first one this far from the start), half a gate's width, s a miss costs. */
const GATE_EVERY_M = 400, GATE_HALF_M = 36, MISS_PENALTY_S = 60;
/** m: half the width of a gate's red door (the poles that stand where the route runs). */
const DOOR_HALF_M = 9;
// the props that may stand on the route's own line (the gates')
const NEAR_ROUTE_KINDS = new Set(['flag', 'gatepole']);
type POLES = [number, number, string][];
/** the share of the scatter's dice past the rocks' that is the tall cactus (the rest: barrel). */
const CACTUS_SPAN = 0.35;
/** the rock formations in turn (Deaf Valley's: buttes, hoodoos, arches). */
const FORMATION_KINDS = ['butte', 'hoodoo', 'arch', 'butte', 'hoodoo', 'arch'];
/** m between the flags along a gate's line. */
const FLAG_EVERY_M = 6;
// (the route's tightest bend - a quick car holds ~70 km/h round 85 m on dirt - and how far its
// heading may wander are the theme's: dakartheme.ts)
/** m: the shortcut's bend is looked for over this stretch; the dune field on its inside starts this
 * far off the route (the field's size is the theme's). */
const BEND_WINDOW_M = 450, BEND_GAP_M = 25;
/** m: the world's margin round the route (the desert goes on a way past the last gate). */
const MARGIN_M = 260;

/** A stage: its id, name, seed, the hour its day starts at and its theme (absent: CLASSIC). */
export interface DakarStage { id: string; name: string; seed: number; hour: number;
  theme?: DakarTheme }

/** The stages: a name, a seed and the hour its day starts at (the dawn start is stage 1). */
export const DAKAR_STAGES = [
  { id: 'dakar-1', name: 'Pairs-Dakkar 1: Sahel Sunrise', seed: 1101, hour: 6.2 },
  { id: 'dakar-2', name: 'Pairs-Dakkar 2: Wadi Wobble', seed: 2207, hour: 10 },
  { id: 'dakar-3', name: 'Pairs-Dakkar 3: Dune Dither', seed: 3313, hour: 16.5 },
];

/** The stages behind ?dakar456 (PROPOSED names): a canyon in the long early light, a dune sea near
 * dusk and a salt lake at noon. */
export const DAKAR_STAGES_456: DakarStage[] = [
  { id: 'dakar-4', name: 'Pairs-Dakkar 4: Canyon Clatter', seed: 8821, hour: 8, theme: CANYON },
  { id: 'dakar-5', name: 'Pairs-Dakkar 5: Dune Sea Slog', seed: 9929, hour: 18.3, theme: DUNE_SEA },
  { id: 'dakar-6', name: 'Pairs-Dakkar 6: Salt Flat Scoot', seed: 4419, hour: 12.5,
    theme: SALT_LAKE },
];

/**
 * The route: a smooth heading walk, curvature easing between targets, kept within WANDER_RAD of
 * the stage's bearing so it never turns back on itself.
 * @param rand the seed's stream
 * @param lengthM the route's length
 * @param theme the stage's bend radius and wander
 * @returns points every STEP_M from (0, 0)
 */
function layRoute(rand: () => number, lengthM: number, theme: DakarTheme): RoutePt[] {
  const bearing = rand() * Math.PI * 2, pts: RoutePt[] = [];
  let x = 0, y = 0, heading = bearing, curv = 0, target = 0, until = 0;
  for (let dist = 0; dist <= lengthM; dist += STEP_M) {
    pts.push({ x, y, h: heading, s: dist });
    if (dist >= until) {
      until = dist + 110 + rand() * 220;
      target = rand() < 0.2 ? 0 : (rand() * 2 - 1) / theme.curveRadiusM;
      const away = heading - bearing;
      const strayed = Math.abs(away) > theme.wanderRad * 0.6;
      if (strayed && Math.sign(target) === Math.sign(away)) target = -target;
    }
    curv += (target - curv) * Math.min(1, STEP_M / 120);
    heading += curv * STEP_M;
    x += Math.cos(heading) * STEP_M;
    y += Math.sin(heading) * STEP_M;
  }
  return pts;
}

/**
 * The gates: one every GATE_EVERY_M from the first, none in the last 120 m; each a line of flags
 * across its width every FLAG_EVERY_M (the middle left open: the racers drive through it), the
 * two ends in orange, so a gate shows from the middle of it, where the view is only ~20 m either
 * way.
 * @param build the stage so far
 * @returns the gates
 */
function layGates(build: Build): DakarGate[] {
  const { route, props, taken, lengthM } = build, gates: DakarGate[] = [];
  for (let dist = GATE_EVERY_M; dist < lengthM - 120; dist += GATE_EVERY_M) {
    const mid = beside(route, dist, 0);
    gates.push({ x: mid.x, y: mid.y, heading: mid.h, dist, half: GATE_HALF_M });
    // (the tall poles: the two ends in orange, the door - where the route runs - in red)
    for (const [off, scale, col] of [[-GATE_HALF_M, 2.4, '#e0701c'], [GATE_HALF_M, 2.4, '#e0701c'],
      [-DOOR_HALF_M, 1.9, '#c8302c'], [DOOR_HALF_M, 1.9, '#c8302c']] as POLES) {
      const pole = beside(route, dist, off);
      taken.put(pole.x, pole.y, 3);
      props.push({ kind: 'gatepole', x: pole.x, y: pole.y, rot: pole.h + Math.PI / 2, s: scale,
        col } as Prop);
    }
    for (const side of [-1, 1]) {
      let count = 0;
      for (let off = FLAG_EVERY_M / 2; off <= GATE_HALF_M; off += FLAG_EVERY_M, count++) {
        const post = beside(route, dist, side * off);
        taken.put(post.x, post.y, 2);
        const isEnd = off + FLAG_EVERY_M > GATE_HALF_M;
        props.push({ kind: 'flag', x: post.x, y: post.y, rot: post.h + Math.PI / 2,
          col: isEnd || count % 2 ? '#e0701c' : '#f2f2f2' });
      }
    }
  }
  return gates;
}

/**
 * One dune field: three overlapping sand anchors of the ground field and a few humps for its
 * ridges.
 * @param build the stage so far
 * @param spot its middle
 * @param size m across
 */
function duneField(build: Build, spot: { x: number; y: number }, size: number): void {
  const { rand, anchors, bumps, landmarks } = build;
  landmarks.push({ kind: 'dunes', x: spot.x, y: spot.y, size });
  for (let blob = 0; blob < 3; blob++) {
    const blobX = spot.x + (rand() - 0.5) * size * 0.5;
    const blobY = spot.y + (rand() - 0.5) * size * 0.4;
    anchors.push({ x: blobX, y: blobY, r: size * (0.3 + rand() * 0.12) });
  }
  for (let ridge = 0; ridge < build.theme.duneHumps; ridge++) {
    const angle = rand() * Math.PI * 2, radius = Math.sqrt(rand()) * size * 0.4;
    bumps.push({ kind: 'hump', x: spot.x + Math.cos(angle) * radius,
      y: spot.y + Math.sin(angle) * radius, r: 8 + rand() * 7,
      h: (0.35 + rand() * 0.3) * build.theme.duneHeightK });
  }
}

/**
 * The risky shortcut: a dune field on the inside of the route's sharpest bend, its near edge
 * BEND_GAP_M off the route, so straight across the bend is shorter than the route - if the car
 * does not stick in the sand.
 * @param build the stage so far
 */
function layShortcut(build: Build): void {
  const { route, taken } = build, span = BEND_WINDOW_M / STEP_M;
  let best = 0, bestTurn = 0;
  for (let index = 10; index + span < route.length - 10; index += 5) {
    const turn = route[index + span].h - route[index].h;
    if (Math.abs(turn) > Math.abs(bestTurn)) { best = index; bestTurn = turn; }
  }
  const middle = route[best + Math.round(span / 2)].s, inside = Math.sign(bestTurn) || 1;
  build.shortcut = { x0: route[best].x, y0: route[best].y, x1: route[best + span].x,
    y1: route[best + span].y };
  const field = build.theme.shortcutFieldM;
  const spot = beside(route, middle, inside * (BEND_GAP_M + field / 2));
  if (taken.put(spot.x, spot.y, field * 0.45)) duneField(build, spot, field);
}

/**
 * Dune fields beside the route, and the shortcut's.
 * @param build the stage so far
 */
function layDunes(build: Build): void {
  const { rand, route, taken, lengthM } = build;
  const theme = build.theme, count = theme.duneFields + Math.floor(rand() * theme.duneExtra);
  for (let index = 0; index < count; index++) {
    const dist = 250 + (index + rand() * 0.8) * ((lengthM - 500) / count);
    const side = rand() < 0.5 ? -1 : 1;
    const off = side * (theme.duneNearM + rand() * theme.duneOffSpanM);
    const spot = beside(route, dist, off), size = theme.duneSizeM + rand() * theme.duneSizeSpanM;
    if (taken.put(spot.x, spot.y, size * 0.45)) duneField(build, spot, size);
  }
  layShortcut(build);
}

/**
 * The rock features, villages and wells: landmarks you can find on the map.
 * @param build the stage so far
 */
function layLandmarks(build: Build): void {
  const { rand, route, taken, props, landmarks, lengthM } = build;
  const feature = (kind: string, dist: number, off: number, extra: Partial<Prop>, size: number) => {
    const spot = beside(route, dist, off);
    if (!taken.put(spot.x, spot.y, size * 0.7 + 6)) return;
    props.push({ kind, x: spot.x, y: spot.y, rot: spot.h + rand() * 3, ...extra } as Prop);
    landmarks.push({ kind, x: spot.x, y: spot.y, size });
  };
  const theme = build.theme;
  for (let index = 0; index < theme.formations; index++) {
    const kind = FORMATION_KINDS[index % FORMATION_KINDS.length];
    const size = theme.formationSizeK * (kind === 'butte' ? 30 + rand() * 30
      : kind === 'hoodoo' ? 10 + rand() * 8 : 16 + rand() * 10);
    feature(kind, 200 + (index + rand() * 0.7) * ((lengthM - 400) / theme.formations),
      (rand() < 0.5 ? -1 : 1) * (theme.formationNearM + size * theme.formationClearK
        + rand() * theme.formationSpanM), { s: size, seed: 40 + index }, size);
  }
  for (let index = 0; index < 2; index++) {
    village(build, 600 + index * (lengthM - 1300) / 1.2 + rand() * 300);
  }
  for (let index = 0; index < 2; index++) {
    const dist = 450 + index * (lengthM * 0.45) + rand() * 200, side = rand() < 0.5 ? -1 : 1;
    const spot = beside(route, dist, side * (60 + rand() * 60));
    if (!taken.put(spot.x, spot.y, 6)) continue;
    props.push({ kind: 'block', x: spot.x, y: spot.y, rot: rand() * 3, w: 2.4, h: 2.4,
      col: '#8d8478' } as Prop);
    landmarks.push({ kind: 'well', x: spot.x, y: spot.y, size: 6 });
  }
}

/**
 * A village: four to seven shacks round a yard.
 * @param build the stage so far
 * @param dist m along the route it lies beside
 */
function village(build: Build, dist: number): void {
  const { rand, route, taken, props, landmarks } = build;
  const side = rand() < 0.5 ? -1 : 1, centre = beside(route, dist, side * (85 + rand() * 70));
  if (!taken.put(centre.x, centre.y, 40)) return;
  const count = 4 + Math.floor(rand() * 4);
  for (let index = 0; index < count; index++) {
    const angle = (index / count) * Math.PI * 2 + rand() * 0.6, radius = 14 + rand() * 12;
    props.push({ kind: 'shack', x: centre.x + Math.cos(angle) * radius,
      y: centre.y + Math.sin(angle) * radius, rot: angle + Math.PI / 2 + rand() * 0.4,
      s: 4 + rand() * 1.6, seed: index + 7 } as Prop);
  }
  landmarks.push({ kind: 'village', x: centre.x, y: centre.y, size: 50 });
}

/**
 * Rocks and cactus scattered through the desert, thick near the route, none on it.
 * @param build the stage so far
 */
function layScatter(build: Build): void {
  const { rand, route, taken, props, cones, theme } = build, lengthM = build.lengthM;
  for (let tries = 0; tries < theme.scatterTries; tries++) {
    const dist = rand() * lengthM, side = rand() < 0.5 ? -1 : 1, off = side * (9 + rand() * 80);
    const spot = beside(route, dist, off), pick = rand();
    if (pick < theme.rockShare) {
      const size = 1.6 + rand() * 3.4;
      if (clearOfRoute(build, spot.x, spot.y, size) && taken.put(spot.x, spot.y, size)) {
        props.push({ kind: 'rock', x: spot.x, y: spot.y, s: size, pal: 'red',
          seed: tries } as Prop);
      }
    } else if (clearOfRoute(build, spot.x, spot.y, 0.5) && taken.put(spot.x, spot.y, 1.5)) {
      const kind = pick < CACTUS_SPAN + theme.rockShare ? 'cactus' : 'barrelcactus';
      cones.push({ kind, x: spot.x, y: spot.y, rot: rand() * 6 } as Cone);
    }
  }
  for (let field = 0; field < theme.rockFields; field++) layRockField(build, field);
}

/**
 * One rock FIELD: a tight cluster of boulders (the landmark, and the thing to weave through), at
 * the first free spot of the theme's tries.
 * @param build the stage so far
 * @param field its number
 */
function layRockField(build: Build, field: number): void {
  const { rand, route, taken, props, landmarks, lengthM, theme } = build;
  for (let attempt = 0; attempt < theme.fieldTries; attempt++) {
    const side = rand() < 0.5 ? -1 : 1;
    const spot = beside(route, 300 + rand() * (lengthM - 600), side * (40 + rand() * 70));
    if (!taken.put(spot.x, spot.y, 30)) continue;
    landmarks.push({ kind: 'rocks', x: spot.x, y: spot.y, size: 50 });
    for (let rock = 0; rock < theme.fieldRocks; rock++) {
      const angle = rand() * Math.PI * 2, radius = Math.sqrt(rand()) * 24, size = 1.4 + rand() * 3;
      const rockX = spot.x + Math.cos(angle) * radius, rockY = spot.y + Math.sin(angle) * radius;
      if (!clearOfRoute(build, rockX, rockY, size) || !taken.put(rockX, rockY, size)) continue;
      props.push({ kind: 'rock', x: rockX, y: rockY, s: size, pal: 'red',
        seed: rock + field * 20 } as Prop);
    }
    return;
  }
}

/**
 * The camp at the start and the finish, as landmarks and as a few props.
 * @param build the stage so far
 */
function layCamps(build: Build): void {
  const { route, taken, props, landmarks, lengthM } = build;
  const camp = beside(route, 0, 45);
  taken.put(camp.x, camp.y, 25);
  for (let index = 0; index < 3; index++) {
    props.push({ kind: 'shack', x: camp.x + index * 9 - 9, y: camp.y + index * 4,
      rot: camp.h + 0.2 * index, s: 4.4, seed: index + 90 } as Prop);
  }
  landmarks.push({ kind: 'camp', x: camp.x, y: camp.y, size: 40, label: 'START' });
  const end = beside(route, lengthM, 0);
  landmarks.push({ kind: 'finish', x: end.x, y: end.y, size: 30, label: 'FINISH' });
}

/**
 * A straight run of points from an end of the route.
 * @param from the end point
 * @param toward the point before it
 * @param lengthM how far
 * @returns the points, every STEP_M
 */
function straightOn(from: Point, toward: Point, lengthM: number): Point[] {
  const dx = from[0] - toward[0], dy = from[1] - toward[1], len = Math.hypot(dx, dy) || 1;
  const out: Point[] = [];
  for (let dist = STEP_M; dist <= lengthM; dist += STEP_M) {
    out.push([from[0] + dx / len * dist, from[1] + dy / len * dist]);
  }
  return out;
}

/**
 * A stage's length from its seed alone (the menu shows it before the stage is built).
 * @param seed the stage's seed
 * @returns m
 */
export function dakarLengthM(seed: number): number {
  return LENGTH_MIN_M + lcg((seed >>> 0) || 1)() * LENGTH_SPAN_M;
}

/**
 * The menu's entries for some stages: each built on first use, its length known from its seed.
 * @param stages the stages
 * @returns the levels (lazy)
 */
export function dakarStageLevels(stages: DakarStage[]): Level[] {
  return stages.map((stage) => ({ id: stage.id, name: stage.name,
    _lap: () => dakarLengthM(stage.seed), _build: () => buildDakar(stage) } as Level));
}

/**
 * Builds a Dakar stage.
 * @param stage its id, name, seed (its route, dunes, landmarks) and the hour its event starts at
 *   (the setup's own wins)
 * @returns the level
 */
export function buildDakar(stage: DakarStage): Level {
  const { id, name, seed, hour } = stage, theme = stage.theme || CLASSIC;
  const rand = lcg((seed >>> 0) || 1);
  const lengthM = LENGTH_MIN_M + rand() * LENGTH_SPAN_M, route = layRoute(rand, lengthM, theme);
  const build: Build = { rand, route, taken: new Taken(), props: [], cones: [], zones: [],
    bumps: [], landmarks: [], lengthM, covers: [], patches: [], anchors: [], theme };
  const gates = layGates(build);
  layDunes(build);
  layLandmarks(build);
  layScatter(build);
  layCamps(build);
  layTerrain(build);
  layHillsAndPits(build, seed);
  layJunk(build, gates);
  layPlaya(build);
  const road = route.map((point): Point => [point.x, point.y]), count = road.length;
  const stop = straightOn(road[count - 1], road[count - 2], STOP_M);
  const runUp = straightOn(road[0], road[1], RUNUP_M).reverse();
  const pts = [...road, ...stop, ...runUp], ghostIdx = count + stop.length - 1;
  const sub = ghostSegment(createSubtrack(pts, ROUTE_W,
    [{ startDist: 0, endDist: 1e9, surface: SURFACES.dirt }], [], true, REACH_M), ghostIdx);
  sub.hidden = true;
  sub.noLines = true;
  const finish = sub.pts[count - 1].dist;
  const allX = pts.map((point) => point[0]), allY = pts.map((point) => point[1]);
  const bounds = { x0: Math.min(...allX) - MARGIN_M, x1: Math.max(...allX) + MARGIN_M,
    y0: Math.min(...allY) - MARGIN_M, y1: Math.max(...allY) + MARGIN_M };
  const line = (x: number, y: number, rot: number) => ({ kind: 'chequered', x, y, len: 1.6,
    wid: GATE_HALF_M * 2, rot });
  const pose = onTrack(sub, sub.totalDist - 6, 0, {}), props = build.props.filter((prop) => {
    const gap = ROUTE_W / 2 + (NEAR_ROUTE_KINDS.has(prop.kind) ? 0 : 4);
    return querySubtrack(sub, prop.x, prop.y).dist > gap;
  });
  return {
    id, name, base: SURFACES.dirt, subtrack: sub, bounds, hour,
    floor: Math.ceil(Math.max(-bounds.x0, bounds.x1, -bounds.y0, bounds.y1)),
    camber: { maxDeg: 0, refR: 60, crown: 0, edge: 5, sections: [] },
    zones: build.zones, bumps: prepBumps(build.bumps), covers: build.covers,
    patches: build.patches, resetToTrail: true,
    groundField: makeGroundField(dakarField(seed, build.anchors, theme.ground)),
    seams: false,
    paint: [line(road[0][0], road[0][1], route[0].h),
      line(road[count - 1][0], road[count - 1][1], route[count - 1].h)],
    boards: [], cones: build.cones, props, solids: solidsFromProps(props), barriers: [], lanes: [],
    stage: { finish },
    dakar: { seed, gates, landmarks: build.landmarks, penaltyS: MISS_PENALTY_S, bounds },
    spawn: { x: pose.x, y: pose.y, heading: pose.rot },
  } as Level;
}
