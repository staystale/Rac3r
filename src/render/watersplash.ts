// render/watersplash.ts - WHEELS IN STANDING LIQUID: a puddle, a ford, a splash
// cover or spilled oil. The ground's own spray (dust, mud, snow: world/surfaces.ts) is untouched;
// this adds, per wheel actually in the liquid, scaled by the car's speed: ripple rings spreading
// from the wheel, a spray of droplets flung sideways, and - when a front wheel is in it - a V bow
// wave behind the nose. Slow (under SLOW_MPS) only the bow wave. Everything goes in the existing
// puff pool (render/particles.ts emitPuff); the colour comes from the liquid (puddleWater by the
// ground under it, covers.ts; oil dark). A frozen puddle (ice under it) throws nothing.
import { PUDDLE_TINT, puddleWater } from './ground/covers.ts';
import { SURFACES } from '../world/surfaces.ts';
import { FUEL_LOOK, MILK_LOOK } from './coverlooks.ts';
import { groundAt } from '../world/wear.ts';
import type { Puff, RenderWheel } from './types.ts';
import { fxRandom } from './shared.ts';
import { FIX } from '../core/fixes.ts';

// m/s: under this (about 20 km/h) a crossing makes only the bow wave; the speed that gives the
// full spray and the car speed past which more adds nothing
const SLOW_MPS = 5.5, FULL_MPS = 28;
// a wheel's droplets a second and its ripple rings a second, at full speed
const DROPS_PER_S = 110, RINGS_PER_S = 14;
// the bow wave: m of travel between pairs, how fast each drifts out (m/s at half speed), the nose
// ahead of the front axle and the half width of the V's start, m
const BOW_GAP_M = 0.35, BOW_OPEN = 0.55, BOW_FADE_M = 7, BOW_NOSE_M = 0.9, BOW_HALF_M = 1.1;
// THE BOW WAVE (?bowwave): one arc of ARC_POINTS bright puffs a car's half width + ARC_MARGIN_M
// from the arc's middle, spanning +-ARC_SPAN_RAD about the heading, its middle ARC_AHEAD_M ahead
// of the nose; laid again each frame and living ARC_LIFE_S, moving with the car (so it rides on
// the nose with no smear); each ARC_PEEL_M of travel its two ends leave a spreading ring behind.
// The nose is the car's real front (half its length from the middle), else NOSE_FALLBACK_M past
// the front axle.
const ARC_POINTS = 9, ARC_SPAN_RAD = 1.13, ARC_AHEAD_M = 0.5, ARC_MARGIN_M = 0.5;
// (a muddy liquid keeps at least this share of the white on the arc: a ripple must read on mud)
const ARC_CREST_MIN = 0.55;
const ARC_LIFE_S = 0.1, ARC_PEEL_M = 0.45, NOSE_FALLBACK_M = 0.9;
// how much of the white mix muddy water keeps: its crests are only slightly lighter
const CREST_MUDDY = 0.22, CREST_CLEAR = 1;
const OIL_RGB = '34,28,40', WHITE = 255;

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
export function liquidOf(wheel: RenderWheel): { rgb: string; muddy: boolean } | null {
  const under = wheel.under || '';
  if (!wheel.liquid || under === 'ice') return null;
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
  heading: number }, wheels: RenderWheel[], wallDt: number, sound?: WaterSound): number {
  const speed = Math.hypot(car.vx, car.vy);
  // (a car-like thing with no heading or place - a number gone missing - makes puffs with a
  // place that is not a number: none are made)
  if (speed < 1 || !Number.isFinite(speed + car.heading + car.x + car.y)) return 0;
  const full = Math.min(1, speed / FULL_MPS), fast = speed >= SLOW_MPS;
  let debts = DEBTS.get(car);
  if (!debts) { debts = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; DEBTS.set(car, debts); }
  const cosH = Math.cos(car.heading), sinH = Math.sin(car.heading);
  let bow: RenderWheel | null = null, wheelsIn = 0;
  wheels.forEach((wheel, index) => {
    // (a wheel with no place - not a number - throws nothing)
    const liquid = Number.isFinite(wheel.x + wheel.y) ? liquidOf(wheel) : null;
    // (debts 7..10: the s a wheel still counts as in liquid: HOLD_S after its last frame in it)
    if (!liquid) {
      debts[7 + index] = Math.max(0, debts[7 + index] - wallDt);
      if (debts[7 + index] > 0) wheelsIn++;
      return;
    }
    wheelsIn++;
    const rgb = liquid.rgb, crest = liquid.muddy ? CREST_MUDDY : CREST_CLEAR;
    if (wheel.front) bow = wheel;
    // the splash's sound starts on the frame its first droplets do
    const entered = !debts[7 + index];
    debts[7 + index] = HOLD_S;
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
    if (FIX.bowwave) emitBowWave(put, car, centre, speed, wallDt, debts, full);
    else emitBow(put, car, centre, speed, wallDt, debts, cosH, sinH);
  }
  return wheelsIn;
}

/**
 * A point of the bow wave's arc.
 * @param nose the nose's middle, world x / y, m
 * @param heading the car's heading, rad
 * @param radius the arc's radius, m
 * @param angle the point's angle off the heading, rad (0 = dead ahead)
 * @param out written: world x, y of the point
 */
function arcPoint(nose: { x: number; y: number }, heading: number, radius: number, angle: number,
  out: number[]): void {
  // the arc's centre lies radius - ARC_AHEAD_M behind the nose
  const back = radius - ARC_AHEAD_M;
  const forward = Math.cos(angle) * radius - back, left = Math.sin(angle) * radius;
  const cosH = Math.cos(heading), sinH = Math.sin(heading);
  out[0] = nose.x + cosH * forward - sinH * left;
  out[1] = nose.y + sinH * forward + cosH * left;
}

// (the arc's point, reused: no allocation a frame)
const ARC_SPOT = [0, 0];

/**
 * THE BOW WAVE (?bowwave): one curved ripple just ahead of the nose while a front wheel is in the
 * liquid, moving with the car, peeling off behind as spreading rings (see ARC_POINTS).
 * @param put emits a puff
 * @param car the car (its spec gives the nose and the width)
 * @param front the middle of the front axle, with a front wheel's liquid
 * @param speed the car's speed, m/s
 * @param wallDt wall-clock frame time, s
 * @param debts the car's leftovers (the sixth is the peel's, in metres travelled)
 * @param full the car's speed as a share of full spray, 0..1
 */
function emitBowWave(put: WaterPuff, car: { x: number; y: number; vx: number; vy: number;
  heading: number; spec?: { len: number; wid: number; lf?: number } }, front: RenderWheel,
speed: number, wallDt: number, debts: number[], full: number): void {
  const liquid = liquidOf(front);
  if (!liquid || !front.liquid) return;
  const crest = liquid.muddy ? CREST_MUDDY : CREST_CLEAR, spec = car.spec;
  const overhang = spec && spec.lf !== undefined ? spec.len / 2 - spec.lf : NOSE_FALLBACK_M;
  const nose = { x: front.x + Math.cos(car.heading) * overhang,
    y: front.y + Math.sin(car.heading) * overhang };
  const radius = (spec ? spec.wid / 2 : 0.9) + ARC_MARGIN_M;
  const colour = mixWhite(`rgb(${liquid.rgb})`, 0.8 * Math.max(crest, ARC_CREST_MIN));
  const size = 0.1 + 0.06 * full;
  for (let point = 0; point < ARC_POINTS; point++) {
    const angle = ARC_SPAN_RAD * (point / (ARC_POINTS - 1) * 2 - 1);
    arcPoint(nose, car.heading, radius, angle, ARC_SPOT);
    if (!isLiquidAt(ARC_SPOT[0], ARC_SPOT[1], front.liquid)) continue;
    const puff = put(ARC_SPOT[0], ARC_SPOT[1], { rgb: colour, size, lift: 0, life: ARC_LIFE_S,
      grow: 0.03, air: 0 }, 0, 0, 0);
    if (!puff) continue;
    puff.water = true;
    puff.span = puff.life;
    puff.vx = car.vx;
    puff.vy = car.vy;
    debts[6]++;
  }
  debts[5] = (debts[5] || 0) + speed * wallDt;
  if (debts[5] < ARC_PEEL_M) return;
  debts[5] %= ARC_PEEL_M;
  // (an end of the arc leaves a ring where it is; it spreads and fades behind the car)
  for (const angle of [-ARC_SPAN_RAD, ARC_SPAN_RAD]) {
    arcPoint(nose, car.heading, radius, angle, ARC_SPOT);
    if (throwRing(put, ARC_SPOT[0], ARC_SPOT[1], mixWhite(`rgb(${liquid.rgb})`, 0.5 * crest),
      front.liquid)) debts[6]++;
  }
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
  vy: number }, spot: [number, number], liquid: 'fuel' | 'milk', wallDt: number): void {
  const debt = (SPRAY_DEBT.get(body) || 0) + SPRAY_PER_S * wallDt;
  const count = Math.min(12, Math.floor(debt));
  SPRAY_DEBT.set(body, debt - count);
  const rgb = liquid === 'fuel' ? FUEL_RGB : MILK_RGB;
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
