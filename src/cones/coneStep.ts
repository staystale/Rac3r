// cones/coneStep.ts: one simulation step of the loose objects: motion by mode (roll, flip,
// wobble, flat slide), spin, the floor, the cars' hits, then the object-object collisions.
import { STONE_KINDS } from './stones.ts';
import { FX0, FX1, FY0, FY1, RUNOFF_W } from "../world/bounds.ts";
import { BROKEN, DRAG, REST_V, SLIDE_DECEL_MPS2, SLEEP_V, SPIN_DRAG, TUMBLE_AHEAD_M,
  TUMBLE_EASE, TUMBLE_GUST, TUMBLE_SPINUP_S } from "./coneConsts.ts";
import { hitWalls } from "./coneWalls.ts";
import { carReachM, hitByCar } from "./coneCar.ts";
import { isLongBox } from './coneLong.ts';
import { stepTape } from "./coneTape.ts";
import { FIX } from '../core/fixes.ts';
import { keepsSliding, slideOnGround } from './coneGround.ts';
import { notePartSlide, setSoundClock } from '../crashqueue.ts';
import { OBJ_CELL, cellKey, collideObjects } from "./coneGrid.ts";
import { joinAwake, sleepRested, stillAtRest, wakeIfStirred } from "./coneSleep.ts";
import type { ConesCtx, Loose, ConeCar } from './coneTypes.ts';

/**
 * A rolling tyre: low rolling resistance on the tread edge, wobbling below 3.2 m/s.
 * @param obj the tyre
 * @param dt step seconds
 * @param speed its speed
 */
function moveRoll(obj: Loose, dt: number, speed: number) {
  const decay = Math.exp(-1.4 * dt);
  obj.vx *= decay; obj.vy *= decay;
  obj.rollDist += speed * dt;
  obj.ang = Math.atan2(obj.vy, obj.vx);
  // When speed slows down below 3.2 m/s, the rolling tyre begins to wobble
  if (speed < 3.2) {
    obj.mode = 'wobble';
    obj.wobblePhase = 0;
    obj.wobbleAmp = 0.2;
  }
}

/**
 * A tyre cartwheeling end over end until it settles flat.
 * @param obj the tyre
 * @param dt step seconds
 * @param speed its speed
 */
function moveFlip(obj: Loose, dt: number, speed: number) {
  const decay = Math.exp(-2.2 * dt);
  obj.vx *= decay; obj.vy *= decay;
  obj.flipPhase += obj.flipSpeed * dt;
  obj.flipSpeed *= Math.exp(-1.6 * dt);
  if (Math.abs(obj.flipSpeed) < 1.8 || speed < 1.2) {
    obj.mode = 'flat';
    obj.down = 1.0;
  }
}

/**
 * A precessing Euler disc wobble before settling flat.
 * @param ctx the cones context
 * @param obj the tyre
 * @param dt step seconds
 * @param speed its speed
 */
function moveWobble(ctx: ConesCtx, obj: Loose, dt: number, speed: number) {
  const decay = Math.exp(-2.6 * dt);
  obj.vx *= decay; obj.vy *= decay;
  obj.wobbleAmp = Math.min(1.0, obj.wobbleAmp + dt * 1.6);
  obj.wobblePhase += dt * (16 + obj.wobbleAmp * 18);
  if (speed < 0.35 || obj.wobbleAmp >= 0.95) {
    obj.mode = 'flat';
    obj.down = 1.0;
    if (ctx.hits.length < 24) ctx.hits.push({ x: obj.x, y: obj.y, speed: 2, kind: 'tyre' });
  }
}

/**
 * A flat-sliding object's drag by kind, 1/s.
 * @param obj the object
 * @returns the exponential drag rate
 */
function dragOf(obj: Loose): number {
  return (obj.kind === 'banger' || obj.kind === 'caravan' || obj.kind
      === 'podium' || obj.kind === 'bale' || obj.kind === 'straw' || obj.kind === 'cow'
      || obj.kind === 'cushion')
      ? 6.5
    : obj.kind === 'tyrestack' || obj.kind === 'sheep' ? 4.5 : obj.kind === 'tyre' ? 3.8
        : obj.kind === 'barrel' ? 1.6 : obj.kind === 'tarp' ? 5 : BROKEN.has(obj.kind) ? 7
        : STONE_KINDS[obj.kind] ? STONE_KINDS[obj.kind].drag : DRAG;
}

/**
 * Flat sliding (tyre, cone, banger, caravan): drag by kind.
 * @param obj the object
 * @param dt step seconds
 */
function moveFlat(obj: Loose, dt: number) {
  const dragVal = dragOf(obj);
  // (?loosesurf: the ground under it and its slope: cones/coneGround.ts)
  if (FIX.loosesurf) { slideOnGround(obj, dt, dragVal); return; }
  // (a loose thing sliding on the ground slows at a constant friction, not by a share of its
  // speed)
  if (dragVal === DRAG) {
    const speed = Math.hypot(obj.vx, obj.vy);
    if (speed > 0) {
      const keep = Math.max(0, speed - SLIDE_DECEL_MPS2 * dt) / speed;
      obj.vx *= keep; obj.vy *= keep;
    }
    return;
  }
  const decay = Math.exp(-dragVal * dt);
  obj.vx *= decay; obj.vy *= decay;
}

/**
 * A TUMBLEWEED's breeze: snagged until a car comes in time to cross before it, then
 * easing to its breeze as it gusts, hopping the low barriers (MEASURED, _desertjunkshot.mjs: on
 * the dual carriageway all 5 seen stopped at the central reservation), and rolling (rollDist:
 * render/props/tumbleweed.ts hops and turns it by it).
 * @param obj the tumbleweed
 * @param cars the cars
 * @param dt step seconds
 * @param clock sim time, s
 */
function blowTumbleweed(obj: Loose, cars: ConeCar[], dt: number, clock: number) {
  if (!obj.wind) return;
  if (!obj.blowing) {
    // (in time to cross in front of the car: TUMBLE_AHEAD_M off, and its way in the lead)
    const lead = (obj.lead || 0) + TUMBLE_SPINUP_S;
    if (!cars.some((car) => (car.x - obj.x) ** 2 + (car.y - obj.y) ** 2 < (TUMBLE_AHEAD_M
      + Math.hypot(car.vx, car.vy) * lead) ** 2)) return;
    obj.blowing = true;
    // (up off the ground with the gust: over the low barriers - a central reservation, armco -
    // not the tall ones, a rock wall, a catch fence: coneWalls.ts)
    obj.over = true;
  }
  // (each its own gusts, by its home spot)
  const gust = 1 + TUMBLE_GUST * Math.sin(clock * 1.7 + (obj.hx || 0) * 0.37 + (obj.hy || 0)
    * 0.21), ease = 1 - Math.exp(-TUMBLE_EASE * dt);
  obj.vx += (obj.wind[0] * gust - obj.vx) * ease;
  obj.vy += (obj.wind[1] * gust - obj.vy) * ease;
  obj.rollDist += Math.hypot(obj.vx, obj.vy) * dt;
}

/**
 * Integrate one object's movement based on its simulation mode, then stop it or bounce it off
 * the walls.
 * @param ctx the cones context
 * @param obj the object
 * @param dt step seconds
 * @param speed its speed at the start of the step
 */
function integrate(ctx: ConesCtx, obj: Loose, dt: number, speed: number) {
  obj.x += obj.vx * dt; obj.y += obj.vy * dt;

  if (obj.mode === 'roll') moveRoll(obj, dt, speed);
  else if (obj.mode === 'flip') moveFlip(obj, dt, speed);
  else if (obj.mode === 'wobble') moveWobble(ctx, obj, dt, speed);
  // (a tumbleweed goes with its breeze: blowTumbleweed)
  else if (obj.kind !== 'tumbleweed') moveFlat(obj, dt);

  // (a tyre sliding flat stops sooner, at SLEEP_V)
  const restAt = obj.kind === 'tyre' && obj.mode === 'flat' ? SLEEP_V : REST_V;
  // (?loosesurf: a thing at rest on a slope steeper than its ground's friction keeps sliding)
  const rests = speed < restAt && !(FIX.loosesurf && keepsSliding(obj, restAt));
  if (rests) { obj.vx = 0; obj.vy = 0; obj.over = false; obj.overTried = false; }
  else hitWalls(obj);
}

// the share of its speed a loose object keeps off the run-off fence (the cars': obstacles.ts)
const FENCE_E = 0.35;

/**
 * The loose objects' edge is the run-off FENCE, as the cars' (obstacles.ts fenceClamp),
 * not the floor edge. The floor edge is where the kerb ends (the kerb is the KERB_W strip inside
 * it, a low hump: world/wear.ts groundAt), so clamping there lined every fast cone up on the
 * kerb's outer edge as if the kerb were a wall. Past it lie the verge and the gravel, the object
 * keeps sliding on them, and only the fence stops it, with a little bounce.
 * @param obj the object
 */
function fenceStop(obj: Loose) {
  const reach = obj.r || 0.3;
  const lowX = FX0 - RUNOFF_W + reach, highX = FX1 + RUNOFF_W - reach,
      lowY = FY0 - RUNOFF_W + reach, highY = FY1 + RUNOFF_W - reach;
  if (obj.x < lowX || obj.x > highX) {
    if (obj.vx * (obj.x > highX ? 1 : -1) > 0) obj.vx *= -FENCE_E;
    obj.x = obj.x > highX ? highX : lowX;
  }
  if (obj.y < lowY || obj.y > highY) {
    if (obj.vy * (obj.y > highY ? 1 : -1) > 0) obj.vy *= -FENCE_E;
    obj.y = obj.y > highY ? highY : lowY;
  }
}

/**
 * Move one object for the step and test it against every car if it is moving.
 * @param ctx the cones context
 * @param obj the object
 * @param cars the cars
 * @param dt step seconds
 * @param newTyres receives the tyres a burst stack throws out
 */
function stepObject(ctx: ConesCtx, obj: Loose, cars: ConeCar[], dt: number, newTyres: Loose[]) {
  if (obj.kind === 'tumbleweed') blowTumbleweed(obj, cars, dt, ctx.clock);
  if (stillAtRest(obj)) return;
  const speed = Math.hypot(obj.vx, obj.vy);
  // (a part sliding along the ground, or pushed by a car: the quiet part scrape, crashqueue.ts)
  if (obj.part) notePartSlide(obj, speed);

  if (obj.vx || obj.vy) integrate(ctx, obj, dt, speed);

  if (obj.spin) {
    obj.ang += obj.spin * dt;
    obj.spin *= Math.exp(-SPIN_DRAG * dt);
    if (Math.abs(obj.spin) < 0.05) obj.spin = 0;
  }

  if (obj.down > 0 && obj.down < 1) obj.down = Math.min(1, obj.down + dt * 6);
  fenceStop(obj);

  // MOVING (or not yet re-filed) objects test every car here; RESTING ones are found per car
  // from the grid below (MEASURED, 5 AI on
  // Thruston: testing all ~1100 objects against all 6 cars was 18 % of the frame)
  if (obj.vx || obj.vy || obj._ck !== cellKey(obj.x, obj.y) || isLongBox(obj)) {
    for (let carIndex = 0; carIndex < cars.length; carIndex++)
      hitByCar(ctx, obj, cars[carIndex], newTyres);
    obj._restX = undefined;
  } else { obj._restX = obj.x; obj._restY = obj.y; obj._restCk = obj._ck; }
}

// the resting objects near a car this step (reused)
const CANDIDATES: Loose[] = [];

/**
 * Test every car against the resting objects in the 5x5 cells around it.
 * @param ctx the cones context
 * @param cars the cars
 * @param newTyres receives the tyres a burst stack throws out
 */
function hitRestingObjects(ctx: ConesCtx, cars: ConeCar[], newTyres: Loose[]) {
  for (let carIndex = 0; carIndex < cars.length; carIndex++) {
    // (one list reused, not one made per car per step)
    const cand = CANDIDATES;
    cand.length = 0;
    const car = cars[carIndex], gridX = Math.floor(car.x / OBJ_CELL), gridY = Math.floor(car.y
        / OBJ_CELL), ring = Math.max(2, Math.ceil(carReachM(car) / OBJ_CELL));
    for (let cellX = gridX - ring; cellX <= gridX + ring; cellX++) for (let cellY = gridY - ring;
      cellY <= gridY + ring; cellY++) {
      const cell = ctx.restGrid.get(cellX * 65536 + cellY); if (!cell) continue;
      for (let slot = 0; slot < cell.length; slot++) {
        const other = cell[slot];
        if (!other.vx && !other.vy && other._ck === cellKey(other.x, other.y)
          && !isLongBox(other)) cand.push(other);
      }
    }
    // IN LIST ORDER (MEASURED: grid-cell order changed which stack the car met first — each hit
    // slows the car — and a Stock Car wall
    // crash knocked on 9-11 objects instead of 15, tools/objcheck). _n = a fixed creation index.
    cand.sort((left, right) => left._n! - right._n!);
    for (const other of cand) {
      hitByCar(ctx, other, car, newTyres);
      wakeIfStirred(ctx, other);
    }
  }
}

// the cars stepCones meets objects with this step (reused)
const GROUND_CARS: ConeCar[] = [];

/**
 * step(car | [cars], dt): objects integrate ONCE per step, then are tested against every car.
 * @param ctx the cones context
 * @param carOrCars one car or an array of cars
 * @param dt step seconds
 */
export function stepCones(ctx: ConesCtx, carOrCars: ConeCar | ConeCar[], dt: number) {
  ctx.clock += dt;   // sim time: distinct-impact counting (chevrons / flags)
  setSoundClock(ctx.clock);
  // the cars on the ground only: one over a bridge (or in a tunnel) never meets what lies on the
  // ground beneath it (world/crossings.ts) - into a reused list, no allocation a step
  const given = Array.isArray(carOrCars) ? carOrCars : [carOrCars], cars = GROUND_CARS;
  cars.length = 0;
  for (const car of given) if ((car.crossing ?? -1) < 0) cars.push(car);
  if (ctx.sections.length) stepTape(ctx, cars);
  const newTyres: Loose[] = [];

  // the awake objects only (coneSleep.ts)
  for (const obj of ctx.awake) stepObject(ctx, obj, cars, dt, newTyres);

  hitRestingObjects(ctx, cars, newTyres);
  if (newTyres.length > 0) {
    for (const tyre of newTyres) tyre._n = ctx.nextN++;
    ctx.list.push(...newTyres);
    for (const tyre of newTyres) joinAwake(ctx, tyre);
  }
  if (ctx.objectHits) collideObjects(ctx);
  sleepRested(ctx);
}

