// physics/trailer.ts - THE SCANYAH's TRAILER ON ITS PIN (owner: yes to the four choices:
// a half load of ~10 t, the hitch stop at +-85 deg, a broken pin in a big crash, reversing as in
// life). The trailer is a second body (x, y, heading, vx, vy, yawRate) with no engine and no
// steering: one axle group (its three axles' grip and load), rolling resistance, drag, and brakes
// that follow the tractor's pedal (its EBS: they never lock). Each step, after the tractor and the
// trailer have moved, a POINT JOINT at the fifth wheel (the tractor 0.5 m ahead of its rear axle,
// the trailer's kingpin) pulls the two pins together: a sequential impulse that removes the pins'
// relative speed, each body taking its share by its mass and its yaw inertia about the pin - so
// the tractor pulls it, it pushes the tractor under braking, it cuts inside a bend, and a tractor
// whose rear wheels lock or spin while the trailer pushes folds round (a jack-knife). The hitch
// angle stops at HITCH_MAX (the cab against the trailer's front); an impulse past PIN_BREAK_NS in
// one step (a big crash) breaks the pin and the trailer runs free. The trailer's front weight on
// the fifth wheel loads the tractor's axles (car.hitchLoad: physics/loads.ts). A teleport of the
// tractor (a reset) lines the trailer up behind it again, on a whole pin.
import { makeCar, type Car } from '../vehicle.ts';
import { spec as rowSpec, type Spec } from '../cars.ts';
import { SCANYAH_TRAILER } from '../newcars.ts';
import { PAINT_STOCK } from '../carpaint.ts';
import { trailerTipGive } from './trailroll.ts';
import { FIX } from '../core/fixes.ts';
import { OVERRUN_LEVER, isTowBody, towBallBehindAxleM, towBodyOf, towSpec, type TowFields }
  from './towbodies.ts';
import { tipPoint } from './tip.ts';
import { CARGO_CHOICES, REFERENCE_TIP_GIVE, cargoOf } from './cargo.ts';
import type { DamageCar } from '../damage.ts';
import { buildLoad, hasLoad, type CargoLoad } from './cargoloose.ts';
import {
  TRAILER_WHEELS, trailerAxleX, trailerHalfTrack, trailerWheelCount, type WheelSeen,
} from '../world/wheels.ts';

/**
 * A trailer: a car body stepped here, whether its pin still holds, and the pin's gap (m).
 */
export type Trailer = Car & { pinFree?: boolean; pinGap?: number;
  // a towed body's push on its car at the last step, N (physics/towbodies.ts)
  towPush?: number;
  // it has been clear of its own cab since it broke free (contact.ts)
  cabClear?: boolean;
  // a tanker's litres left and its leak's rate (world/tankspill.ts)
  litres?: number; leakLps?: number; dropS?: number;
  // the load's pieces, straps and wear (physics/cargoloose.ts)
  load?: CargoLoad;
  // each wheel's slip speed (m/s) and the cells it has just been over
  // (world/trailwear.ts)
  wheelSlip?: number[]; wheelSeen?: WheelSeen[];
  // (where a reset puts it - game/rigreset.ts; taken once by lineUpTrailer)
  resetPose?: { x: number; y: number; heading: number } | null };
/** A tractor that may tow one. */
export type Tractor = Car & { trailer?: Trailer | null; hitchLoad?: number;
  // m the hitch is ahead of the rear axle for the car's axle loads (a tow ball: behind it, < 0);
  // unset: an artic's fifth wheel
  hitchAheadM?: number;
  // the towed body (physics/towbodies.ts row) a car that is no tractor pulls on its ball: set by
  // the garage's TOWING row at a launch (chooseTow), null/unset: none
  towBody?: string | null;
  // the garage's TRAILER row (TRAILER_CHOICES id) the next trailer is built from
  trailerChoice?: string };

// the tractor that tows a trailer
export const TRACTOR_ID = 'scanyah-r450';
// every tractor unit that can pull a trailer on its fifth wheel (the roster's two: the Scanyah and
// the Volvoh; the Kamass 4326 and the buses are rigid), the garage's TRAILER
// row for each.
export const TRACTOR_IDS = [TRACTOR_ID, 'volvoh-fh460'];
/**
 * Whether a roster id (an AI's '#n' too) is a tractor unit that tows.
 * @param carId the id
 * @returns true for a tractor unit
 */
export const isTractorId = (carId: unknown): boolean =>
  TRACTOR_IDS.includes(String(carId).split('#')[0]);
// the garage's TRAILER row for a tractor unit (menu/garage.ts; owner: no load chooser): none, or
// the half-loaded curtainsider - hitched unless the player chose none
export const TRAILER_CHOICES = [{ id: 'curtain', name: 'CURTAINSIDER · HALF-FULL' },
  // (the flatbeds, the box and the tankers with their loads - physics/cargo.ts)
  ...CARGO_CHOICES.map((choice) => ({ id: choice.id, name: choice.name })),
  { id: 'none', name: 'WITHOUT' }];

/**
 * A launch's trailer for a tractor (the garage's choice): none drops it; else hitched at the first
 * step (hitchTrailer).
 * @param car the player's car
 * @param choice the garage's choice (TRAILER_CHOICES id; none set: the curtainsider)
 */
export function chooseTrailer(car: Tractor, choice: string | undefined): void {
  if (!isTractorId(car.spec.id)) return;
  car.trailerChoice = choice;
  if (choice === 'none') car.trailer = null;
  // (a trailer hitched before the choice - the menus' own steps - is built again, if it is not
  // the chosen one)
  else if (car.trailer === null
    || (car.trailer && car.trailer.spec.cargo !== cargoOf(choice)?.id)) {
    car.trailer = undefined;
  }
}
/**
 * A launch's towed body for a car that is no tractor (?towing; the garage's TOWING row): none, or
 * a body row hitched at the first step (hitchTrailer).
 * @param car the player's car
 * @param bodyId the garage's choice (physics/towbodies.ts row id; none set: nothing)
 */
export function chooseTow(car: Tractor, bodyId: string | undefined): void {
  if (isTractorId(car.spec.id)) return;
  const wanted = FIX.towing && bodyId && towBodyOf(bodyId) ? bodyId : null;
  if ((car.towBody ?? null) === wanted) return;
  car.towBody = wanted;
  car.trailer = undefined;
}

/**
 * The tip point (m/s2) of the trailer a tractor tows or will tow, null for a car without one.
 * @param car the car
 * @returns the sideways acceleration that lifts the trailer's inside wheels, or null
 */
export function towTipPoint(car: Car): number | null {
  const tractor = car as Tractor;
  if (tractor.trailer === null || !isTractorId(car.spec.id)) return null;
  const body = tractor.trailer ?? { spec: trailerSpec(tractor.trailerChoice) };
  return tipPoint(body as Car);
}

/**
 * The bodies a car tows (its trailer, hitched or loose), none for a car without one.
 * @param car the car
 * @returns the trailers
 */
export function towedBodies(car: unknown): Trailer[] {
  const trailer = (car as Tractor).trailer;
  return trailer ? [trailer] : [];
}
// m the fifth wheel sits ahead of the tractor's rear axle
export const FIFTH_WHEEL_AHEAD = 0.5;
const GRAVITY = 9.81;
// rad the hitch angle stops at (the cab against the trailer's front)
const HITCH_MAX = 85 * Math.PI / 180;
// m/s of the trailer's speed the pin takes away in one step that breaks it (EST: the barrier clamp
// stops a car dead in one step, so a head-on hit of ~45 km/h+ - the joint shares that stop by mass;
// never braking, pulling or a crash spread over steps: those take well under 1 m/s a step)
const PIN_BREAK_DV = 4;
// the joint's sweeps a step, its position correction's share a step (Baumgarte)
const JOINT_PASSES = 3, JOINT_BETA = 0.2;
// the trailer's rolling resistance (its tyres' share of its axle load) and its brakes' share of
// its axle's grip at a full pedal (EBS: short of locking)
const ROLL_RES = 0.006, BRAKE_SHARE = 0.9;
// m/s along itself below which a trailer is standing: its brakes hold it against the hill's pull
const STANDING_MPS = 0.1;

/**
 * The trailer's full spec: its row (newcars.ts SCANYAH_TRAILER) and its paint parts over a spec's
 * shared defaults (the tractor's), its wheelbase (the pin to its axle group) and its yaw inertia
 * (a box's: no izzK, a car's feel); a garage choice's body and load set its mass and
 * the height of its centre of gravity (physics/cargo.ts).
 * @param choiceId the garage's TRAILER choice (none: the half-loaded curtainsider)
 * @returns the spec
 */
function trailerSpec(choiceId?: string): Spec {
  const out = { ...rowSpec(TRACTOR_ID), ...SCANYAH_TRAILER, fullBox: true,
    ...PAINT_STOCK[SCANYAH_TRAILER.id] } as Spec;
  const cargo = cargoOf(choiceId);
  if (cargo) {
    out.mass = cargo.emptyKg + cargo.loadKg;
    out.cg = cargo.cgM;
    out.cargo = cargo.id;
  }
  out.L = out.lf + out.lr;
  out.Izz = out.mass * (out.len * out.len + out.wid * out.wid) / 12;
  // (its springs, tyres and load lift it at physics/trailroll.ts TRAILER_TIP_G)
  (out as Spec & { tipGive?: number }).tipGive = cargo ? REFERENCE_TIP_GIVE : trailerTipGive(out);
  return out;
}

/** The lamps' state a trailer shows of its tractor's (render/riglamps.ts). */
interface Lamps { lightsOn?: boolean; brakeLight?: number; indicator?: number; hazard?: boolean;
  hazardUntil?: number; rainLight?: boolean; gear?: number }

/**
 * The trailer's rear lamps lit as its tractor's - tail, brake, indicators, hazards, rain and
 * reversing light - while its pin holds (their cable); dark once the pin has broken.
 * @param car the tractor
 */
export function mirrorLamps(car: Tractor): void {
  const trailer = car.trailer as (Trailer & Lamps) | null | undefined;
  if (!trailer) return;
  const from = car as Tractor & Lamps, lit = !trailer.pinFree;
  trailer.lightsOn = lit && !!from.lightsOn;
  trailer.brakeLight = lit ? from.brakeLight || 0 : 0;
  trailer.indicator = lit ? from.indicator || 0 : 0;
  trailer.hazard = lit && !!from.hazard;
  trailer.hazardUntil = lit ? from.hazardUntil || 0 : 0;
  trailer.rainLight = lit && !!from.rainLight;
  trailer.gear = lit && (from.gear || 0) < 0 ? -1 : 1;
}

/**
 * The tractor's pin, world m: 0.5 m ahead of its rear axle.
 * @param car the tractor
 * @returns its offset from the tractor's middle and the point
 */
function tractorPin(car: Car, trailer?: Trailer) {
  // (a towed body hangs on a ball behind the rear axle, an artic's on its fifth wheel ahead of it)
  const along = trailer?.spec && isTowBody(trailer) ? -(car.spec.lr + towBallBehindAxleM(car.spec))
    : -(car.spec.lr - FIFTH_WHEEL_AHEAD), cosH = Math.cos(car.heading),
    sinH = Math.sin(car.heading);
  const offX = cosH * along, offY = sinH * along;
  return { rx: offX, ry: offY, x: car.x + offX, y: car.y + offY };
}

/**
 * The trailer's kingpin, world m: its row's lf ahead of its middle.
 * @param trailer the trailer
 * @returns its offset from the trailer's middle and the point
 */
function trailerPin(trailer: Car) {
  const offX = Math.cos(trailer.heading) * trailer.spec.lf,
    offY = Math.sin(trailer.heading) * trailer.spec.lf;
  return { rx: offX, ry: offY, x: trailer.x + offX, y: trailer.y + offY };
}

/**
 * Holds a trailer rolling with its tractor on the pin - its kingpin put on the fifth
 * wheel (its own heading kept), sliding as the tractor does (physics/trailroll.ts).
 * @param car the tractor
 * @param trailer its trailer
 */
export function holdOnPin(car: Car, trailer: Trailer): void {
  const pin = tractorPin(car, trailer), own = trailerPin(trailer);
  trailer.x += pin.x - own.x;
  trailer.y += pin.y - own.y;
  trailer.vx = car.vx;
  trailer.vy = car.vy;
}

/**
 * Puts the trailer in line behind its tractor, at rest with it (a reset, a new car).
 * @param car the tractor
 * @param trailer its trailer
 */
export function lineUpTrailer(car: Car, trailer: Trailer): void {
  const pin = tractorPin(car, trailer), placed = trailer.resetPose;
  trailer.resetPose = null;
  // (a reset's pose following the road - game/rigreset.ts - else straight behind)
  trailer.heading = placed ? placed.heading : car.heading;
  trailer.x = placed ? placed.x : pin.x - Math.cos(car.heading) * trailer.spec.lf;
  trailer.y = placed ? placed.y : pin.y - Math.sin(car.heading) * trailer.spec.lf;
  trailer.vx = car.vx; trailer.vy = car.vy; trailer.yawRate = 0;
  trailer.pinFree = false;
  if (trailer.cabClear) trailer.cabClear = false;
  car.rigReset = false;
  // (a reset rights it - its two-wheel state or roll gone)
  trailer.roll = null;
  (trailer as Trailer & { _tipPull?: number })._tipPull = 0;
  trailer._p = null;
}

/**
 * How far a car reaches ahead of and behind its middle, m: a tractor that will tow (its trailer
 * not dropped by the garage's row) to its trailer's tail - lined up as lineUpTrailer puts it;
 * any other car half its length each way.
 * @param car the car
 * @param towing it will tow
 * @returns { front, rear } m
 */
export function rigExtents(car: Tractor, towing: boolean): { front: number; rear: number } {
  const half = car.spec.len / 2;
  if (!towing || car.trailer === null || !(isTractorId(car.spec.id) || car.towBody))
    return { front: half, rear: half };
  const { trailer, pinBack } = towedOf(car);
  return { front: half, rear: Math.max(half, pinBack + trailer.lf + trailer.len / 2) };
}

/**
 * The body a car will tow and where its pin is behind the car's middle, m: an artic's trailer on
 * its fifth wheel, or a towed body (?towing) on its ball.
 * @param car the car
 * @returns the body's spec and the pin's place
 */
function towedOf(car: Car): { trailer: Spec; pinBack: number } {
  const tow = (car as Tractor).towBody ? towBodyOf((car as Tractor).towBody!) : undefined;
  if (tow) return { trailer: towSpec(tow), pinBack: car.spec.lr + towBallBehindAxleM(car.spec) };
  return { trailer: trailerSpec((car as Tractor).trailerChoice),
    pinBack: car.spec.lr - FIFTH_WHEEL_AHEAD };
}

/**
 * A rig's lengths for placing its trailer (game/rigreset.ts): the tractor's pin behind its middle,
 * the trailer's middle and its axle group behind the pin, its length and width, m.
 * @param car the tractor
 * @returns the lengths
 */
export function rigGeometry(car: Car) {
  const { trailer, pinBack } = towedOf(car);
  return { pinBack, lf: trailer.lf, wheelbase: trailer.L!, len: trailer.len, wid: trailer.wid };
}

/**
 * The trailer's middle behind a tractor's, m (lined up: lineUpTrailer).
 * @param car the tractor
 * @returns m behind its middle, its length and width
 */
export function trailerBehind(car: Car): { back: number; len: number; wid: number } {
  const { trailer, pinBack } = towedOf(car);
  return { back: pinBack + trailer.lf, len: trailer.len,
    wid: trailer.wid };
}

/**
 * Hitches a trailer to a tractor that tows one (a new player car).
 * @param car the car
 * @returns its trailer, or null
 */
export function attachTrailer(car: Tractor): Trailer | null {
  if (car.towBody) return attachTowBody(car, car.towBody);
  if (!isTractorId(car.spec.id)) return null;
  const trailer = makeCar(TRACTOR_ID) as Trailer;
  trailer.spec = trailerSpec(car.trailerChoice);
  trailer.litres = cargoOf(car.trailerChoice)?.litres;
  if (hasLoad(trailer.spec.cargo)) trailer.load = buildLoad(trailer.spec);
  car.trailer = trailer;
  lineUpTrailer(car, trailer);
  return trailer;
}

/**
 * A RESET or RESTART gives the rig its trailer as the race began (owner 12-08): a
 * new trailer, hitched, with its full load (every piece aboard, straps 1, no wear), its tank full,
 * no roll or damage; the repair bill it had carries over (a reset keeps it, a restart clears it
 * after). A tractor with no trailer, or driven WITHOUT one, is left alone.
 * @param car the player's car
 * @returns true when the trailer was made again
 */
export function refitTrailer(car: Tractor): boolean {
  const isTow = !!car.towBody;
  if (!isTow && (!isTractorId(car.spec.id) || car.trailerChoice === 'none')) return false;
  if (car.trailer === null) return false;
  const old = car.trailer;
  const fresh = attachTrailer(car);
  if (fresh && old) {
    Object.assign(fresh, { dmgBill: (old as DamageCar).dmgBill,
      dmgHits: (old as DamageCar).dmgHits });
    // (what the ground under it said last: a frame may be drawn before its first step - the
    // renderer reads trailer.surface.hard)
    fresh.surface = old.surface ?? car.surface;
    Object.assign(fresh, { groundF: old.groundF, groundR: old.groundR });
  }
  return !!fresh;
}

/**
 * Once a frame and before each step: hitches a trailer to a tractor that has none yet (a
 * new player car, before its race starts), and lines it up again behind one that was put
 * somewhere (a reset).
 * @param car the player's car
 * @returns its trailer, or null
 */
export function hitchTrailer(car: Tractor): Trailer | null {
  if (car.trailer === undefined) return attachTrailer(car);
  if (car.trailer && wasReset(car)) lineUpTrailer(car, car.trailer);
  return car.trailer;
}

// the impulse (N s) the joint gave the tractor in the sweeps of this step: summed by stepTrailer
// for a towed body's overrun brake (the trailer pushing the car is a forward impulse on it)
const JOINT_IMPULSE = { x: 0, y: 0 };
// the axle group's forces of the last step (the tools read them): sideways and
// braking N, and the yaw moment N m of all its wheels
export const TRAILER_FORCES = { lateral: 0, braking: 0, yaw: 0 };
// the slip (of the wheel's own demand, against its grip) from which a wheel marks, and in which it
// is all the way to its axle's slip speed (physics/wheelspin.ts MARK_FROM)
const MARK_FROM = 0.9, MARK_FULL = 1.1;

/**
 * The axle group's forces from its six wheels, each on its own ground - a wheel
 * carries a sixth of the load, asks a sixth of the cornering stiffness's force, and is held by its
 * own grip (mu x its ground's); the brakes take their share of each wheel's grip. A wheel on
 * grass or ice grips less than its pair on tarmac, and the difference turns the trailer. Fills
 * TRAILER_FORCES and each wheel's slip speed (the marks, the ice's scrub).
 * @param trailer the trailer (its wheels' ground: wheelSurf)
 * @param load the axle group's load, N
 * @param slip the axle group's slip angle, rad
 * @param axleSlipSpeed the axle group's sideways speed, m/s
 * @param pedal the brake pedal that acts, 0..1 (signed against the travel)
 */
function sixWheelForces(trailer: Trailer, load: number, slip: number, axleSlipSpeed: number,
  pedal: number): void {
  const spec = trailer.spec, under = trailer.wheelSurf, half = trailerHalfTrack(spec);
  const wheels = trailerWheelCount(spec);
  const share = load / wheels, demand = -spec.caR * slip / wheels;
  // (always six long: the wheel marks read six - a body with fewer leaves the rest at 0)
  const slips = trailer.wheelSlip
    || (trailer.wheelSlip = new Array(TRAILER_WHEELS).fill(0));
  let lateral = 0, braking = 0, yaw = 0, fastest = 0;
  for (let i = 0; i < wheels; i++) {
    const wheelMu = under && under.length === wheels && under[i].mu !== undefined
      ? under[i].mu! : trailer.surface?.mu ?? 1;
    const grip = spec.mu * wheelMu * share;
    const side = i & 1 ? -1 : 1;
    const sideways = Math.max(-grip, Math.min(grip, demand));
    const brake = pedal * grip;
    lateral += sideways;
    braking += brake;
    yaw += sideways * trailerAxleX(spec, i >> 1) - side * half * brake;
    const used = grip > 0 ? Math.abs(demand) / grip : 0;
    slips[i] = Math.abs(axleSlipSpeed)
      * Math.max(0, Math.min(1, (used - MARK_FROM) / (MARK_FULL - MARK_FROM)));
    fastest = Math.max(fastest, slips[i]);
  }
  TRAILER_FORCES.lateral = lateral;
  TRAILER_FORCES.braking = braking;
  TRAILER_FORCES.yaw = yaw;
  trailer.t.slipSpeedR = fastest;
}

/**
 * The brakes' pedal, signed against the travel; standing, against the hill's pull and only as much
 * as it takes to hold it.
 * @param trailer the trailer
 * @param brake the pedal, 0..1
 * @param vLong its speed along itself, m/s
 * @param load the axle group's load, N
 * @returns the share of the wheels' grip, -1..1
 */
function signedPedal(trailer: Trailer, brake: number, vLong: number, load: number): number {
  const most = brake * BRAKE_SHARE;
  if (Math.abs(vLong) > STANDING_MPS) return -Math.sign(vLong) * most;
  const hold = trailer.spec.mu * (trailer.surface?.mu ?? 1) * load;
  if (!(hold > 0)) return 0;
  return Math.max(-most, Math.min(most, -(trailer.slopeLong || 0) / hold));
}

/**
 * The trailer's own forces for one step - its axle group's sideways grip (cornering stiffness x
 * slip, capped by its grip x load), its brakes on the tractor's pedal, rolling resistance and drag
 * - and its body moved by them.
 * @param trailer the trailer
 * @param brake the tractor's brake pedal, 0..1
 * @param dt the step, s
 */
function stepBody(trailer: Trailer, brake: number, dt: number): void {
  const spec = trailer.spec, mass = spec.mass, cosH = Math.cos(trailer.heading),
    sinH = Math.sin(trailer.heading);
  const vLong = trailer.vx * cosH + trailer.vy * sinH,
    vLat = -trailer.vx * sinH + trailer.vy * cosH;
  // its axle group carries its middle's share (the rest is on the pin)
  const load = mass * GRAVITY * spec.lf / (spec.lf + spec.lr);
  const slip = Math.atan2(vLat - trailer.yawRate * spec.lr, Math.max(1, Math.abs(vLong)));
  const rolling = Math.abs(vLong) > 0.05 ? -Math.sign(vLong) * ROLL_RES * load : 0;
  // (each wheel on its own ground)
  sixWheelForces(trailer, load, slip, vLat - trailer.yawRate * spec.lr,
    signedPedal(trailer, brake, vLong, load));
  const lateral = TRAILER_FORCES.lateral, braking = TRAILER_FORCES.braking,
    yawMoment = TRAILER_FORCES.yaw;
  // the ground under it pulls it as it pulls a car (world/wear.ts applySlopeForces)
  const pull = trailer.slopeLat || 0, pullYaw = trailer.slopeYaw || 0;
  const longitudinal = rolling + braking - spec.dragC * vLong * Math.abs(vLong)
    + (trailer.slopeLong || 0);
  trailer.vx += (longitudinal * cosH - (lateral + pull) * sinH) / mass * dt;
  trailer.vy += (longitudinal * sinH + (lateral + pull) * cosH) / mass * dt;
  trailer.yawRate += (yawMoment + pullYaw) / spec.Izz * dt;
  trailer.heading += trailer.yawRate * dt;
  trailer.x += trailer.vx * dt;
  trailer.y += trailer.vy * dt;
}

/**
 * One sweep of the point joint: the impulse that removes the pins' relative speed (and a share of
 * their gap), split by each body's mass and yaw inertia about its pin.
 * @param car the tractor
 * @param trailer the trailer
 * @param dt the step, s
 * @returns the impulse's size, N s
 */
function jointSweep(car: Car, trailer: Trailer, dt: number): number {
  const pinA = tractorPin(car, trailer), pinB = trailerPin(trailer);
  const massA = car.spec.mass * (car.mods?.mass ?? 1), inertiaA = car.spec.Izz;
  const massB = trailer.spec.mass, inertiaB = trailer.spec.Izz;
  const relX = car.vx - car.yawRate * pinA.ry - (trailer.vx - trailer.yawRate * pinB.ry)
    + JOINT_BETA / dt * (pinA.x - pinB.x);
  const relY = car.vy + car.yawRate * pinA.rx - (trailer.vy + trailer.yawRate * pinB.rx)
    + JOINT_BETA / dt * (pinA.y - pinB.y);
  const inv = 1 / massA + 1 / massB;
  const k11 = inv + pinA.ry * pinA.ry / inertiaA + pinB.ry * pinB.ry / inertiaB;
  const k12 = -pinA.rx * pinA.ry / inertiaA - pinB.rx * pinB.ry / inertiaB;
  const k22 = inv + pinA.rx * pinA.rx / inertiaA + pinB.rx * pinB.rx / inertiaB;
  const det = k11 * k22 - k12 * k12;
  if (!(Math.abs(det) > 1e-12)) return 0;
  const impX = -(k22 * relX - k12 * relY) / det, impY = -(-k12 * relX + k11 * relY) / det;
  car.vx += impX / massA; car.vy += impY / massA;
  JOINT_IMPULSE.x += impX;
  JOINT_IMPULSE.y += impY;
  car.yawRate += (pinA.rx * impY - pinA.ry * impX) / inertiaA;
  trailer.vx -= impX / massB; trailer.vy -= impY / massB;
  trailer.yawRate -= (pinB.rx * impY - pinB.ry * impX) / inertiaB;
  return Math.hypot(impX, impY);
}

/**
 * The hitch angle's stop, one sweep: folded past HITCH_MAX, a yaw impulse between the two (shared
 * by their yaw inertias) takes away their folding rate and a share of the overshoot - the cab
 * against the trailer's front.
 * @param car the tractor
 * @param trailer the trailer
 * @param dt the step, s
 */
function hitchStop(car: Car, trailer: Trailer, dt: number): void {
  const angle = Math.atan2(Math.sin(trailer.heading - car.heading),
    Math.cos(trailer.heading - car.heading));
  const tow = (trailer.spec as { tow?: TowFields }).tow;
  const over = Math.abs(angle) - (tow ? tow.hitchMaxDeg * Math.PI / 180 : HITCH_MAX);
  if (over <= 0) return;
  const side = Math.sign(angle);
  const folding = (trailer.yawRate - car.yawRate) * side + JOINT_BETA / dt * over;
  if (folding <= 0) return;
  const turn = folding / (1 / car.spec.Izz + 1 / trailer.spec.Izz);
  trailer.yawRate -= side * turn / trailer.spec.Izz;
  car.yawRate += side * turn / car.spec.Izz;
}

/**
 * Whether the tractor was put somewhere since the trailer's last step: only a real reset
 * (vehicle.ts reset) says so; a contact's push of a rolling cab is no reset.
 * @param car the tractor
 * @returns it was reset
 */
function wasReset(car: Car): boolean {
  return !!car.rigReset;
}

/**
 * The brake pedal a towed body brakes on: none, the car's pedal (EBS), or its overrun - the
 * push on the coupling of the last step (its weight pressing on the car as the car slows) times
 * the lever, as a share of what its tyres can hold.
 * @param trailer the towed body
 * @param brake the tractor's brake pedal, 0..1
 * @returns the pedal, 0..1
 */
function towPedal(trailer: Trailer, brake: number): number {
  const tow = (trailer.spec as { tow?: TowFields }).tow!;
  if (tow.brakes === 'none') return 0;
  if (tow.brakes === 'ebs') return brake;
  const spec = trailer.spec, holdN = spec.mu * spec.mass * GRAVITY * spec.lf / (spec.lf + spec.lr);
  return Math.min(1, OVERRUN_LEVER * Math.max(0, trailer.towPush ?? 0) / holdN);
}

/**
 * A towed body's push on its car this step (N, forward on the car: the weight pressing on the
 * ball under braking) from the joint's impulse, and where its ball is for the car's axle loads.
 * @param car the tractor
 * @param trailer the towed body
 * @param dt the step, s
 */
function noteTowPush(car: Tractor, trailer: Trailer, dt: number): void {
  trailer.towPush = (JOINT_IMPULSE.x * Math.cos(trailer.heading)
    + JOINT_IMPULSE.y * Math.sin(trailer.heading)) / dt;
  car.hitchAheadM = -towBallBehindAxleM(car.spec);
}

/**
 * Hitches a towed body (?towing) to a car, lined up behind it at rest.
 * @param car the car that tows
 * @param bodyId the body's row (physics/towbodies.ts)
 * @returns the body, or null (the switch is off, or no such row)
 */
export function attachTowBody(car: Tractor, bodyId: string): Trailer | null {
  const body = FIX.towing ? towBodyOf(bodyId) : undefined;
  if (!body) return null;
  const trailer = makeCar(TRACTOR_ID) as Trailer;
  const spec = towSpec(body);
  (spec as Spec & { tipGive?: number }).tipGive = trailerTipGive(spec);
  trailer.spec = spec;
  // (a car trailer's car, as a transporter's: its load - physics/cargoloose.ts)
  if (hasLoad(spec.cargo)) trailer.load = buildLoad(spec);
  car.trailer = trailer;
  lineUpTrailer(car, trailer);
  return trailer;
}

/**
 * One step of a tractor's trailer, after the tractor's own step: its body moved by its
 * forces, then the joint and the hitch stop (unless the pin has broken), and its weight on the
 * fifth wheel for the tractor's next step.
 * @param car the tractor
 * @param brake the tractor's brake pedal, 0..1
 * @param dt the step, s
 */
export function stepTrailer(car: Tractor, brake: number, dt: number): void {
  const trailer = car.trailer;
  if (!trailer) return;
  if (wasReset(car)) lineUpTrailer(car, trailer);
  const isTow = isTowBody(trailer);
  stepBody(trailer, trailer.pinFree ? 0 : isTow ? towPedal(trailer, brake) : brake, dt);
  car.hitchLoad = 0;
  if (trailer.pinFree) return;
  let impulse = 0;
  JOINT_IMPULSE.x = 0;
  JOINT_IMPULSE.y = 0;
  for (let pass = 0; pass < JOINT_PASSES; pass++) {
    hitchStop(car, trailer, dt);
    impulse += jointSweep(car, trailer, dt);
  }
  if (isTow) noteTowPush(car, trailer, dt);
  else if (impulse > PIN_BREAK_DV * trailer.spec.mass) {
    trailer.pinFree = true;
    return;
  }
  trailer.pinGap = Math.hypot(tractorPin(car, trailer).x - trailerPin(trailer).x,
    tractorPin(car, trailer).y - trailerPin(trailer).y);
  car.hitchLoad = trailer.spec.mass * GRAVITY * trailer.spec.lr
    / (trailer.spec.lf + trailer.spec.lr);
}
