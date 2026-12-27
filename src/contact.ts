import { noteHit, type HitNoter } from './physics/punctures.ts';
import { wheelContacts, type WheelCar } from './physics/openwheel.ts';
import { sameLevel } from './world/crossinggeo.ts';
import { rolledFoot, type Foot, type FootBody } from './physics/rollfoot.ts';
import { findContactPoint, type GroundBox } from './physics/contactpoint.ts';
import { noteTouchOf } from './physics/touchfrom.ts';
import { FIX } from './core/fixes.ts';
// contact.ts — CAR-TO-CAR CONTACT (AI stage 1; requirement: full contact). Every pair of cars is
// tested as two oriented boxes with the separating-axis test (the same test solidClamp
// uses for props). On overlap: the two are pushed apart along the axis of least overlap, split
// by mass; if they are closing, an jolt along that axis (restitution CAR_E), a little
// sideways scrub (CAR_SCRAPE), and a yaw kick from where the contact is relative to each centre
// — so a tap on the rear quarter turns a car, a straight shunt does not.
// Damage comes later (roadmap F); this only moves cars. Units: metres, seconds, kg.
export const CAR_E = 0.25;         // bounciness of a car-to-car hit
// share of the sideways relative speed removed per contact (door-rubbing friction)
const CAR_SCRAPE = 0.12;

/** A trailer as the contact reads it: whether it left its pin, and whether it has left its cab. */
interface TowedBody { pinFree?: boolean; cabClear?: boolean }

/**
 * The trailer of a tractor-and-trailer pair, null for any other pair (physics/trailer.ts).
 * @param first one body
 * @param second the other
 * @returns the trailer
 */
const trailerOfPair = (first: object, second: object): TowedBody | null => {
  const towing = (first as { trailer?: TowedBody | null }).trailer,
    towed = (second as { trailer?: TowedBody | null }).trailer;
  if (towing && (towing as object) === second) return towing;
  return towed && (towed as object) === first ? towed : null;
};

/**
 * Whether two bodies are a tractor and its trailer still on its pin (physics/trailer.ts).
 * @param first one body
 * @param second the other
 * @returns pinned together
 */
const pinned = (first: object, second: object) => {
  const trailer = trailerOfPair(first, second);
  return !!trailer && !trailer.pinFree;
};

/** What a car-to-car contact reads and moves. */
export interface ContactCar {
  x: number; y: number; vx: number; vy: number; heading: number; yawRate: number;
  spec: { len: number; wid: number; mass: number; fullBox?: boolean };
  shake?: number;   // the camera shake a hit adds to
  crossing?: number;   // the bridge / tunnel it is on (world/crossings.ts)
  z?: number;   // the body's height, m (physics/loads.ts: what the renderer lifts it by)
  // a trailer's roll and load: its footprint when rolled (physics/rollfoot.ts)
  roll?: { phi?: number } | null;
  load?: FootBody['load'];
}

// m: two bodies further apart than this in height pass over each other (a car in the air over the
// road under a jump - Nitrous Nook's: "on the bridge" for the car flying over)
const AIR_CLEAR_M = 1.4;

/**
 * Whether two bodies pass over each other: one flying a car's height or more above the other.
 * @param first one car
 * @param second the other
 * @returns they pass
 */
const apartInAir = (first: ContactCar, second: ContactCar) =>
  Math.abs((first.z ?? 0) - (second.z ?? 0)) > AIR_CLEAR_M;

/**
 * Whether a body's place, speed, heading and turn are all numbers. A NaN body passed
 * every test below (a compare with NaN is false), was "overlapped" with best = Infinity and the
 * normal 0, and 0 x Infinity made the other car NaN - every car in the list, however far, in one
 * pass (MEASURED: a highway's player and its 24 traffic cars in one step).
 * @param car the body
 * @returns it may be met
 */
const isSound = (car: ContactCar) =>
  Number.isFinite(car.x + car.y + car.vx + car.vy + car.heading + car.yawRate);

// a trailer's box is its whole length and width (its axles and wheels sit at its very tail; a car's
// box is 4 % inside its sprite for its mirrors and bumper curves)
const boxK = (car: ContactCar) => (car.spec.fullBox ? 0.5 : 0.48);

/**
 * A loaded trailer in a contact notes the impulse the other gave it, for its load
 * (damage.ts hit).
 * @param first one body
 * @param second the other
 * @param impulse the contact's impulse, N s
 */
function noteStruck(first: ContactCar, second: ContactCar, impulse: number): void {
  const one = first as ContactCar & { load?: object; _struckNs?: number },
    other = second as ContactCar & { load?: object; _struckNs?: number };
  if (one.load) one._struckNs = Math.max(one._struckNs ?? 0, impulse);
  if (other.load) other._struckNs = Math.max(other._struckNs ?? 0, impulse);
}

/**
 * A body's half width: its box's, or a rolled trailer's footprint.
 * @param car the body
 * @param foot its rolled footprint, or null
 * @returns m
 */
const halfWidthOf = (car: ContactCar, foot: Foot | null) =>
  foot ? (foot.high - foot.low) / 2 : car.spec.wid * boxK(car);

/**
 * How far a rolled trailer's footprint sits off its middle, across it.
 * @param foot its rolled footprint, or null
 * @returns m toward its +y side
 */
const centreOffOf = (foot: Foot | null) => foot ? (foot.high + foot.low) / 2 : 0;

// the axis of least overlap of the pair overlapDepth last found, n pointing from the first body to
// the second (reused: no allocation per call)
const AXIS = { x: 0, y: 0 };

/**
 * Whether two upright bodies are too far apart to touch at any angle: a cheap test before the
 * boxes are turned (most pairs of a full road or grid). A rolled body is left to the full test.
 * @param first one body
 * @param second the other
 * @returns they cannot touch
 */
function isFarApart(first: ContactCar, second: ContactCar): boolean {
  if (first.roll || second.roll) return false;
  // (half length + half width is never less than the box's half diagonal)
  const reach = (first.spec.len + first.spec.wid + second.spec.len + second.spec.wid) / 2,
    dx = second.x - first.x, dy = second.y - first.y;
  return dx * dx + dy * dy > reach * reach;
}

/**
 * How deep two bodies overlap along the axis of least overlap (the separating-axis test), that
 * axis left in AXIS; 0 for bodies apart.
 * @param firstCar one body
 * @param secondCar the other
 * @returns m, 0 when apart
 */
function overlapDepth(firstCar: ContactCar, secondCar: ContactCar): number {
  if (isFarApart(firstCar, secondCar)) return 0;
  // no allocation per call (memory diet: plain locals, no axes objects)
  const aCos = Math.cos(firstCar.heading), aSin = Math.sin(firstCar.heading),
    aHl = firstCar.spec.len * boxK(firstCar), footA = rolledFoot(firstCar as FootBody),
    aHw = halfWidthOf(firstCar, footA);
  const bCos = Math.cos(secondCar.heading), bSin = Math.sin(secondCar.heading),
    bHl = secondCar.spec.len * boxK(secondCar), footB = rolledFoot(secondCar as FootBody),
    bHw = halfWidthOf(secondCar, footB);
  // (a rolled trailer's footprint sits off its middle, across it: its box's centre moves there)
  const offA = centreOffOf(footA), offB = centreOffOf(footB);
  const dx = secondCar.x - bSin * offB - (firstCar.x - aSin * offA),
    dy = secondCar.y + bCos * offB - (firstCar.y + aCos * offA);
  const radiusA = Math.hypot(aHl, aHw) + Math.abs(offA),
    radiusB = Math.hypot(bHl, bHw) + Math.abs(offB);
  if (dx * dx + dy * dy > (radiusA + radiusB) ** 2) return 0;
  let best = Infinity;
  AXIS.x = AXIS.y = 0;
  for (let axis = 0; axis < 4; axis++) {
    const axisX = axis === 0 ? aCos : axis === 1 ? -aSin : axis === 2 ? bCos : -bSin;
    const axisY = axis === 0 ? aSin : axis === 1 ? aCos : axis === 2 ? bSin : bCos;
    const reachA = aHl * Math.abs(aCos * axisX + aSin * axisY)
      + aHw * Math.abs(-aSin * axisX + aCos * axisY);
    const reachB = bHl * Math.abs(bCos * axisX + bSin * axisY)
      + bHw * Math.abs(-bSin * axisX + bCos * axisY);
    const gap = dx * axisX + dy * axisY, overlap = reachA + reachB - Math.abs(gap);
    if (overlap <= 0) return 0;
    if (overlap < best) {
      best = overlap;
      const sign = gap >= 0 ? 1 : -1;
      AXIS.x = axisX * sign;
      AXIS.y = axisY * sign;   // n points from the first car to the second
    }
  }
  return best;
}

// the point the last hit landed on and the pair's boxes (reused: no allocation per hit)
const POINT = { x: 0, y: 0 };
const BOX_A: GroundBox = { x: 0, y: 0, heading: 0, halfLen: 0, halfWid: 0 };
const BOX_B: GroundBox = { x: 0, y: 0, heading: 0, halfLen: 0, halfWid: 0 };

/**
 * A body's box as the contact test turns it (a rolled trailer's footprint sits off its middle).
 * @param car the body
 * @param box filled in
 * @returns the box
 */
function boxOf(car: ContactCar, box: GroundBox): GroundBox {
  const foot = rolledFoot(car as FootBody), off = centreOffOf(foot);
  box.x = car.x - Math.sin(car.heading) * off;
  box.y = car.y + Math.cos(car.heading) * off;
  box.heading = car.heading;
  box.halfLen = car.spec.len * boxK(car);
  box.halfWid = halfWidthOf(car, foot);
  return box;
}

/**
 * One pair of cars: pushed apart and given the jolt of a hit if they overlap.
 * @param firstCar one car
 * @param secondCar the other
 * @returns true if they touched (for sound / shake / tools)
 */
export function carContact(firstCar: ContactCar, secondCar: ContactCar): boolean {
  const best = overlapDepth(firstCar, secondCar);
  if (best <= 0) return false;
  const nx = AXIS.x, ny = AXIS.y;
  // (where they touch, found while they still overlap)
  const isFound = FIX.hitpoint && findContactPoint(boxOf(firstCar, BOX_A),
    boxOf(secondCar, BOX_B), POINT);
  const massA = firstCar.spec.mass, massB = secondCar.spec.mass,
    invMassSum = 1 / massA + 1 / massB;
  // separate, split by mass (the lighter car moves more)
  firstCar.x -= nx * best * (1 / massA) / invMassSum;
  firstCar.y -= ny * best * (1 / massA) / invMassSum;
  secondCar.x += nx * best * (1 / massB) / invMassSum;
  secondCar.y += ny * best * (1 / massB) / invMassSum;
  // contact point: where they touch, else halfway between the two centres
  const contactX = isFound ? POINT.x : (firstCar.x + secondCar.x) / 2,
    contactY = isFound ? POINT.y : (firstCar.y + secondCar.y) / 2;
  const rax = contactX - firstCar.x, ray = contactY - firstCar.y,
    rbx = contactX - secondCar.x, rby = contactY - secondCar.y;
  // point velocities (v + w x r)
  const vax = firstCar.vx - firstCar.yawRate * ray, vay = firstCar.vy + firstCar.yawRate * rax;
  const vbx = secondCar.vx - secondCar.yawRate * rby, vby = secondCar.vy + secondCar.yawRate * rbx;
  const rvx = vbx - vax, rvy = vby - vay, normalSpeed = rvx * nx + rvy * ny;
  if (FIX.fairtouch) noteTouchOf(firstCar, secondCar, { nx, ny, vax, vay, vbx, vby });
  if (normalSpeed >= 0) return true;                       // already separating
  const inertiaA = massA * (firstCar.spec.len ** 2 + firstCar.spec.wid ** 2) / 12,
    inertiaB = massB * (secondCar.spec.len ** 2 + secondCar.spec.wid ** 2) / 12;
  const raxn = rax * ny - ray * nx, rbxn = rbx * ny - rby * nx;
  const jolt = -(1 + CAR_E) * normalSpeed
    / (invMassSum + raxn * raxn / inertiaA + rbxn * rbxn / inertiaB);
  const joltX = nx * jolt, joltY = ny * jolt;
  firstCar.vx -= joltX / massA;
  firstCar.vy -= joltY / massA;
  secondCar.vx += joltX / massB;
  secondCar.vy += joltY / massB;
  firstCar.yawRate -= (rax * joltY - ray * joltX) / inertiaA;
  secondCar.yawRate += (rbx * joltY - rby * joltX) / inertiaB;
  noteStruck(firstCar, secondCar, jolt);
  // scrub: a little of the sideways relative speed, split by mass
  const tangentX = -ny, tangentY = nx,
    tangentSpeed = rvx * tangentX + rvy * tangentY,
    tangentImpulse = -tangentSpeed * CAR_SCRAPE / invMassSum;
  firstCar.vx -= tangentX * tangentImpulse / massA;
  firstCar.vy -= tangentY * tangentImpulse / massA;
  secondCar.vx += tangentX * tangentImpulse / massB;
  secondCar.vy += tangentY * tangentImpulse / massB;
  const hit = Math.min(1, -normalSpeed * 0.08);
  firstCar.shake = Math.min(1, (firstCar.shake || 0) + hit);
  secondCar.shake = Math.min(1, (secondCar.shake || 0) + hit);
  return true;
}

/**
 * Whether a trailer fresh off its pin still lies over its own cab (its nose sits
 * over the cab's tail on the pin). Such a pair is left alone until the two have been clear once;
 * then the trailer is a contact body against its cab as against any car.
 * @param first one body
 * @param second the other
 * @returns the pair is still overlapped from the pin
 */
function stillOverPin(first: ContactCar, second: ContactCar): boolean {
  const trailer = trailerOfPair(first, second);
  if (!trailer || trailer.cabClear) return false;
  if (overlapDepth(first, second) > 0) return true;
  trailer.cabClear = true;
  return false;
}

/**
 * Every pair once: the bodies, then a single-seater's exposed wheels (physics/openwheel.ts).
 * @param cars the cars
 * @returns how many pairs touched
 */
export function carContacts(cars: (ContactCar & WheelCar & HitNoter)[]): number {
  let count = 0;
  for (let i = 0; i < cars.length; i++)
    // (a broken body meets nothing - isSound)
    if (isSound(cars[i])) for (let other = i + 1; other < cars.length; other++)
      // (a tractor and its trailer on their pin: the joint holds them, not a contact)
      if (!pinned(cars[i], cars[other]) && isSound(cars[other])
        && !stillOverPin(cars[i], cars[other]))
      // (a car on a bridge or in a tunnel touches only the cars on it: world/crossings.ts)
      if (sameLevel(cars[i], cars[other]) && !apartInAir(cars[i], cars[other])) {
        // both always run: a body touch does not skip the wheels
        const isBodyHit = carContact(cars[i], cars[other]);
        if (!wheelContacts(cars[i], cars[other]) && !isBodyHit) continue;
        count++;
        noteHit(cars[i], 'car');
        noteHit(cars[other], 'car');
      }
  return count;
}
