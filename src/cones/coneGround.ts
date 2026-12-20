// cones/coneGround.ts: THE GROUND UNDER A LOOSE OBJECT (?loosesurf). A moving object reads the
// same surface the cars' wheels read (world/wear.ts wheelSurfaceAt: worn cell, cover, puddle,
// rain) and the same height field (world/terrain.ts, as applyGround's slope: three heights), at
// most once per RESAMPLE_M of travel and never for a sleeping object, and
//   - its flat slide's friction scales by that ground (ice far, sand and grass sooner, a puddle
//     drags): SLIDE_DECEL_MPS2 was set for tarmac;
//   - gravity along the slope speeds it downhill and slows it climbing; one that comes to rest
//     on a slope steeper than its ground's friction keeps sliding.
// Off, none of this runs.
import { SURFACES } from '../world/surfaces.ts';
import { surfaceById } from '../world/wet.ts';
import { LOOKUP_STEP, wheelSurfaceAt } from '../world/wear.ts';
import { heightAt } from '../world/terrain.ts';
import { DRAG, SLIDE_DECEL_MPS2 } from './coneConsts.ts';
import type { GroundRead, Loose } from './coneTypes.ts';

// m/s2: gravity (the cars' slope force is weight x gradient: world/wear.ts applySlopeForces)
const GRAVITY_MPS2 = 9.81;
// m of travel between two ground reads: the cars' slope step is 0.3 m and a wear cell 1.5 m, so a
// finer read sees nothing new (at 25 m/s one read per two 120 Hz steps)
const RESAMPLE_M = 0.25;
// grip below which a surface that is not hard is a slick layer (ice 0.12, damp snow 0.26) and
// its grip rules the slide; above it (grass 0.47, gravel 0.62, sand 0.55, snow 0.32) the ground
// is loose and an object digs into it
const LOOSE_MU_MIN = 0.30;
// m/s2 added to the slide's friction on loose ground: an object on grass or gravel stops about
// 40 % sooner than on tarmac (a tarmac slide is 4.5)
const LOOSE_DIG_MPS2 = 1.8;
// m/s2 added per unit of the surface table's plough (sand 1.9, snow 1.0, mud, a puddle's +0.6):
// the table's drag of a wheel pushing through it, here of a body: sand stops in about 40 % of the
// tarmac distance, a puddle on tarmac in about 70 %
const PLOUGH_DECEL_MPS2 = 3.0;
// m/s of the speed a thing kept sliding on a slope is given when it would have been snapped to
// rest, as a multiple of the rest speed, so the next step does not snap it again
const KEEP_MOVING_X = 2;

/**
 * Reads the ground under an object into its _g: friction and slope, again only after it has
 * moved RESAMPLE_M since the last read (the object's own record, made once, never per frame).
 * @param obj the moving object
 * @returns its ground read
 */
export function readGround(obj: Loose): GroundRead {
  let read = obj._g;
  if (!read) read = obj._g = { x: NaN, y: NaN, decel: SLIDE_DECEL_MPS2, scale: 1, gx: 0, gy: 0 };
  const dx = obj.x - read.x, dy = obj.y - read.y;
  if (dx * dx + dy * dy < RESAMPLE_M * RESAMPLE_M) return read;
  read.x = obj.x; read.y = obj.y;
  const surface = wheelSurfaceAt(obj.x, obj.y);
  // (standing water: the friction of what is under it, then the water's own drag by its plough)
  const base = surface.id === 'puddle' && surface.under ? surfaceById(surface.under) : surface;
  let decel = base.hard || base.mu < LOOSE_MU_MIN
    ? SLIDE_DECEL_MPS2 * base.mu / SURFACES.tarmac.mu : SLIDE_DECEL_MPS2 + LOOSE_DIG_MPS2;
  decel += (surface.plough || 0) * PLOUGH_DECEL_MPS2;
  read.decel = decel;
  read.scale = decel / SLIDE_DECEL_MPS2;
  const height = heightAt(obj.x, obj.y);
  let gradX = (heightAt(obj.x + LOOKUP_STEP, obj.y) - height) / LOOKUP_STEP,
    gradY = (heightAt(obj.x, obj.y + LOOKUP_STEP) - height) / LOOKUP_STEP;
  // (capped at 45 degrees, as the cars')
  const steep = Math.hypot(gradX, gradY);
  if (steep > 1) { gradX /= steep; gradY /= steep; }
  read.gx = -GRAVITY_MPS2 * gradX;
  read.gy = -GRAVITY_MPS2 * gradY;
  return read;
}

/**
 * Gravity along the slope into a moving object's velocity. A constant-friction slide takes all
 * of it (its friction clamps it to rest). An exponential-drag kind has no static friction, so on
 * a slope its ground holds it takes only the part that slows its climb, and on a slope that
 * beats its ground the part beyond friction.
 * @param obj the object
 * @param read its ground
 * @param dt step seconds
 * @param isConstant true for a constant-friction slide
 */
function pullDownhill(obj: Loose, read: GroundRead, dt: number, isConstant: boolean) {
  const pull = Math.hypot(read.gx, read.gy);
  if (pull <= 0) return;
  if (isConstant) {
    obj.vx += read.gx * dt; obj.vy += read.gy * dt;
  } else if (pull > read.decel) {
    const net = 1 - read.decel / pull;
    obj.vx += read.gx * net * dt; obj.vy += read.gy * net * dt;
  } else {
    const speed = Math.hypot(obj.vx, obj.vy);
    const along = speed > 0 ? (read.gx * obj.vx + read.gy * obj.vy) / speed : 0;
    if (along < 0) { obj.vx += along * obj.vx / speed * dt; obj.vy += along * obj.vy / speed * dt; }
  }
}

/**
 * Flat sliding on the ground under it: the kind's drag scaled by the ground, the slope's pull.
 * @param obj the object
 * @param dt step seconds
 * @param dragVal the kind's drag (dragOf); DRAG means the constant friction
 */
export function slideOnGround(obj: Loose, dt: number, dragVal: number) {
  const read = readGround(obj);
  const isConstant = dragVal === DRAG;
  pullDownhill(obj, read, dt, isConstant);
  if (isConstant) {
    const speed = Math.hypot(obj.vx, obj.vy);
    if (speed > 0) {
      const keep = Math.max(0, speed - read.decel * dt) / speed;
      obj.vx *= keep; obj.vy *= keep;
    }
    return;
  }
  const decay = Math.exp(-dragVal * read.scale * dt);
  obj.vx *= decay; obj.vy *= decay;
}

/**
 * Whether an object about to be snapped to rest is on a slope steeper than its ground's
 * friction: then it is given a downhill nudge instead and keeps sliding. The one decision at
 * rest, so a resting object is never polled.
 * @param obj the object
 * @param restSpeed the speed under which it would rest, m/s
 * @returns true when it keeps sliding
 */
export function keepsSliding(obj: Loose, restSpeed: number): boolean {
  if (obj.mode === 'roll' || obj.mode === 'flip' || obj.mode === 'wobble'
    || obj.kind === 'tumbleweed') return false;
  const read = readGround(obj), pull = Math.hypot(read.gx, read.gy);
  if (pull <= read.decel) return false;
  obj.vx = read.gx / pull * restSpeed * KEEP_MOVING_X;
  obj.vy = read.gy / pull * restSpeed * KEEP_MOVING_X;
  return true;
}
