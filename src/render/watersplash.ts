// render/watersplash.ts - WHEELS IN STANDING LIQUID (?watersplash): a puddle, a ford, a splash
// cover or spilled oil. The ground's own spray (dust, mud, snow: world/surfaces.ts) is untouched;
// this adds, per wheel actually in the liquid, scaled by the car's speed: ripple rings spreading
// from the wheel, a spray of droplets flung sideways, and - when a front wheel is in it - a V bow
// wave behind the nose. Slow (under SLOW_MPS) only the bow wave. Everything goes in the existing
// puff pool (render/particles.ts emitPuff); the colour comes from the liquid (puddleWater by the
// ground under it, covers.ts; oil dark). A frozen puddle (ice under it) throws nothing.
import { puddleWater } from './ground/covers.ts';
import type { RenderWheel } from './types.ts';

// m/s: under this (about 20 km/h) a crossing makes only the bow wave; the speed that gives the
// full spray and the car speed past which more adds nothing
const SLOW_MPS = 5.5, FULL_MPS = 28;
// a wheel's droplets a second, its ripple rings a second and the bow wave's puffs a second, at
// full speed
const DROPS_PER_S = 110, RINGS_PER_S = 14, BOW_PER_S = 90;
// the V's half-angle share: how much of the bow puffs' speed goes sideways against backwards
const BOW_SIDE = 0.55, BOW_BACK = 0.8;
const OIL_RGB = '34,28,40', WHITE = 255;

/** Emits one puff and returns it (render/particles.ts). */
export type WaterPuff = (x: number, y: number, look: {
  rgb: string; size: number; lift: number; life: number; grow: number; air: number },
  scale: number, vx: number, vy: number) => {
  vx: number; vy: number; ring?: boolean; alpha?: number } | null;

/** The wheels' leftover emissions between frames, per car. */
const DEBTS = new WeakMap<object, number[]>();

/**
 * The 'r,g,b' of an 'rgba(r,g,b,a)' colour, mixed toward white.
 * @param css the colour
 * @param white how much white, 0..1
 * @returns 'r,g,b'
 */
function mixWhite(css: string, white: number): string {
  const parts = (css.match(/[\d.]+/g) || ['78', '100', '140']).slice(0, 3).map(Number);
  return parts.map((part) => Math.round(part + (WHITE - part) * white)).join(',');
}

/**
 * Whether a wheel is in standing liquid that splashes, and what colour it is.
 * @param wheel the wheel
 * @returns 'r,g,b' of the liquid, or null (dry, or frozen)
 */
export function liquidOf(wheel: RenderWheel): string | null {
  if (!wheel.liquid || wheel.under === 'ice') return null;
  if (wheel.liquid === 'oil') return OIL_RGB;
  return mixWhite(puddleWater(wheel.under || ''), 0);
}

/**
 * This frame's ripples, droplets and bow wave for one car.
 * @param put emits a puff into the pool
 * @param car the car (position, velocity, heading, key for debts)
 * @param car.x world x
 * @param car.y world y
 * @param car.vx velocity x, m/s
 * @param car.vy velocity y, m/s
 * @param car.heading rad
 * @param wheels its four wheels (render/particles.ts wheelsOf)
 * @param wallDt wall-clock frame time, s
 */
export function emitWater(put: WaterPuff, car: { x: number; y: number; vx: number; vy: number;
  heading: number }, wheels: RenderWheel[], wallDt: number): void {
  const speed = Math.hypot(car.vx, car.vy);
  if (speed < 1) return;
  const full = Math.min(1, speed / FULL_MPS), fast = speed >= SLOW_MPS;
  let debts = DEBTS.get(car);
  if (!debts) { debts = [0, 0, 0, 0, 0]; DEBTS.set(car, debts); }
  const cosH = Math.cos(car.heading), sinH = Math.sin(car.heading);
  let bow: RenderWheel | null = null;
  wheels.forEach((wheel, index) => {
    const rgb = liquidOf(wheel);
    if (!rgb) return;
    if (wheel.front) bow = wheel;
    if (!fast) return;
    // outward across the car: the wheel's side of the car's middle line
    const side = Math.sign((wheel.x - car.x) * -sinH + (wheel.y - car.y) * cosH) || 1;
    const outX = -sinH * side, outY = cosH * side;
    debts[index] += (DROPS_PER_S * full) * wallDt;
    while (debts[index] >= 1) {
      debts[index]--;
      const puff = put(wheel.x, wheel.y, { rgb: mixWhite(`rgb(${rgb})`, 0.55), size: 0.13,
        lift: 0, life: 0.5, grow: 0.04, air: 0.15 }, 0, 0, 0);
      if (!puff) continue;
      puff.alpha = 2;
      const fling = (2.5 + Math.random() * 4.5) * (0.4 + full);
      puff.vx = outX * fling + car.vx * 0.15; puff.vy = outY * fling + car.vy * 0.15;
    }
    debts[4] += (RINGS_PER_S * full) * wallDt;
    while (debts[4] >= 1) {
      debts[4]--;
      const ring = put(wheel.x + outX * (0.4 + Math.random() * 1.6), wheel.y + outY
        * (0.4 + Math.random() * 1.6), { rgb: mixWhite(`rgb(${rgb})`, 0.35), size: 0.2,
        lift: 0, life: 0.8, grow: 0.9, air: 0.15 }, 0, 0, 0);
      if (ring) { ring.vx = 0; ring.vy = 0; ring.ring = true; }
    }
  });
  if (bow) emitBow(put, car, bow, speed, wallDt, debts, cosH, sinH);
}

/**
 * The V bow wave: puffs from the nose flung back and out, a pair a time.
 * @param put emits a puff
 * @param car the car
 * @param car.x world x
 * @param car.y world y
 * @param car.vx velocity x, m/s
 * @param car.vy velocity y, m/s
 * @param front a front wheel in the liquid (its colour)
 * @param speed the car's speed, m/s
 * @param wallDt wall-clock frame time, s
 * @param debts the car's leftovers (the fifth is the ring's; bow keeps its own in [5])
 * @param cosH cos of the heading
 * @param sinH sin of the heading
 */
function emitBow(put: WaterPuff, car: { x: number; y: number; vx: number; vy: number },
  front: RenderWheel, speed: number, wallDt: number, debts: number[], cosH: number,
  sinH: number): void {
  const rgb = liquidOf(front);
  if (!rgb) return;
  debts[5] = (debts[5] || 0) + BOW_PER_S * Math.min(1, speed / FULL_MPS) * wallDt;
  while (debts[5] >= 1) {
    debts[5]--;
    for (const side of [-1, 1]) {
      const puff = put(front.x, front.y, { rgb: mixWhite(`rgb(${rgb})`, 0.75), size: 0.2,
        lift: 0, life: 0.7, grow: 0.3, air: 0.15 }, 0, 0, 0);
      if (!puff) continue;
      puff.alpha = 2;
      const along = -BOW_BACK * speed * 0.45, across = side * BOW_SIDE * speed * 0.3;
      puff.vx = cosH * along - sinH * across + car.vx * 0.5;
      puff.vy = sinH * along + cosH * across + car.vy * 0.5;
    }
  }
}
