// render/watersplash.ts - WHEELS IN STANDING LIQUID: a puddle, a ford, a splash
// cover or spilled oil. The ground's own spray (dust, mud, snow: world/surfaces.ts) is untouched;
// this adds, per wheel actually in the liquid, scaled by the car's speed: ripple rings spreading
// from the wheel, a spray of droplets flung sideways, and - when a front wheel is in it - a V bow
// wave behind the nose. Slow (under SLOW_MPS) only the bow wave. Everything goes in the existing
// puff pool (render/particles.ts emitPuff); the colour comes from the liquid (puddleWater by the
// ground under it, covers.ts; oil dark). A frozen puddle (ice under it) throws nothing.
import { PUDDLE_TINT, puddleWater } from './ground/covers.ts';
import { SURFACES } from '../world/surfaces.ts';
import { FUEL_LOOK, MILK_LOOK, SPLASH_LOOK } from './coverlooks.ts';
import { groundAt } from '../world/wear.ts';
import type { Puff, RenderWheel } from './types.ts';
import { fxRandom } from './shared.ts';
import { RIPPLE_WHITE, rippleOf, stepBowRipple } from './bowwave.ts';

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
// the share of a sheened liquid's drops that take its sheen colour
const SHEEN_DROPS = 0.3;

/**
 * A cover look's colour as 'r,g,b'.
 * @param look the look's 0..1 colour
 * @returns 'r,g,b' 0..255
 */
const lookRgb = (look: number[]): string => look.slice(0, 3).map((part) =>
  Math.round(part * WHITE)).join(',');
// a tanker's diesel throws its sheen colour (nearly clear, a violet-green tint) and its milk its
// body (off-white): the covers' own looks (coverlooks.ts)
const FUEL_RGB = lookRgb(FUEL_LOOK.sheen), MILK_RGB = lookRgb(MILK_LOOK.body);
// a ripple ring: its start radius and growth, m, and the shares of the growth it may be cut to so
// it ends inside the liquid (none fits: it is not made); the bow puffs' half size for that test, m,
// and the shares of their life they may be cut to
const RING_R0_M = 0.2, RING_GROW_M = 0.9, RING_FITS = [1, 0.65, 0.4, 0.2];
const BOW_R_M = 0.3, BOW_FITS = [1, 0.6, 0.35], BOW_LIFE_MAX_K = 1.3;
// s: a wheel that leaves the liquid still counts as in it for the SOUND (a tyre wipes the water it
// rolls through, so on a real ford a wheel flickers in and out frame to frame: without the hold
// every flicker was an entry splash and the ford was never three wheels deep)
const HOLD_S = 0.25;

/** Emits one puff and returns it (render/particles.ts). */
export type WaterPuff = (x: number, y: number, look: {
  rgb: string; size: number; lift: number; life: number; grow: number; air: number },
  scale: number, vx: number, vy: number) => Puff | null;

/** What the wheels' splash tells the sound: a wheel entered liquid, at this share of full speed. */
export type WaterSound = (full: number) => void;

/** The wheels' leftover emissions between frames, per car. */
const DEBTS = new WeakMap<object, number[]>();
// a body's leftovers: 4 the rings', 5 the bow's metres, 6 the puffs made; then by wheel (a
// trailer has six) the drops', and the s it still counts as in liquid (HOLD_S after the last)
const DROPS_AT = 10, HOLD_AT = 20, DEBT_SLOTS = 26;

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
 * Whether a point is the same liquid (a ripple lives only on the water it was made on).
 * @param x world x, m
 * @param y world y, m
 * @param liquid the liquid's surface id ('puddle', 'oil')
 * @returns true when it is
 */
export function isLiquidAt(x: number, y: number, liquid: string): boolean {
  if (!Number.isFinite(x + y)) return false;
  return groundAt(x, y).surface.id === liquid;
}

/**
 * Whether a live ripple or bow puff still lies on its liquid: its centre and four corners at its
 * size now (a tyre wipes water or oil aside, a spill dries).
 * @param x its centre, world x, m
 * @param y its centre, world y, m
 * @param radius its half side now, m
 * @param liquid the liquid's surface id
 * @returns true while all five are the liquid
 */
export function isStillOnLiquid(x: number, y: number, radius: number, liquid: string): boolean {
  if (!isLiquidAt(x, y, liquid)) return false;
  for (const [across, along] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    if (!isLiquidAt(x + across * radius, y + along * radius, liquid)) return false;
  }
  return true;
}

/**
 * Whether a square of this half side round a point lies wholly on the liquid (its centre, corners
 * and edge middles: nine lookups, the centre first so a miss costs one).
 * @param x world x, m
 * @param y world y, m
 * @param radius half side, m
 * @param liquid the liquid's surface id
 * @returns true when every sample is the liquid
 */
function fitsInLiquid(x: number, y: number, radius: number, liquid: string): boolean {
  if (!isLiquidAt(x, y, liquid)) return false;
  for (const [across, along] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1], [1, 0], [0, 1],
    [-1, 0]]) {
    if (!isLiquidAt(x + across * radius, y + along * radius, liquid)) return false;
  }
  return true;
}

/**
 * Throws one ripple ring if it can end inside the liquid: where it would start, then cut shorter
 * until its whole final size is on the liquid; none fits, none is made.
 * @param put emits a puff
 * @param x its centre, world x, m
 * @param y its centre, world y, m
 * @param rgb its colour
 * @param liquid the liquid's surface id
 * @returns true when one was made
 */
function throwRing(put: WaterPuff, x: number, y: number, rgb: string, liquid: string): boolean {
  const share = RING_FITS.find((fit) => fitsInLiquid(x, y, RING_R0_M + RING_GROW_M * fit, liquid));
  if (share === undefined) return false;
  // (air 0: a ripple does not drift with the wind or a car's wake: it stays where it fitted)
  const ring = put(x, y, { rgb, size: RING_R0_M, lift: 0, life: 0.8, grow: RING_GROW_M * share,
    air: 0 }, 0, 0, 0);
  if (!ring) return false;
  ring.r0 = RING_R0_M; ring.vx = 0; ring.vy = 0; ring.ring = true; ring.water = true;
  ring.span = ring.life;
  ring.liq = liquid;
  return true;
}

/**
 * Whether a wheel is in standing liquid that splashes, and what colour it is: clear water over
 * hard ground or grass (the puddle's own pale blue-grey), MUDDY water over earth - the puddle's
 * tint half-way to the dust the earth throws (surfaces.ts), so Safari's pool throws earth.
 * @param wheel the wheel
 * @returns 'r,g,b' of the liquid and whether it is muddy, or null (dry, or frozen)
 */
export function liquidOf(wheel: RenderWheel): { rgb: string; muddy: boolean; crest?: number;
  sheen?: string | null } | null {
  const under = wheel.under || '';
  if (!wheel.liquid || under === 'ice') return null;
  const own = (SPLASH_LOOK as Record<string, typeof SPLASH_LOOK.oil>)[wheel.liquid];
  // (each liquid's own colours, its own share of white in its crest)
  if (own) return { rgb: own.rgb, muddy: true, crest: own.white, sheen: own.sheen };
  if (wheel.liquid === 'oil') return { rgb: OIL_RGB, muddy: true };
  if (wheel.liquid === 'fuel') return { rgb: FUEL_RGB, muddy: true };
  if (wheel.liquid === 'milk') return { rgb: MILK_RGB, muddy: true };
  const dust = (SURFACES as Record<string, { spray?: { rgb: string } | null }>)[under]?.spray;
  const earth = !!PUDDLE_TINT[under] && !!dust && !under.startsWith('grass');
  if (!earth) return { rgb: mixWhite(puddleWater(under), 0), muddy: false };
  const tint = mixWhite(puddleWater(under), 0).split(',').map(Number);
  const dusty = dust!.rgb.split(',').map(Number);
  return { rgb: tint.map((part, i) => Math.round((part + dusty[i]) / 2)).join(','), muddy: true };
}

/**
 * How much white a liquid's crest mixes in: its own, else muddy water's or clear water's.
 * @param liquid the liquid
 * @returns 0..1
 */
function crestOf(liquid: { muddy: boolean; crest?: number }): number {
  return liquid.crest ?? (liquid.muddy ? CREST_MUDDY : CREST_CLEAR);
}

/**
 * A droplet's colour 'r,g,b': the liquid's, or its sheen's on a few, mixed with its crest's white.
 * @param liquid the liquid
 * @param crest its crest share
 * @returns 'r,g,b'
 */
function dropRgb(liquid: { rgb: string; sheen?: string | null }, crest: number): string {
  return mixWhite(`rgb(${sheenDrop(liquid) || liquid.rgb})`, 0.55 * crest);
}

/**
 * A drop's sheen colour, for a few of a liquid's drops (diesel's faint rainbow), else null.
 * @param liquid the liquid
 * @returns 'r,g,b' or null
 */
function sheenDrop(liquid: { sheen?: string | null }): string | null {
  return liquid.sheen && fxRandom() < SHEEN_DROPS ? liquid.sheen : null;
}

/** The parts of a car's body the bow wave reads. */
export interface BodySpec { len: number; wid: number; lf?: number }

/**
 * How far past the front axle the bow wave starts, m: the V's fixed BOW_NOSE_M, and
 * never past the car's real nose (half its length less the axle's place).
 * @param car the car
 * @returns m
 */
function noseOf(car: { spec?: BodySpec }): number {
  const spec = car.spec;
  if (!spec || spec.lf === undefined) return BOW_NOSE_M;
  return Math.max(0, Math.min(BOW_NOSE_M, spec.len / 2 - spec.lf));
}

/**
 * Sets this frame's inputs of the car's bow ripple (render/bowwave.ts) and steps it.
 * @param put emits a puff
 * @param car the car
 * @param wheels its wheels
 * @param speed the car's speed, m/s
 * @param wallDt wall-clock frame time, s
 */
function driveBowRipple(put: WaterPuff, car: { x: number; y: number; heading: number;
  spec?: BodySpec }, wheels: RenderWheel[], speed: number, wallDt: number): void {
  const ripple = rippleOf(car), wet = wetFront(wheels, ripple, car);
  const liquid = wet ? liquidOf(wet) : null;
  ripple.liquid = wet && liquid && wet.liquid ? wet.liquid : '';
  ripple.heading = car.heading;
  ripple.halfWidth = car.spec ? car.spec.wid / 2 : 0.9;
  ripple.noseM = noseOf(car);
  if (liquid) {
    ripple.rgb = mixWhite(`rgb(${liquid.rgb})`, liquid.crest ?? (liquid.muddy
      ? RIPPLE_WHITE.muddy : RIPPLE_WHITE.clear));
  }
  stepBowRipple(put, ripple, speed, wallDt, isLiquidAt);
}

/**
 * Sets the ripple's front axle (the middle of the front wheels) and finds a wet front wheel.
 * @param wheels the car's wheels
 * @param ripple the ripple (its axle place is set)
 * @param car the car (the axle's place when no front wheel is left)
 * @returns a front wheel in a liquid, or null
 */
function wetFront(wheels: RenderWheel[], ripple: { axleX: number; axleY: number },
  car: { x: number; y: number }): RenderWheel | null {
  let count = 0, sumX = 0, sumY = 0, wet: RenderWheel | null = null;
  for (const wheel of wheels) {
    if (!wheel.front || !Number.isFinite(wheel.x + wheel.y)) continue;
    count++;
    sumX += wheel.x;
    sumY += wheel.y;
    if (wheel.liquid && liquidOf(wheel)) wet = wheel;
  }
  ripple.axleX = count ? sumX / count : car.x;
  ripple.axleY = count ? sumY / count : car.y;
  return wet;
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
 * @returns how many wheels are in liquid, or were within HOLD_S (for the sound)
 */
export function emitWater(put: WaterPuff, car: { x: number; y: number; vx: number; vy: number;
  heading: number; spec?: BodySpec }, wheels: RenderWheel[], wallDt: number,
sound?: WaterSound): number {
  const speed = Math.hypot(car.vx, car.vy);
  // (a car-like thing with no heading or place - a number gone missing - makes puffs with a
  // place that is not a number: none are made)
  if (!Number.isFinite(speed + car.heading + car.x + car.y)) return 0;
  // (the bow ripple goes on after the car has stopped: it is a wave with a speed of its own)
  driveBowRipple(put, car, wheels, speed, wallDt);
  if (speed < 1) return 0;
  const full = Math.min(1, speed / FULL_MPS), fast = speed >= SLOW_MPS;
  let debts = DEBTS.get(car);
  if (!debts) { debts = new Array(DEBT_SLOTS).fill(0) as number[]; DEBTS.set(car, debts); }
  const cosH = Math.cos(car.heading), sinH = Math.sin(car.heading);
  let bow: RenderWheel | null = null, wheelsIn = 0;
  wheels.forEach((wheel, index) => {
    const slot = wheel.slot ?? index, drops = DROPS_AT + slot, hold = HOLD_AT + slot;
    // (a wheel with no place - not a number - throws nothing)
    const liquid = Number.isFinite(wheel.x + wheel.y) ? liquidOf(wheel) : null;
    if (!liquid) {
      debts[hold] = Math.max(0, debts[hold] - wallDt);
      if (debts[hold] > 0) wheelsIn++;
      return;
    }
    wheelsIn++;
    const rgb = liquid.rgb, crest = crestOf(liquid);
    if (wheel.front) bow = wheel;
    // the splash's sound starts on the frame its first droplets do
    const entered = !debts[hold];
    debts[hold] = HOLD_S;
    if (!fast) return;
    if (entered && sound) sound(full);
    // outward across the car: the wheel's side of the car's middle line
    const side = Math.sign((wheel.x - car.x) * -sinH + (wheel.y - car.y) * cosH) || 1;
    const outX = -sinH * side, outY = cosH * side;
    debts[drops] += (DROPS_PER_S * full) * wallDt;
    while (debts[drops] >= 1) {
      debts[drops]--;
      const puff = put(wheel.x, wheel.y, { rgb: dropRgb(liquid, crest), size: 0.13, lift: 0,
        life: 0.5, grow: 0.04, air: 0.15 }, 0, 0, 0);
      if (!puff) continue;
      puff.water = true;
      puff.span = puff.life;
      debts[6]++;
      const fling = (2.5 + fxRandom() * 4.5) * (0.4 + full);
      puff.vx = outX * fling + car.vx * 0.15; puff.vy = outY * fling + car.vy * 0.15;
    }
    debts[4] += (RINGS_PER_S * full) * wallDt;
    while (debts[4] >= 1) {
      debts[4]--;
      const reach = 0.4 + fxRandom() * 1.6;
      if (wheel.liquid && throwRing(put, wheel.x + outX * reach, wheel.y + outY * reach,
        mixWhite(`rgb(${rgb})`, 0.35 * crest), wheel.liquid)) debts[6]++;
    }
  });
  if (bow) {
    // the V starts from the middle of the front axle
    const axle = wheels.filter((wheel) => wheel.front), count = axle.length || 1;
    const centre = { ...(bow as RenderWheel), x: axle.reduce((sum, wheel) => sum + wheel.x, 0)
      / count, y: axle.reduce((sum, wheel) => sum + wheel.y, 0) / count };
    emitBow(put, car, centre, speed, wallDt, debts, cosH, sinH, noseOf(car));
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
 * @param noseM how far past the front axle the V starts, m
 */
function emitBow(put: WaterPuff, car: { x: number; y: number; vx: number; vy: number },
  front: RenderWheel, speed: number, wallDt: number, debts: number[], cosH: number,
  sinH: number, noseM: number): void {
  const liquid = liquidOf(front);
  if (!liquid) return;
  const rgb = liquid.rgb, crest = crestOf(liquid);
  // the arms open at about atan(BOW_OPEN) to the car's line and fade BOW_FADE_M back
  const out = BOW_OPEN * speed, life = Math.max(0.25, Math.min(0.9, BOW_FADE_M / speed));
  debts[5] = (debts[5] || 0) + speed * wallDt;
  for (let behind = 0; debts[5] >= BOW_GAP_M; behind += BOW_GAP_M) {
    debts[5] -= BOW_GAP_M;
    for (const side of [-1, 1]) {
      // the nose's corner now, then back along the path by how long ago it was passed
      const noseX = front.x + cosH * noseM - cosH * behind - sinH * side * BOW_HALF_M;
      const noseY = front.y + sinH * noseM - sinH * behind + cosH * side * BOW_HALF_M;
      const driftX = -sinH * side * out, driftY = cosH * side * out;
      // (a bow puff stays on the liquid too: its life is cut until its last place is on it, else
      // it is not made)
      if (!front.liquid || !isLiquidAt(noseX, noseY, front.liquid)) continue;
      const share = BOW_FITS.find((fit) => fitsInLiquid(noseX + driftX * life * BOW_LIFE_MAX_K
        * fit, noseY + driftY * life * BOW_LIFE_MAX_K * fit, BOW_R_M, front.liquid!));
      if (share === undefined) continue;
      const puff = put(noseX, noseY, { rgb: mixWhite(`rgb(${rgb})`, 0.8 * crest), size: 0.14,
        lift: 0, life: life * share, grow: 0.12, air: 0.15 }, 0, 0, 0);
      if (!puff) continue;
      puff.water = true;
      puff.span = puff.life;
      puff.liq = front.liquid;
      debts[6]++;
      puff.vx = driftX; puff.vy = driftY;
    }
  }
}

// a split tank's spray at an impact: SPRAY_PER_S droplets a second from the hole, flung out from
// the tank's middle at SPRAY_FLING_MPS (+ up to as much again), in the liquid's colour
const SPRAY_PER_S = 160, SPRAY_FLING_MPS = 3;
const SPRAY_DEBT = new WeakMap<object, number>();

/**
 * A split tank's spray for one frame (an impact's burst, world/tankspill.ts sprayS): droplets from
 * the hole in the liquid's colour, flung away from the tank's middle.
 * @param put emits a puff into the pool
 * @param body the tanker (its hole: world/tankspill.ts holeWorld)
 * @param spot the hole in the world, [x, y]
 * @param liquid fuel or milk
 * @param wallDt wall-clock frame time, s
 */
export function emitTankSpray(put: WaterPuff, body: { x: number; y: number; vx: number;
  vy: number }, spot: [number, number], liquid: 'fuel' | 'milk' | 'oil', wallDt: number): void {
  const debt = (SPRAY_DEBT.get(body) || 0) + SPRAY_PER_S * wallDt;
  const count = Math.min(12, Math.floor(debt));
  SPRAY_DEBT.set(body, debt - count);
  const rgb = liquid === 'fuel' ? FUEL_RGB : liquid === 'oil' ? OIL_RGB : MILK_RGB;
  const away = Math.atan2(spot[1] - body.y, spot[0] - body.x);
  for (let drop = 0; drop < count; drop++) {
    const puff = put(spot[0], spot[1], { rgb: mixWhite(`rgb(${rgb})`, 0.1), size: 0.14, lift: 0,
      life: 0.55, grow: 0.04, air: 0.15 }, 0, 0, 0);
    if (!puff) continue;
    puff.water = true;
    puff.span = puff.life;
    const angle = away + (fxRandom() - 0.5) * 2.4, fling = SPRAY_FLING_MPS * (1 + fxRandom());
    puff.vx = Math.cos(angle) * fling + body.vx * 0.3;
    puff.vy = Math.sin(angle) * fling + body.vy * 0.3;
  }
}
