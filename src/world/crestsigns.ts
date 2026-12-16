// world/crestsigns.ts - CREST AND DIP WARNING SIGNS (behind ?crestsign=1; owner 12-15: "I didn't
// notice any jumps ... jumps aren't super obvious from above, and if they're on a straight there'd
// be no way to tell. Perhaps it needs a road sign for dips: a yellow diamond ... A bit like how
// chevrons are for corners, these can be for severe dips or bumps").
//
// ONE SYSTEM FOR EVERY LEVEL: the road's OWN height profile (terrain.ts heightAt along the centre
// line: the ground the physics drives on) is read once, and every SEVERE crest or dip on it gets
// a yellow warning board beside the road, a set time before it, on the side the chevron boards
// stand. The board IS a chevron board (kind 'chevron', its face 'crest' or 'dip'): the same loose
// object, mass, topple, crush, sound and drawing code (render/objects.ts drawChevron), so a hit
// board behaves as a chevron board does. Levels are data: no level lists its crests here.
//
// SEVERE (the rule, one for all levels):
//   A CREST   a car at SIGN_SPEED_MPS leaves the road and stays up for LANDING_AIR s or more
//             (physics/steepground.ts: the game's own "an airborne spell counts as a landing"
//             time). The flight is the car's own: its body follows the ground until the ground
//             falls away faster than gravity pulls it (physics/loads.ts: the vertical gravity
//             GRAVITY x VERT_G) by more than the spring's droop (DROOP_M), then flies a parabola
//             till the road meets it again.
//   A DIP     the ground curves up under the car so hard that the axle load reaches DIP_LOAD_K
//             times its weight (1 + v^2 x curvature / g), the suspension's bump stop being
//             LOAD_MAX (physics/tyres.ts); not the settling after a crest's own landing.
import { FIX } from '../core/fixes.ts';
import { GRAVITY, spec } from '../cars.ts';
import { VERT_G } from '../vehicle.ts';
import { LANDING_AIR } from '../physics/steepground.ts';
import { LOAD_MAX } from '../physics/tyres.ts';
import { heightAt } from './terrain.ts';
import { menuCatOf } from './levels/category.ts';
import { setActiveLevel } from './state.ts';
import { onTrackSmooth, querySubtrack } from './tyrewall.ts';
import { SIGN_SIZE_K } from '../render/crestsign.ts';
import type { Cone, Level, Prop, Subtrack } from './types.ts';

// m/s: the pace a stage is driven at, 100 km/h (the careful autodrive laps over Estonia's crests
// ran 75-112 km/h, a keen player is faster: the sign answers for the careful driver)
export const SIGN_SPEED_MPS = 100 / 3.6;
// the car the road is driven in: a stage's (physics/loads.ts rides it, crestcheck measures it)
const SIGN_CAR = 'rally-4x4';
// s: the ride is stepped this often (vehicle.ts PHYSICS_STEP_SECONDS)
const STEP_S = 1 / 120;
// m: how far the spring lets a wheel droop before it is off the ground (physics/loads.ts DROOP_MAX)
const DROOP_M = 0.22;
// the axle load (times its weight) a dip must reach, of the bump stop's 2.6: a hard compression
export const DIP_LOAD_K = 2;
// m: and the road must sag this far below the chord of the road DIP_SPAN_M either side of it (a
// pothole or washboard ripple is not a dip to sign)
const DIP_DEPTH_M = 0.3, DIP_SPAN_M = 8;
// m: the ground is read this far apart along the road
const STEP_M = 1;
// m: a dip within this far past a crest's landing, or before its lip, is part of that jump
const LANDING_RUN_M = 60;
// s: how long before the spot the board stands at SIGN_SPEED_MPS: 1 s = 28 m at 100 km/h. The
// camera shows only W / (PPM x zoom) of road across the screen (a view of LOOKAHEAD x 1.2 s of
// speed wide) and the car sits near the middle, so the board is on screen about 18 to 27 m before
// the car reaches it, whichever way the road runs (measured, tools/scratch/dk-shots.mjs look):
// from there to the lip is 1.6 s or more
export const SIGN_BEFORE_S = 1;
// the menu categories that get boards: stages (rally, Dakar), hill climbs and public roads;
// circuits, rallycross, ovals and test grounds do not (their jumps are built ramps, seen)
const SIGNED_CATS = new Set(['rally', 'hillclimb', 'roads']);

/**
 * Whether a level gets boards: a stage, hill climb or public road, and not a Dakar stage (open
 * desert, no roadside signs; its dips are shallow undulations).
 * @param level the level
 * @returns true when it does
 */
export function isSignedLevel(level: Level): boolean {
  return SIGNED_CATS.has(menuCatOf(level)) && !level.dakar;
}
// m: the board's centre past the road's edge (the stage chevrons stand 5 to 6 m past it)
const SIGN_OUT_M = 5;
// m: the least road distance between two boards, and the steps a board slides along the road to
// clear a prop: earlier (a longer warning) up to 30 m, later up to 9 m
const SIGN_APART_M = 25, SLIDE_M = 3;
const SLIDES_M = [0, -3, 3, -6, 6, -9, 9, -12, -15, -18, -21, -24, -27, -30];
// (the board is SIGN_SIZE_K of a chevron board's size - 0.6, so 1.92 x 0.48 m; owner 12-16:
// "slightly too big" - drawn by render/crestsign.ts; the loose object under it is the chevron's)
// m: the board's drawn half length (across the road) and half breadth: 3.2 x 0.8 m at the
// chevron's scale of 1.6, times SIGN_SIZE_K; the margin kept clear round it
const SIGN_HALF_LONG_M = 2.56 * SIGN_SIZE_K, SIGN_HALF_SHORT_M = 0.65 * SIGN_SIZE_K;
const MARGIN_M = 0.6;
// a loose object's radius (a bale's), a prop with none; a tree's canopy as a share of its size
const STAND_M = 0.4, BALE_M = 0.8, CANOPY_K = 0.4;
// radians: a bend of more than this over the span puts the board on its outside
const BEND_RAD = 0.1;
// m along the road either side: the bend the board's side is read from
const BEND_SPAN_M = 30;

// the levels whose boards are laid (once each)
const LAID = new WeakSet<Level>();

/** One severe spot of a road. */
export interface Spot {
  kind: 'crest' | 'dip';
  /** Road distance of the lip (the first point the car leaves the ground) or the dip's worst, m. */
  at: number;
  /** A crest: seconds airborne at the speed asked; a dip: the axle load reached (times weight). */
  value: number;
  /** A crest: the greatest height over the road in the flight, m. */
  upM?: number;
}

/**
 * Ground heights along a road, one every STEP_M, from the level's own ground.
 * @param sub the road
 * @param endDist the road distance the course ends at, m
 * @returns heights, m
 */
export function roadHeights(sub: Subtrack, endDist: number): number[] {
  const out: number[] = [];
  for (let dist = 0; dist < endDist; dist += STEP_M) {
    const pose = onTrackSmooth(sub, dist, 0);
    out.push(heightAt(pose.x, pose.y));
  }
  return out;
}

/** One axle of the reference car: its ride (physics/loads.ts) as it crosses the ground. */
interface Axle { ahead: number; z: number; zv: number; prev: number; free: boolean }

/**
 * Steps one axle's spring (physics/loads.ts susp: the body follows the ground through a spring and
 * a damper, in free flight when the ground is DROOP_M below it).
 * @param axle the axle
 * @param ground the ground under it now, m
 * @param spring the spring's angular frequency squared and the damper's coefficient
 * @param grav the vertical gravity, m/s2
 * @returns the axle's load, times its weight (0 in the air)
 */
function stepAxle(axle: Axle, ground: number, spring: [number, number], grav: number): number {
  const groundV = (ground - axle.prev) / STEP_S;
  axle.prev = ground;
  axle.free = axle.z - DROOP_M > ground;
  if (axle.free) {
    axle.zv -= grav * STEP_S;
    axle.z += axle.zv * STEP_S;
    return 0;
  }
  const accel = spring[0] * (ground - axle.z) + spring[1] * (groundV - axle.zv);
  const load = Math.min(LOAD_MAX, Math.max(0, 1 + accel / grav));
  axle.zv += Math.max(accel, -grav) * STEP_S;
  axle.z += axle.zv * STEP_S;
  if (axle.z < ground - 0.12) axle.z = ground - 0.12;
  return load;
}

/** What the reference car's ride reports at each step: where, the worst axle load, in the air. */
type RideStep = (dist: number, load: number, isAir: boolean, upM: number) => void;

/**
 * Drives the reference car over a ground profile at a steady speed, its two axles through their
 * springs (the loads.ts model, which is what crestcheck measures: a sharp lip kicks the body up
 * past the ground's own slope).
 * @param heights ground heights every STEP_M, m
 * @param speed the car's speed along the road, m/s
 * @param closed true when the road is a lap (the profile wraps)
 * @param onStep told every step
 */
function rideOver(heights: number[], speed: number, closed: boolean, onStep: RideStep) {
  const count = heights.length, grav = GRAVITY * VERT_G;
  const car = spec(SIGN_CAR), ang = 2 * Math.PI * (car.susF ?? 1.4);
  const spring: [number, number] = [ang * ang, 2 * (car.susZ ?? 0.38) * ang];
  const ground = (pos: number) => {
    const clamped = closed ? ((pos % count) + count) % count : Math.min(count - 1.001,
      Math.max(0, pos));
    const low = Math.floor(clamped);
    return heights[low] + (heights[(low + 1) % count] - heights[low]) * (clamped - low);
  };
  const axles: Axle[] = [car.lf, -car.lr].map((ahead) => ({ ahead, z: ground(ahead),
    zv: 0, prev: ground(ahead), free: false }));
  for (let time = 0, dist = 0; dist < count * STEP_M; time += STEP_S, dist = speed * time) {
    const loads = axles.map((axle) => stepAxle(axle, ground((dist + axle.ahead) / STEP_M),
      spring, grav));
    onStep(dist, Math.max(...loads), axles.every((axle) => axle.free),
      axles[0].z - ground((dist + axles[0].ahead) / STEP_M));
  }
}

/**
 * The severe crests and dips of a ground profile (the rule in this file's header).
 * @param heights ground heights every STEP_M, m
 * @param speed the car's speed along the road, m/s
 * @param closed true when the road is a lap (the profile wraps)
 * @returns the spots, by road distance
 */
export function severeSpots(heights: number[], speed: number, closed = false): Spot[] {
  const crests: Spot[] = [], dips: Spot[] = [];
  let air: { from: number; time: number; up: number } | null = null, worst: Spot | null = null;
  let landedAt = -Infinity;
  const depthAt = (dist: number) => {
    const index = Math.round(dist / STEP_M), around = (idx: number) =>
      heights[Math.min(heights.length - 1, Math.max(0, idx))];
    return (around(index - DIP_SPAN_M) + around(index + DIP_SPAN_M)) / 2 - around(index);
  };
  rideOver(heights, speed, closed, (dist, load, isAir, upM) => {
    if (isAir) {
      air = air || { from: dist, time: 0, up: 0 };
      air.time += STEP_S;
      air.up = Math.max(air.up, upM);
    }
    else if (air) {
      if (air.time >= LANDING_AIR) crests.push({ kind: 'crest', at: air.from, value: air.time,
        upM: air.up });
      landedAt = dist;
      air = null;
    }
    const isHard = load >= DIP_LOAD_K && depthAt(dist) >= DIP_DEPTH_M
      && dist - landedAt > LANDING_RUN_M;
    if (isHard && (!worst || load > worst.value)) worst = { kind: 'dip', at: dist, value: load };
    else if (!isHard && worst && dist - worst.at > DIP_SPAN_M) {
      dips.push(worst);
      worst = null;
    }
  });
  if (worst) dips.push(worst);
  return [...crests, ...oneDipEach(dips, crests)].sort((one, two) => one.at - two.at);
}

/**
 * The dips to sign: one in each SIGN_APART_M (the worse), none on a lip's face (that is part of
 * the jump: its own board covers it).
 * @param dips the dips found
 * @param crests the crests found
 * @returns the dips kept
 */
function oneDipEach(dips: Spot[], crests: Spot[]): Spot[] {
  const kept: Spot[] = [];
  for (const dip of dips) {
    if (crests.some((crest) => crest.at > dip.at && crest.at - dip.at < LANDING_RUN_M)) continue;
    const last = kept[kept.length - 1];
    if (!last || dip.at - last.at >= SIGN_APART_M) kept.push(dip);
    else if (dip.value > last.value) kept[kept.length - 1] = dip;
  }
  return kept;
}

/**
 * The road's turn near a distance (which side a bend's outside is), + left.
 * @param sub the road
 * @param dist road distance, m
 * @returns radians turned over BEND_SPAN_M either side
 */
function bendNear(sub: Subtrack, dist: number): number {
  const total = sub.totalDist;
  const before = onTrackSmooth(sub, Math.max(0, dist - BEND_SPAN_M), 0).h;
  const after = onTrackSmooth(sub, Math.min(total - 1, dist + BEND_SPAN_M), 0).h;
  return Math.atan2(Math.sin(after - before), Math.cos(after - before));
}

/** What stands on the ground a board might: a point and its radius, m. */
type Stand = [number, number, number];

/**
 * What props and loose objects occupy, as points with a radius: a tree its canopy, a prop with a
 * length and breadth (a crowd, a board) its rectangle sampled every metre, a loose object a disc.
 * @param props the level's props
 * @param cones the level's loose objects
 * @returns the points
 */
function standsOf(props: Prop[], cones: Cone[]): Stand[] {
  const out: Stand[] = [];
  for (const prop of props) {
    if (!prop.w || !prop.h) {
      out.push([prop.x, prop.y, (prop.s ?? STAND_M) * CANOPY_K]);
      continue;
    }
    const cosR = Math.cos(prop.rot || 0), sinR = Math.sin(prop.rot || 0);
    for (let along = -prop.w / 2; along <= prop.w / 2 + 0.01; along += 1) {
      for (const across of [-prop.h / 2, prop.h / 2]) {
        out.push([prop.x + cosR * along - sinR * across, prop.y + sinR * along + cosR * across, 0]);
      }
    }
  }
  for (const cone of cones) out.push([cone.x, cone.y, cone.kind === 'bale' ? BALE_M : STAND_M]);
  return out;
}

/**
 * Whether a board at a pose is clear of the road and of everything standing near it (the
 * board's whole footprint, with a margin, against each point).
 * @param sub the road
 * @param pose the board's centre and heading
 * @param stands what stands about (standsOf)
 * @returns true when it is clear
 */
function isSignSpotClear(sub: Subtrack, pose: { x: number; y: number; h: number },
  stands: Stand[]) {
  if (querySubtrack(sub, pose.x, pose.y).dist < sub.width / 2 + SIGN_OUT_M * 0.5) return false;
  const cosH = Math.cos(pose.h), sinH = Math.sin(pose.h);
  return !stands.some(([pointX, pointY, radius]) => {
    const dx = pointX - pose.x, dy = pointY - pose.y;
    // (in the board's frame: across the road is its long side)
    const across = dx * -sinH + dy * cosH, along = dx * cosH + dy * sinH;
    return Math.abs(across) < SIGN_HALF_LONG_M + MARGIN_M + radius
      && Math.abs(along) < SIGN_HALF_SHORT_M + MARGIN_M + radius;
  });
}

/**
 * The warning boards of a road: a PAIR before each severe spot, one each side of the road at the
 * same distance, as real warning signs often are (owner 12-16); where only one side is clear,
 * that one alone, as chevron boards.
 * @param sub the road
 * @param spots its severe spots
 * @param props the level's props (kept clear of)
 * @param cones the level's loose objects (kept clear of)
 * @param closed true when the road is a lap
 * @returns the boards
 */
export function signsFor(sub: Subtrack, spots: Spot[], props: Prop[], cones: Cone[],
  closed: boolean): Cone[] {
  const out: Cone[] = [], used: number[] = [], total = sub.totalDist;
  const stands = standsOf(props, cones);
  for (const spot of spots) {
    const base = spot.at - SIGN_BEFORE_S * SIGN_SPEED_MPS;
    // (the first slide with both sides clear; failing that, the first with one side: the outside
    // of a bend, else the left, the side the game drives on)
    let lone: { dist: number; side: number } | null = null, pair: number | null = null;
    for (const slide of SLIDES_M) {
      const dist = base + slide;
      if (!closed && dist < SLIDE_M) continue;
      const wrapped = ((dist % total) + total) % total, bend = bendNear(sub, wrapped);
      if (used.some((other) => Math.abs(other - wrapped) < SIGN_APART_M)) continue;
      const first = Math.abs(bend) > BEND_RAD ? -Math.sign(bend) : 1;
      const clear = [first, -first].filter((one) => isSignSpotClear(sub,
        onTrackSmooth(sub, wrapped, one * (sub.width / 2 + SIGN_OUT_M)), stands));
      if (clear.length === 2) {
        pair = wrapped;
        break;
      }
      if (clear.length && !lone) lone = { dist: wrapped, side: clear[0] };
    }
    const spotDist = pair ?? lone?.dist;
    if (spotDist === undefined) continue;
    for (const side of pair !== null ? [1, -1] : [lone!.side]) {
      const pose = onTrackSmooth(sub, spotDist, side * (sub.width / 2 + SIGN_OUT_M));
      out.push({ kind: 'chevron', x: pose.x, y: pose.y, rot: pose.h + Math.PI / 2,
        face: spot.kind });
      stands.push([pose.x, pose.y, SIGN_HALF_LONG_M]);
    }
    used.push(spotDist);
  }
  return out;
}

/**
 * The road distance a level's course ends at: a stage's finish, else the road's end before any
 * ghost segment (the stop zone and run-up are no course).
 * @param level the level
 * @param sub its road
 * @returns m
 */
export function courseEndOf(level: Level, sub: Subtrack): number {
  return Math.min(sub.totalDist, level.stage?.finish ?? sub.ghost?.d0 ?? sub.totalDist);
}

/**
 * The crest and dip boards for the current level (it must be the active one: the ground is read
 * through terrain.ts), laid once.
 * @param level the level
 */
export function crestSignPass(level: Level): void {
  const sub = level.subtrack;
  if (!FIX.crestsign || !sub || LAID.has(level) || level._hw
    || !isSignedLevel(level)) return;
  LAID.add(level);
  const closed = Math.hypot(sub.pts[0].x - sub.pts[sub.pts.length - 1].x,
    sub.pts[0].y - sub.pts[sub.pts.length - 1].y) < sub.width * 2 && !sub.ghost;
  const spots = severeSpots(roadHeights(sub, courseEndOf(level, sub)), SIGN_SPEED_MPS, closed);
  level.cones = [...(level.cones || []),
    ...signsFor(sub, spots, level.props || [], level.cones || [], closed)];
  // (state.ts holds the level's lists by reference: point it at the new one)
  setActiveLevel(level);
}
