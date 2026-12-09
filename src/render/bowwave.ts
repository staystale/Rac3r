// render/bowwave.ts - THE BOW RIPPLE (?bowwave): one thin ripple line, a gentle arc of faint dots
// just ahead of a car's nose while its front wheels are in standing liquid, drawn by the same
// ring puffs as the other ripples (render/fxroom.ts drawRing) into the same pool. It is a
// travelling WAVE with its own speed (WAVE_MPS, shallow water): while the car goes at least that
// fast the ripple sits on the nose and rides with it; when the car slows below it (braking, or
// stopping in the water) the ripple lets go, keeps going ahead at the wave's speed, widens and
// fades over WAVE_LIFE_S, and is laid only where the ground is still the liquid, so it fades
// where the liquid ends. The V spray (watersplash.ts emitBow) and the wheels' ripples are separate.
import type { Puff } from './types.ts';

// m/s: the ripple's own speed over shallow water, about 4 km/h
export const WAVE_MPS = 1.2;
// s: a let-go ripple's life; its arc widens from 1 x to ARC_WIDEN x its radius over it
const WAVE_LIFE_S = 1;
const ARC_WIDEN = 2.2;
// the arc: points, half span about the heading (rad), the radius past the car's half width (m),
// and its middle's distance ahead of the nose (m)
const ARC_POINTS = 9, ARC_SPAN_RAD = 0.87, ARC_MARGIN_M = 0.4, ARC_AHEAD_M = 0.45;
// s: a laid dot lives this long (the arc is laid again every frame while it rides the nose, so
// it moves with the car without smearing); dot half size (m) at a crawl and at full speed
const DOT_LIFE_S = 0.1, DOT_MIN_M = 0.08, DOT_MORE_M = 0.04;
// opacity of the arc at a crawl and at full speed (waterAlpha reads puff.alpha)
const ALPHA_MIN = 0.4, ALPHA_MORE = 0.3;
// the colour: this much white over the liquid's (mixed by the caller), so it reads as a ripple and
// not a crest; muddy water, which hides it, gets more
export const RIPPLE_WHITE = { clear: 0.35, muddy: 0.5 };
// the speed (m/s) at which the arc is at full size and opacity
const FULL_MPS = 28;

/** Emits one puff and returns it (render/particles.ts, as watersplash.ts WaterPuff). */
type Put = (x: number, y: number, look: { rgb: string; size: number; lift: number; life: number;
  grow: number; air: number }, scale: number, vx: number, vy: number) => Puff | null;

/**
 * A car's bow ripple: what the caller sets each frame (the car's heading and body, the front axle's
 * place and, when its wheels are in a liquid, the liquid and the ripple's colour in it), and the
 * ripple's own state (mode, place, age).
 */
export interface Ripple {
  heading: number; halfWidth: number; noseM: number;   // rad; m; the nose past the front axle, m
  axleX: number; axleY: number;   // the middle of the front axle, world, m
  liquid: string;   // the liquid's surface id under the front wheels, '' when they are not in one
  rgb: string;   // the ripple's colour in it, 'r,g,b'
  mode: number; x: number; y: number; angle: number; age: number;
}

// the modes: not there, on the nose, let go and travelling
const NONE = 0, ON_NOSE = 1, LET_GO = 2;
const RIPPLES = new WeakMap<object, Ripple>();
// (the arc's point, reused: no allocation a frame)
const SPOT = [0, 0];

/**
 * A point of the arc.
 * @param wave the arc's middle (x, y) and heading
 * @param radius the arc's radius, m
 * @param angle the point's angle off the heading, rad (0 = dead ahead)
 * @param out written: world x, y of the point
 */
function arcPoint(wave: { x: number; y: number; angle: number }, radius: number, angle: number,
  out: number[]): void {
  // the arc's centre lies (radius - ARC_AHEAD_M) behind its middle point
  const forward = Math.cos(angle) * radius - (radius - ARC_AHEAD_M);
  const left = Math.sin(angle) * radius;
  const cosH = Math.cos(wave.angle), sinH = Math.sin(wave.angle);
  out[0] = wave.x + cosH * forward - sinH * left;
  out[1] = wave.y + sinH * forward + cosH * left;
}

/**
 * Lays one frame of the arc: its faint dots, each only where the ground is the liquid.
 * @param put emits a puff
 * @param wave the ripple (its place, heading, liquid and colour)
 * @param radius the arc's radius now, m
 * @param strength 0..1: its size and opacity
 * @param isLiquid whether a point of the ground is the wave's liquid
 */
function layArc(put: Put, wave: Ripple, radius: number, strength: number,
  isLiquid: (x: number, y: number, liquid: string) => boolean): void {
  for (let point = 0; point < ARC_POINTS; point++) {
    const angle = ARC_SPAN_RAD * (point / (ARC_POINTS - 1) * 2 - 1);
    arcPoint(wave, radius, angle, SPOT);
    if (!isLiquid(SPOT[0], SPOT[1], wave.liquid)) continue;
    const size = DOT_MIN_M + DOT_MORE_M * strength;
    const puff = put(SPOT[0], SPOT[1], { rgb: wave.rgb, size, lift: 0, life: DOT_LIFE_S, grow: 0,
      air: 0 }, 0, 0, 0);
    if (!puff) continue;
    puff.ring = true;
    puff.water = true;
    puff.span = puff.life;
    puff.vx = 0;
    puff.vy = 0;
    puff.alpha = ALPHA_MIN + ALPHA_MORE * strength;
  }
}

/**
 * A car's ripple (made on the first frame).
 * @param key the car
 * @returns its ripple, for the caller to set this frame's inputs on
 */
export function rippleOf(key: object): Ripple {
  let ripple = RIPPLES.get(key);
  if (!ripple) {
    ripple = { heading: 0, halfWidth: 0, noseM: 0, axleX: 0, axleY: 0, liquid: '', rgb: '',
      mode: NONE, x: 0, y: 0, angle: 0, age: 0 };
    RIPPLES.set(key, ripple);
  }
  return ripple;
}

/**
 * One frame of a car's bow ripple (the caller has set its inputs: rippleOf).
 * @param put emits a puff into the pool
 * @param ripple the car's ripple
 * @param speed the car's speed, m/s
 * @param wallDt wall-clock frame time, s
 * @param isLiquid whether a point of the ground is a liquid (watersplash.ts isLiquidAt)
 */
export function stepBowRipple(put: Put, ripple: Ripple, speed: number, wallDt: number,
  isLiquid: (x: number, y: number, liquid: string) => boolean): void {
  const radius = ripple.halfWidth + ARC_MARGIN_M, strength = Math.min(1, speed / FULL_MPS);
  const inLiquid = ripple.liquid !== '';
  if (inLiquid && speed >= WAVE_MPS) {
    ripple.mode = ON_NOSE;
    ripple.angle = ripple.heading;
    ripple.x = ripple.axleX + Math.cos(ripple.heading) * ripple.noseM;
    ripple.y = ripple.axleY + Math.sin(ripple.heading) * ripple.noseM;
    layArc(put, ripple, radius, strength, isLiquid);
    return;
  }
  // (slower than the wave, or out of the liquid: an arc that was on the nose lets go if the car is
  // still in the liquid, else it is not laid again and its last dots fade)
  if (ripple.mode === ON_NOSE) {
    ripple.mode = inLiquid ? LET_GO : NONE;
    ripple.age = 0;
  }
  if (ripple.mode !== LET_GO) return;
  ripple.age += wallDt;
  if (ripple.age >= WAVE_LIFE_S) {
    ripple.mode = NONE;
    return;
  }
  const share = ripple.age / WAVE_LIFE_S;
  ripple.x += Math.cos(ripple.angle) * WAVE_MPS * wallDt;
  ripple.y += Math.sin(ripple.angle) * WAVE_MPS * wallDt;
  layArc(put, ripple, radius * (1 + (ARC_WIDEN - 1) * share), (1 - share) * 0.5, isLiquid);
}
