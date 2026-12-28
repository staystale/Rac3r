// roll.ts — ROLLOVERS + SIDE / ROOF SLIDES. User: "the roll over system should be
// included in damage"; "can we get roll overs and side and roof slides". Backlog spec (TODO
// MASTER BACKLOG E): a chance from impact speed, landing, slide angle and surface; landing on
// things = high chance; can roll several times onto the side or the roof, then slide.
//
// car.roll = { phase: 'none' | 'rolling' | 'side' | 'roof', phi, w, still } — phi is the roll
// angle about the car's long axis (0 = on its wheels, +-PI/2 on a side, PI on the roof), w its
// rate. vehicle.reset clears it (RESET puts you back on your wheels).
// TRIP: a car on its wheels sliding SIDEWAYS faster than V_TRIP for its ground trips over its
// leading side — soonest where the ground grabs the sliding tyres (gravel, dirt, sand, mud), late
// on grass and snow, only in a big fast spin on tarmac, never on ice — scaled by the car's static
// stability (track / 2 x cg height: tall cars go over sooner); a hard SIDE impact (damage.ts
// sideKick) and a crooked LANDING can start one too. ROLLING: the rate decays at every quarter turn
// the body hits the ground (side, roof, side, wheels), each costing speed and doing side / roof
// damage (damage.ts crushS / roofDmg) with paint chips; under SETTLE_W it settles onto the nearest
// of wheels / side / roof. SLIDES: no tyres — the body grinds to a stop on its own friction for
// that ground (sparks on hard ground). Sim time (rule 5): it moves the car; render.ts draws it
// (faces, sparks), main.ts hands control back on RESET (player) or resets the AI. m: body height
// (the side face the camera sees on a rolled car)
import type { RideUp } from "./world/jersey.ts";
import { rollShapeOf, shapedHit } from './physics/rollshape.ts';
import { levelFlipRamps, rampFlip } from './world/flipramps.ts';
import { LEVEL } from './world/state.ts';
import { groundAt } from './world/wear.ts';
import type { CarRoll } from './vehicle.ts';
import { TIP_PHASE, startTip } from './physics/tip.ts';
import { stanceOf } from './physics/rollstance.ts';
/** The rollover state (car.roll; vehicle.ts CarRoll). */
// (sideOk: whether it may come to rest on a side, decided once as it settles)
export type RollState = CarRoll & { sideOk?: boolean };
/** A car as the rollover reads and moves it (the player, the AI, highway traffic). */
export interface RollCar {
  x: number; y: number; vx: number; vy: number; heading: number; yawRate: number; rpm: number;
  air: number;   // height off the ground, m
  sparks?: boolean;
  spec: { id?: string; lf: number; lr: number; trackWidth?: number; cg?: number; cgH?: number;
    mass?: number; tipGive?: number; cgScale?: number; trackAdd?: number };
  mods?: { mass?: number };
  // the slope's pull, N, along / across it (world/wear.ts applyGround)
  slopeLong?: number; slopeLat?: number;
  // its body over each axle and the ground there, m, and the body's vertical speeds (physics/
  // loads.ts while on its wheels; rollFall while it tumbles)
  z?: number; zF?: number; zR?: number; zvF?: number; zvR?: number; groundF?: number;
  groundR?: number;
  surface?: { id?: string; hard?: boolean };
  t?: { vLong: number };
  roll: RollState | null;
  _airT?: number; _rolls?: number; _tripCell?: number | null;
  // a hard side hit (damage.ts): may start a roll; carry, m/s sideways it keeps as it trips over
  // what it slid into
  _sideKick?: { dir: number; dv: number; carry?: number } | null;
  // a Jersey barrier ridden up (world/jersey.ts): the roll's way, its sideways speed and chance
  _rideUp?: RideUp | null;
  _rideCool?: number;
}
/** Called when the body hits the ground: the quarter-turn kind (side / roof) and how hard. */
type RollHit = (kind: string, side: number, rate: number) => void;

export const ROLL_H = 1.4;
// the hatch: 1.5 / (2 x 0.52)
const SSF_REF = 1.44;
// rad/s: slower than this, it falls onto the nearest face
const SETTLE_W = 2.4;
const HALF_PI = Math.PI / 2;

// ROLL CHANCE: v1 rolled most slides; v2 "a % chance per floor grid cell, by
// surface"; v3 (this): "it's getting in the way of DRIFTING — keep it closer to 90 deg and to
// higher speeds; below 60 mph a low chance; long grass, sand, mud, deep mud, snow higher; dirt,
// gravel, grass medium-low; hard surfaces low, broken tarmac slightly higher than tarmac". One
// roll of the dice per CELL_M m ground cell crossed: pct (% per cell at 60 mph, square on) x
// ANGLE (0 under ANG_MIN of the slide being sideways, 1 at fully sideways) x SPEED ((v / 60
// mph)^4 under it, rising past it, cap x2.5) x the car's stability (track / 2 cg).
const PCT: Record<string, number> = {
  // high: the ground grabs a sliding car
  // SAND the HIGHEST risk (it also stops a slide fastest, so its per-cell % is
  // highest), SNOW a close second
  grassLong: 5, sand: 22, mud: 5, thickMud: 7, snow: 11,
  // a bush grabs a sliding car like long grass does (its roots and stems)
  bush: 5,
  // a GRAVEL TRAP (lab.ts SURFACE_TRAP: deep, ploughing): the readiest to dig in and flip a car
  // sliding into it sideways (user)
  trap: 14,
  dirt: 2.2, salt: 2.2, saltlake: 2.2, gravel: 2.6, grass: 1.8, grassShort: 1.8, kerb: 1.5,
  puddle: 1, water: 1,
  broken: 0.9, ice: 0.3,
};
// tarmac, concrete...
const PCT_HARD = 0.5;
// ANG_MIN: sin of the slide angle (0.8 = 53 deg; full chance at 90)
const CELL_M = 2, MPH60 = 26.82, MPH39 = 17.43, ANG_MIN = 0.8;
const pctOf = (surface: { id?: string }) => PCT[surface.id || ''] ?? PCT_HARD;
// body friction when sliding on its side / roof
function muBody(surface: { id?: string }) {
  const surfaceId = surface.id || '';
  if (surfaceId === 'ice') return 0.1;
  if (surfaceId === 'snow') return 0.28;
  // a trap grabs the body hardest
  if (['dirt', 'salt', 'saltlake', 'gravel', 'sand', 'mud', 'thickMud', 'trap'].includes(surfaceId))
    return surfaceId === 'trap' ? 0.85 : 0.7;
  if (surfaceId.startsWith('grass')) return 0.55;
  // metal on tarmac / concrete
  return 0.45;
}
// (a car up on two wheels is driven, not rolling - physics/tip.ts)
export const rolling = (car: RollCar) => !!(car.roll && car.roll.phase !== 'none'
  && car.roll.phase !== TIP_PHASE);

/** What a crash leaves pending on a car for roll.ts / physics/tip.ts to read on its next step. */
export interface PendingRoll { _sideKick?: unknown; _rideUp?: unknown; _airT?: number;
  _tripCell?: number; _tipPull?: number }

/**
 * A reset clears the roll triggers a crash left pending (a side impact's kick, a barrier
 * ride, the air time, the trip cell, the tip's pull).
 * @param car the car
 */
export function clearPendingRoll(car: PendingRoll): void {
  car._sideKick = null;
  car._rideUp = null;
  car._airT = 0;
  car._tripCell = undefined;
  car._tipPull = 0;
}

export function startRoll(car: RollCar, dir: number, vLat: number) {
  car._rolls = (car._rolls || 0) + 1;
  // a spread on the spin, and on what each ground contact takes off it (below), so a roll can end
  // on the wheels, a side or the roof
  car.roll = {
    phase: 'rolling',
    phi: 0,
    w: dir * Math.min(14, (0.95 * Math.abs(vLat) + 2) * (0.7 + 0.6 * Math.random())),
    still: 0,
  };
}

/**
 * A car tripping over what it slid into goes on toward it at this sideways speed - not
 * the bounce off it: a tall thing stops it again, a low one it may tumble over (physics/tumble.ts).
 * @param car the car
 * @param carry m/s sideways (car frame, + toward its +y)
 */
function carryOver(car: RollCar, carry: number) {
  const cosH = Math.cos(car.heading), sinH = Math.sin(car.heading),
    add = carry - (-car.vx * sinH + car.vy * cosH);
  car.vx -= sinH * add;
  car.vy += cosH * add;
}

/**
 * A car going over a Jersey barrier crosses it at this speed, its speed along it kept.
 * @param car the car
 * @param over the way across (a unit vector) and m/s
 */
function goAcross(car: RollCar, over: { nx: number; ny: number; v: number }) {
  const add = over.v - (car.vx * over.nx + car.vy * over.ny);
  car.vx += over.nx * add;
  car.vy += over.ny * add;
}

/**
 * A Jersey barrier's face ridden up fast (world/jersey.ts): the roll it may start.
 * @param car the car
 * @param rnd the dice
 * @returns true when the car started to roll
 */
function rideRoll(car: RollCar, rnd: () => number): boolean {
  if (car._rideCool) car._rideCool--;
  const ride = car._rideUp;
  car._rideUp = null;
  if (!ride || rnd() >= ride.chance) return false;
  startRoll(car, ride.dir, ride.vLat);
  // (over the top: on across it)
  if (ride.over) goAcross(car, ride.over);
  return true;
}

// call each sim step while the car is on its wheels (after vehicle.step)
export function tripCheck(car: RollCar, dt: number, rnd: () => number = Math.random) {
  if (rolling(car) || car.roll?.phase === TIP_PHASE) {
    // (a hit taken now is over: kept, it rolled the car once it was back on its wheels)
    car._sideKick = null;
    car._rideUp = null;
    return false;
  }
  // per-car cg (cars.js)
  const stance = stanceOf(car.spec),
    ssf = stance.track * stance.hard / (2 * stance.high), stability = ssf / SSF_REF;
  const cosH = Math.cos(car.heading), sinH = Math.sin(car.heading),
    vLat = -car.vx * sinH + car.vy * cosH;
  if (rideRoll(car, rnd)) return true;
  // a hard side impact (damage.ts) or a crooked landing
  const kick = car._sideKick;
  car._sideKick = null;
  if (kick && kick.dv > 7 * stability
    && rnd() < Math.min(0.6, (kick.dv - 7 * stability) / 10)) {
    startRoll(car, kick.dir, kick.dv);
    if (kick.carry) carryOver(car, kick.carry);
    return true;
  }
  // a flip ramp under one side's wheels throws the car over (world/flipramps.ts)
  const flip = rampFlip(car, levelFlipRamps(LEVEL.id));
  if (flip) {
    startRoll(car, flip.dir, flip.vLat);
    return true;
  }
  if (tripLanding(car, dt, vLat, stability, rnd)) return true;
  return tripGround(car, vLat, stability, rnd);
}

/**
 * The air-time bookkeeping and the crooked-landing roll check of tripCheck.
 * @returns true when the landing started a roll
 */
function tripLanding(car: RollCar, dt: number, vLat: number, stability: number, rnd: () => number) {
  const landed = !(car.air > 0) && (car._airT || 0) > 0.35;
  car._airT = car.air > 0 ? (car._airT || 0) + dt : 0;
  // a CROOKED LANDING (requirement: a little easy to roll over on landing): was 30 % for any
  // landing with 4 m/s sideways; now only a properly sideways one,
  // 6+ m/s and a slide angle past 30 deg, up to 20 % at 12 m/s, x the car's stability
  if (landed) {
    const landSpeed = Math.hypot(car.vx, car.vy),
      side = landSpeed > 1 ? Math.abs(vLat) / landSpeed : 0;
    if (Math.abs(vLat) > 6 && side > 0.5
      && rnd() < 0.2 * Math.min(1, (Math.abs(vLat) - 6) / 6) * Math.min(1.6, 1 / stability)) {
      startRoll(car, Math.sign(vLat), Math.abs(vLat));
      return true;
    }
  }
  return false;
}

/**
 * The one-check-per-ground-cell trip roll of tripCheck (drifting on the wheels).
 * @returns true when the car started to roll
 */
function tripGround(car: RollCar, vLat: number, stability: number, rnd: () => number) {
  if (car.air > 0) return false;
  const speed = Math.hypot(car.vx, car.vy);
  if (speed < 8) return false;
  const side = Math.abs(vLat) / speed;
  // a drift angle: never
  if (side < ANG_MIN) return false;
  // one check per ground cell crossed
  const cell = Math.floor(car.x / CELL_M) * 73856093 ^ Math.floor(car.y / CELL_M) * 19349663;
  if (cell === car._tripCell) return false;
  car._tripCell = cell;
  // (requirement: still exist under 60 mph, diminishing to ZERO at ~39 mph; was (v / 60 mph)^4,
  // never quite zero)
  const ang = (side - ANG_MIN) / (1 - ANG_MIN),
    spd = speed < MPH39 ? 0
    : speed < MPH60 ? ((speed - MPH39) / (MPH60 - MPH39)) ** 2
      : Math.min(2.5, 1 + (speed - MPH60) / 9);
  const chance = (pctOf(car.surface || {}) / 100) * ang * spd * Math.min(1.6, 1 / stability);
  if (rnd() < chance) {
    // (it lifts first - some trips are saved: physics/tip.ts)
    startTip(car, Math.sign(vLat), rnd);
    return true;
  }
  return false;
}

// one sim step of a rolling / overturned car (instead of vehicle.step). onHit(kind, side) for the
// damage (main.ts -> damage.ts)
export function stepRoll(car: RollCar, dt: number, onHit: RollHit) {
  const state = car.roll!, surface = car.surface || {}, gravity = 9.81,
    speed = Math.hypot(car.vx, car.vy);
  // (what a hit left pending is over: it must not start another roll after this one)
  clearPendingRoll(car as PendingRoll);
  if (state.phase === 'rolling' && spinStep(car, state, dt, onHit)) return;
  rollFall(car, dt);
  slopePull(car, dt);
  // the body slides on whatever it is lying on (while rolling: mostly in the air, little drag)
  const friction = state.phase === 'rolling' ? 0.25 : muBody(surface);
  if (speed > 0.01) {
    const slow = Math.min(speed, friction * gravity * dt);
    car.vx -= car.vx / speed * slow;
    car.vy -= car.vy / speed * slow;
  }
  car.yawRate *= Math.exp(-(state.phase === 'rolling' ? 0.8 : 2.5) * dt);
  car.heading += car.yawRate * dt;
  car.x += car.vx * dt;
  car.y += car.vy * dt;
  // metal on hard ground: sparks (render/particles.ts) and a chance to break it
  // (world/metalscrape.ts) - tumbling as well as sliding on a side or the roof (owner: sparks
  // while crash rolling); never on soft ground (a trap is not: mu 0.45 = 'metal on tarmac'), and
  // not while it is on its WHEELS mid-tumble. The ground is read HERE, under the car now (owner
  // 11-07: "check it can't spark on soft surfaces even if rolling" - car.surface was the ground
  // it had when it tipped over, so a car rolling off the tarmac onto the grass sparked on)
  const face = ((Math.round(state.phi / HALF_PI) % 4) + 4) % 4;
  car.sparks = speed > 3 && face !== 0 && !!groundAt(car.x, car.y).surface?.hard;
  state.still = speed < 0.8 ? state.still + dt : 0;
  if (car.t) { car.t.vLong = speed; }
  car.rpm = Math.max(800, (car.rpm || 800) - 3000 * dt);
}

// the body's fall while it tumbles (physics/loads.ts's vertical gravity scale)
const FALL_G = 9.81 * 1.4, AIR_OFF = 0.3;
/**
 * A rolling or overturned car's body falls to the ground under it (owner 11-09, Deaf Valley: a car
 * tumbling off a drop goes down into the gorge, not on at the height it rolled at), and lies on it;
 * its airtime is counted again, so the slope pulls it once it is down (world/wear.ts applyGround).
 * @param car the car
 * @param dt the step, s
 */
function rollFall(car: RollCar, dt: number) {
  const axle = (zKey: 'zF' | 'zR', vKey: 'zvF' | 'zvR', ground: number) => {
    let height = car[zKey] ?? ground, speed = car[vKey] ?? 0;
    if (height > ground) {
      speed -= FALL_G * dt;
      height += speed * dt;
    }
    if (height <= ground) { height = ground; speed = 0; }
    car[zKey] = height;
    car[vKey] = speed;
    return height - ground;
  };
  const upF = axle('zF', 'zvF', car.groundF ?? 0), upR = axle('zR', 'zvR', car.groundR ?? 0);
  car.z = ((car.zF ?? 0) + (car.zR ?? 0)) / 2;
  car.air = upF > AIR_OFF && upR > AIR_OFF ? car.air + dt : 0;
}

/**
 * The slope's pull on a rolling or overturned car (owner 11-09, Deaf Valley's gorges: it slides and
 * tumbles down a slope into the gorge; on a gentle one its body's friction holds it, as before).
 * @param car the car (slopeLong / slopeLat from world/wear.ts applyGround)
 * @param dt the step, s
 */
function slopePull(car: RollCar, dt: number) {
  const mass = (car.spec.mass || 1200) * (car.mods?.mass || 1), long = car.slopeLong || 0,
    lat = car.slopeLat || 0, cosH = Math.cos(car.heading), sinH = Math.sin(car.heading);
  car.vx += ((long * cosH - lat * sinH) / mass) * dt;
  car.vy += ((long * sinH + lat * cosH) / mass) * dt;
}

/**
 * The spin of a rolling car for one step: quarter-turn hits and the settle onto a face.
 * @returns true when the car came to rest on its wheels (the roll is over)
 */
function spinStep(car: RollCar, state: RollState, dt: number, onHit: RollHit) {
  // by its shape (physics/rollshape.ts)
  const shape = rollShapeOf(car.spec.id);
  const was = Math.floor(state.phi / HALF_PI + 1e-9 * Math.sign(state.w));
  state.phi += state.w * dt;
  const now = Math.floor(state.phi / HALF_PI + 1e-9 * Math.sign(state.w));
  if (now !== was) {   // a quarter turn: the body meets the ground on its next face
    // 1 / 3 a side, 2 the roof, 0 the wheels
    const face = ((Math.round(state.phi / HALF_PI) % 4) + 4) % 4,
      hit = shapedHit(shape, Math.random);
    state.w *= hit.spin;
    car.vx *= hit.speed;
    car.vy *= hit.speed;
    // rolling toward +y lands on its +y side first; back on its wheels, the side it came off
    // lands first (from the -y side rolling toward +y): that side's wheels (physics/openwheel.ts)
    if (onHit) onHit(
      face === 2 ? 'roof' : face === 0 ? 'wheels' : 'side',
      face === 1 || (face === 0 && state.w < 0) ? 1 : -1,
      Math.abs(state.w),
    );
  }
  if (Math.abs(state.w) >= SETTLE_W) return false;
  // may it rest on a side? once, as it starts to settle
  if (state.sideOk === undefined) state.sideOk = Math.random() < shape.side;
  return settleStep(car, state, dt, !state.sideOk);
}

/**
 * Under SETTLE_W a rolling car falls onto the nearest face (one that cannot rest on a side:
 * its wheels or its roof).
 * @returns true when it came to rest on its wheels (the roll is over)
 */
function settleStep(car: RollCar, state: RollState, dt: number, noSide: boolean) {
  const unit = noSide ? Math.PI : HALF_PI, target = Math.round(state.phi / unit) * unit;
  state.w += ((target - state.phi) * 30 - state.w * 7) * dt;
  if (Math.abs(target - state.phi) < 0.03 && Math.abs(state.w) < 0.3) {
    const face = ((Math.round(target / HALF_PI) % 4) + 4) % 4;
    state.phi = face * HALF_PI;
    state.w = 0;
    state.phase = face === 0 ? 'none' : face === 2 ? 'roof' : 'side';
    // back on its wheels: done - and no more sparks (owner 11-07: "if they land on their wheels
    // again they can continue sparking - they shouldn't"; the flag was only cleared on a reset)
    if (state.phase === 'none') { car.roll = null; car.sparks = false; return true; }
  }
  return false;
}

