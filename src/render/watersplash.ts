// render/watersplash.ts - WHEELS IN STANDING LIQUID (?watersplash): a puddle, a ford, a splash
// cover or spilled oil. The ground's own spray (dust, mud, snow: world/surfaces.ts) is untouched;
// this adds, per wheel actually in the liquid, scaled by the car's speed: ripple rings spreading
// from the wheel, a spray of droplets flung sideways, and - when a front wheel is in it - a V bow
// wave behind the nose. Slow (under SLOW_MPS) only the bow wave. Everything goes in the existing
// puff pool (render/particles.ts emitPuff); the colour comes from the liquid (puddleWater by the
// ground under it, covers.ts; oil dark). A frozen puddle (ice under it) throws nothing.
import { PUDDLE_TINT, puddleWater } from './ground/covers.ts';
import { SURFACES } from '../world/surfaces.ts';
import type { RenderWheel } from './types.ts';

// m/s: under this (about 20 km/h) a crossing makes only the bow wave; the speed that gives the
// full spray and the car speed past which more adds nothing
const SLOW_MPS = 5.5, FULL_MPS = 28;
// a wheel's droplets a second and its ripple rings a second, at full speed
const DROPS_PER_S = 110, RINGS_PER_S = 14;
// the bow wave: m of travel between pairs, how fast each drifts out (m/s at half speed), the nose
// ahead of the front axle and the half width of the V's start, m
const BOW_GAP_M = 0.35, BOW_OPEN = 0.55, BOW_FADE_M = 7, BOW_NOSE_M = 0.9, BOW_HALF_M = 1.1;
// how much of the white mix muddy water keeps: its crests are only slightly lighter
const CREST_MUDDY = 0.22, CREST_CLEAR = 1;
const OIL_RGB = '34,28,40', WHITE = 255;

/** Emits one puff and returns it (render/particles.ts). */
export type WaterPuff = (x: number, y: number, look: {
  rgb: string; size: number; lift: number; life: number; grow: number; air: number },
  scale: number, vx: number, vy: number) => {
  vx: number; vy: number; ring?: boolean; alpha?: number } | null;

/** What the wheels' splash tells the sound: a wheel entered liquid, at this share of full speed. */
export type WaterSound = (full: number) => void;

/** The wheels' leftover emissions between frames, per car. */
const DEBTS = new WeakMap<object, number[]>();

/**
 * How many puffs a car has thrown into liquid so far (for the tools).
 * @param car the car
 * @returns the count
 */
export function waterPuffsOf(car: object): number {
  return DEBTS.get(car)?.[6] ?? 0;
}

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
 * Whether a wheel is in standing liquid that splashes, and what colour it is: clear water over
 * hard ground or grass (the puddle's own pale blue-grey), MUDDY water over earth - the puddle's
 * tint half-way to the dust the earth throws (surfaces.ts), so Safari's pool throws earth.
 * @param wheel the wheel
 * @returns 'r,g,b' of the liquid and whether it is muddy, or null (dry, or frozen)
 */
export function liquidOf(wheel: RenderWheel): { rgb: string; muddy: boolean } | null {
  const under = wheel.under || '';
  if (!wheel.liquid || under === 'ice') return null;
  if (wheel.liquid === 'oil') return { rgb: OIL_RGB, muddy: true };
  const dust = (SURFACES as Record<string, { spray?: { rgb: string } | null }>)[under]?.spray;
  const earth = !!PUDDLE_TINT[under] && !!dust && !under.startsWith('grass');
  if (!earth) return { rgb: mixWhite(puddleWater(under), 0), muddy: false };
  const tint = mixWhite(puddleWater(under), 0).split(',').map(Number);
  const dusty = dust!.rgb.split(',').map(Number);
  return { rgb: tint.map((part, i) => Math.round((part + dusty[i]) / 2)).join(','), muddy: true };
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
 * @param sound told when a wheel enters liquid at a speed that throws spray (the splash's sound)
 * @returns how many wheels are in liquid
 */
export function emitWater(put: WaterPuff, car: { x: number; y: number; vx: number; vy: number;
  heading: number }, wheels: RenderWheel[], wallDt: number, sound?: WaterSound): number {
  const speed = Math.hypot(car.vx, car.vy);
  if (speed < 1) return 0;
  const full = Math.min(1, speed / FULL_MPS), fast = speed >= SLOW_MPS;
  let debts = DEBTS.get(car);
  if (!debts) { debts = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; DEBTS.set(car, debts); }
  const cosH = Math.cos(car.heading), sinH = Math.sin(car.heading);
  let bow: RenderWheel | null = null, wheelsIn = 0;
  wheels.forEach((wheel, index) => {
    const liquid = liquidOf(wheel);
    // (debts 7..10: the wheel was in liquid last frame)
    if (!liquid) { debts[7 + index] = 0; return; }
    wheelsIn++;
    const rgb = liquid.rgb, crest = liquid.muddy ? CREST_MUDDY : CREST_CLEAR;
    if (wheel.front) bow = wheel;
    // the splash's sound starts on the frame its first droplets do
    const entered = !debts[7 + index];
    debts[7 + index] = 1;
    if (!fast) return;
    if (entered && sound) sound(full);
    // outward across the car: the wheel's side of the car's middle line
    const side = Math.sign((wheel.x - car.x) * -sinH + (wheel.y - car.y) * cosH) || 1;
    const outX = -sinH * side, outY = cosH * side;
    debts[index] += (DROPS_PER_S * full) * wallDt;
    while (debts[index] >= 1) {
      debts[index]--;
      const puff = put(wheel.x, wheel.y, { rgb: mixWhite(`rgb(${rgb})`, 0.55 * crest), size: 0.13,
        lift: 0, life: 0.5, grow: 0.04, air: 0.15 }, 0, 0, 0);
      if (!puff) continue;
      puff.alpha = 2;
      debts[6]++;
      const fling = (2.5 + Math.random() * 4.5) * (0.4 + full);
      puff.vx = outX * fling + car.vx * 0.15; puff.vy = outY * fling + car.vy * 0.15;
    }
    debts[4] += (RINGS_PER_S * full) * wallDt;
    while (debts[4] >= 1) {
      debts[4]--;
      const ring = put(wheel.x + outX * (0.4 + Math.random() * 1.6), wheel.y + outY
        * (0.4 + Math.random() * 1.6), { rgb: mixWhite(`rgb(${rgb})`, 0.35 * crest), size: 0.2,
        lift: 0, life: 0.8, grow: 0.9, air: 0.15 }, 0, 0, 0);
      if (ring) { ring.vx = 0; ring.vy = 0; ring.ring = true; debts[6]++; }
    }
  });
  if (bow) {
    // the V starts from the middle of the front axle
    const axle = wheels.filter((wheel) => wheel.front), count = axle.length || 1;
    const centre = { ...(bow as RenderWheel), x: axle.reduce((sum, wheel) => sum + wheel.x, 0)
      / count, y: axle.reduce((sum, wheel) => sum + wheel.y, 0) / count };
    emitBow(put, car, centre, speed, wallDt, debts, cosH, sinH);
  }
  return wheelsIn;
}

/**
 * The V bow wave: pairs of puffs left where the nose corners passed, each drifting straight out
 * across the car's line, so the pairs trail back as two spreading lines of white (a V). One pair
 * each BOW_GAP_M of travel, spaced along the path so a slow frame still draws an unbroken line.
 * @param put emits a puff
 * @param car the car
 * @param car.x world x
 * @param car.y world y
 * @param car.vx velocity x, m/s
 * @param car.vy velocity y, m/s
 * @param front a front wheel in the liquid (its colour)
 * @param speed the car's speed, m/s
 * @param wallDt wall-clock frame time, s
 * @param debts the car's leftovers (the sixth is the bow's, in metres travelled)
 * @param cosH cos of the heading
 * @param sinH sin of the heading
 */
function emitBow(put: WaterPuff, car: { x: number; y: number; vx: number; vy: number },
  front: RenderWheel, speed: number, wallDt: number, debts: number[], cosH: number,
  sinH: number): void {
  const liquid = liquidOf(front);
  if (!liquid) return;
  const rgb = liquid.rgb, crest = liquid.muddy ? CREST_MUDDY : CREST_CLEAR;
  // the arms open at about atan(BOW_OPEN) to the car's line and fade BOW_FADE_M back
  const out = BOW_OPEN * speed, life = Math.max(0.25, Math.min(0.9, BOW_FADE_M / speed));
  debts[5] = (debts[5] || 0) + speed * wallDt;
  for (let behind = 0; debts[5] >= BOW_GAP_M; behind += BOW_GAP_M) {
    debts[5] -= BOW_GAP_M;
    for (const side of [-1, 1]) {
      // the nose's corner now, then back along the path by how long ago it was passed
      const noseX = front.x + cosH * BOW_NOSE_M - cosH * behind - sinH * side * BOW_HALF_M;
      const noseY = front.y + sinH * BOW_NOSE_M - sinH * behind + cosH * side * BOW_HALF_M;
      const puff = put(noseX, noseY, { rgb: mixWhite(`rgb(${rgb})`, 0.8 * crest), size: 0.14,
        lift: 0, life: life, grow: 0.12, air: 0.15 }, 0, 0, 0);
      if (!puff) continue;
      puff.alpha = 2;
      debts[6]++;
      puff.vx = -sinH * side * out; puff.vy = cosH * side * out;
    }
  }
}
