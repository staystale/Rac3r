// cones/coneCar.ts: ONE CAR vs ONE OBJECT (multi-car: AI cars hit the same cones /
// tyres / bales): the contact, the momentum swap, and what the hit does to the object (topple,
// break, burst, tip, pop). Every function takes the one cones context made in cones.ts.
import { STONE_KINDS, hitStone } from './stones.ts';
import { debrisPunctures } from '../physics/tyrewear.ts';
import { punctureScale } from '../physics/tyrelaw2.ts';
import { noteHit, PRICKLY } from '../physics/punctures.ts';
import { noteTyreHit, notePart, noteObjectHit, noteWorldHit } from '../crashqueue.ts';
import { PART_KINDS } from '../crashtable.ts';
import { CAR_E } from '../contact.ts';
import { tumblesOverObject } from '../physics/tumble.ts';
import { hasOpenWheels, wheelHalf } from '../physics/openwheel.ts';
import { CORNER_OF_WHEEL } from '../world/wheels.ts';
import {
  BALE_BURST_V, BALE_DRAG, BROKEN, COW_TIP_V, DEBRIS, MAX_CONE_V, RESTITUTION, SHEEP_POP_V,
  TOPPLE_V, TOPPLES, burstStack, isStackKind, mayBurst, stackBursts,
} from "./coneConsts.ts";
import { CUSHION_REST, hitCushion } from './coneCushion.ts';
import type { ConesCtx, Loose, ConeCar } from './coneTypes.ts';
import { rolledFoot, type FootBody } from '../physics/rollfoot.ts';
import {
  LONG_CIRCLES, LONG_FIRST_M, LONG_PITCH_M, LONG_REACH_M, isLongBox, longHit, twoBodyHit,
} from './coneLong.ts';


/** A box of the car other than its body - an open wheel (fore, lateral: its centre in the car's
 * frame; hl, hw: its half sizes; physics/openwheel.ts). */
interface CarBox { fore: number; lateral: number; hl: number; hw: number }
/** A contact between a loose object and a car: the normal, the nearest point, the car's point
 * velocity there and the closing speed. */
interface Contact {
  wnx: number; wny: number; nearX: number; nearY: number; pvx: number; pvy: number; rel: number;
}
/** Where an object overlaps a car's box: a Contact before its closing speed, and how far out of
 * the box the object is pushed (m, along the normal). */
type Touch = Omit<Contact, 'rel'> & { push: number };
/**
 * Drag a tarp along a little; a tarp never collides.
 * @param obj the tarp
 * @param car the car
 * @param relX object x relative to the car
 * @param relY object y relative to the car
 */
function dragTarp(obj: Loose, car: ConeCar, relX: number, relY: number) {
  const gap = Math.hypot(relX, relY);
  if (gap < 1.6 && Math.hypot(car.vx, car.vy) > 3) {
    obj.vx += (car.vx - obj.vx) * 0.08;
    obj.vy += (car.vy - obj.vy) * 0.08;
    obj.spin += (Math.random() - 0.5) * 2;
    obj.moved = true;
  }
}

/**
 * Push-out direction (car frame) for an object whose centre is inside the car's box.
 * @param halfLen half the car length
 * @param halfWid half the car width
 * @param localX object x in the car frame
 * @param localY object y in the car frame
 * @returns the unit normal [nx, ny]
 */
function insideNormal(halfLen: number, halfWid: number, localX: number, localY: number) {
  const dRight = halfWid - localY, dLeft = localY - (-halfWid);
  const dFront = halfLen - localX, dBack = localX - (-halfLen);
  const minD = Math.min(dRight, dLeft, dFront, dBack);
  if (minD === dFront) return [1, 0];
  if (minD === dBack) return [-1, 0];
  if (minD === dRight) return [0, 1];
  return [0, -1];
}

/**
 * Where the object overlaps the car's body (nothing moves).
 * @param obj the object
 * @param car the car
 * @param relX object x relative to the car
 * @param relY object y relative to the car
 * @param box a box of the car's other than its body - an open wheel (fore, lateral: its
 *   centre in the car's frame; hl, hw: its half sizes; physics/openwheel.ts)
 * @returns the touch, or null when the object is clear
 */
function bodyTouch(obj: Loose, car: ConeCar, relX: number, relY: number,
  box: CarBox | null = null): Touch | null {
  const spec = car.spec, halfLen = box ? box.hl : spec.len / 2,
      cosH = Math.cos(car.heading), sinH = Math.sin(car.heading);
  // (a rolled trailer: the footprint it is drawn as, off its middle)
  const foot = box ? null : rolledFoot(car as unknown as FootBody),
    halfWid = box ? box.hw : foot ? (foot.high - foot.low) / 2 : spec.wid / 2;
  const offX = box ? box.fore : 0,
    offY = box ? box.lateral : foot ? (foot.high + foot.low) / 2 : 0;
  const localX = relX * cosH + relY * sinH - offX;
  const localY = -relX * sinH + relY * cosH - offY;
  const nearX = Math.max(-halfLen, Math.min(halfLen, localX));
  const nearY = Math.max(-halfWid, Math.min(halfWid, localY));
  const dx = localX - nearX, dy = localY - nearY;
  let dist = Math.hypot(dx, dy);
  const reach = obj.r;
  if (dist > reach) return null;

  let nx = 0, ny = 0;
  if (dist < 1e-4) {
    [nx, ny] = insideNormal(halfLen, halfWid, localX, localY);
    dist = 0;
  } else {
    nx = dx / dist;
    ny = dy / dist;
  }
  const wnx = nx * cosH - ny * sinH, wny = nx * sinH + ny * cosH;

  // the touching point in the car's frame (a wheel's box sits off the centre)
  const pointX = nearX + offX, pointY = nearY + offY;
  const pvx = car.vx - car.yawRate * (pointX * sinH + pointY * cosH);
  const pvy = car.vy + car.yawRate * (pointX * cosH - pointY * sinH);
  return { wnx, wny, nearX: pointX, nearY: pointY, pvx, pvy, push: reach - dist + 0.01 };
}

/**
 * Collide the object with the car's body: push it out and find the closing speed.
 * @param obj the object
 * @param car the car
 * @param relX object x relative to the car
 * @param relY object y relative to the car
 * @param box a box of the car's other than its body (see bodyTouch)
 * @returns the contact, or null when the object is clear or moving away
 */
function bodyContact(obj: Loose, car: ConeCar, relX: number, relY: number,
  box: CarBox | null = null): Contact | null {
  const touch = bodyTouch(obj, car, relX, relY, box);
  if (!touch) return null;
  obj.x += touch.wnx * touch.push; obj.y += touch.wny * touch.push;
  const rel = (touch.pvx - obj.vx) * touch.wnx + (touch.pvy - obj.vy) * touch.wny;
  return rel <= 0 ? null : { ...touch, rel };
}

/**
 * A car against a loose box (a container): the circles along its length. The hit is ONE contact
 * at the closing-speed-weighted middle of every circle that touches, and the box is pushed out
 * ONCE by the deepest circle. Every circle is tested before any push: a push by the first circle
 * moves the box off the rest, so the hit landed on that one circle, always off to one side, and
 * a car square into the flat side kicked round - 3-5 rad/s, 49 degrees at 50 km/h
 * (tools/scratch/_containerhit.mjs). A corner hit still touches one circle and still turns it.
 * @param obj the container
 * @param car the car
 * @returns the combined contact, or null
 */
function longContact(obj: Loose, car: ConeCar): Contact | null {
  const touches: Touch[] = [];
  for (let circle = 0; circle < LONG_CIRCLES; circle++) {
    const along = LONG_FIRST_M + circle * LONG_PITCH_M;
    const touch = bodyTouch(obj, car, obj.x + Math.cos(obj.ang) * along - car.x,
      obj.y + Math.sin(obj.ang) * along - car.y);
    if (touch) touches.push(touch);
  }
  if (!touches.length) return null;
  const deepest = touches.reduce((most, one) => (one.push > most.push ? one : most));
  obj.x += deepest.wnx * deepest.push; obj.y += deepest.wny * deepest.push;
  let weight = 0, sumNx = 0, sumNy = 0, sumX = 0, sumY = 0, sumVx = 0, sumVy = 0;
  let best: Contact | null = null;
  for (const touch of touches) {
    const rel = (touch.pvx - obj.vx) * touch.wnx + (touch.pvy - obj.vy) * touch.wny;
    if (rel <= 0) continue;
    weight += rel;
    sumNx += touch.wnx * rel; sumNy += touch.wny * rel;
    sumX += touch.nearX * rel; sumY += touch.nearY * rel;
    sumVx += touch.pvx * rel; sumVy += touch.pvy * rel;
    if (!best || rel > best.rel) best = { ...touch, rel };
  }
  const normal = Math.hypot(sumNx, sumNy);
  if (!best || normal < 1e-6) return best;
  return { wnx: sumNx / normal, wny: sumNy / normal, nearX: sumX / weight, nearY: sumY / weight,
    pvx: sumVx / weight, pvy: sumVy / weight, rel: best.rel };
}

const wheelOfCar: CarBox = { fore: 0, lateral: 0, hl: 0, hw: 0 };
/**
 * Collide the object with an open-wheeler's exposed wheels (physics/openwheel.ts), when its
 * body missed it.
 * @param obj the object
 * @param car the car
 * @param relX object x relative to the car
 * @param relY object y relative to the car
 * @returns the contact, or null
 */
function wheelsContact(obj: Loose, car: ConeCar, relX: number, relY: number) {
  if (!hasOpenWheels(car)) return null;
  [wheelOfCar.hl, wheelOfCar.hw] = wheelHalf(car);
  for (let wheel = 0; wheel < 4; wheel++) {
    if (car.wheelOff && car.wheelOff[CORNER_OF_WHEEL[wheel]]) continue;
    wheelOfCar.fore = wheel < 2 ? car.spec.lf : -car.spec.lr;
    wheelOfCar.lateral = (wheel % 2 === 0 ? 1 : -1) * (car.spec.trackWidth || 1.5) / 2;
    const contact = bodyContact(obj, car, relX, relY, wheelOfCar);
    if (contact) return contact;
  }
  return null;
}

// the loose kinds that are whole vehicles or car-sized: they bounce off a car as a car does
const CAR_SIZED = new Set(['banger', 'caravan', 'podium']);

/**
 * A car's hit on a loose object by the real two-body impulse (the container's:
 * coneLong.ts twoBodyHit): the object takes its share by weight and the car loses the rest,
 * whatever the kind.
 * @param obj the object
 * @param car the car
 * @param contact the contact from bodyContact
 * @param rest the kind's own restitution (a car-sized kind takes a car's)
 * @returns the object's speed after the hit
 */
function looseHit(obj: Loose, car: ConeCar, contact: Contact, rest: number): number {
  twoBodyHit(obj, car, contact, CAR_SIZED.has(obj.kind) ? CAR_E : rest, 0);
  let speed = Math.hypot(obj.vx, obj.vy);
  if (speed > MAX_CONE_V) {
    obj.vx *= MAX_CONE_V / speed; obj.vy *= MAX_CONE_V / speed; speed = MAX_CONE_V;
  }
  obj.spin += (Math.random() - 0.5) * 6 + car.yawRate * 2;
  return speed;
}

/**
 * A car's hit on a loose object: the object's new velocity and spin.
 * @param obj the object
 * @param car the car
 * @param contact the contact from bodyContact
 * @returns the object's speed after the hit
 */
function transferMomentum(obj: Loose, car: ConeCar, contact: Contact) {
  if (isLongBox(obj)) return longHit(obj, car, contact);
  const rest = obj.kind === 'tyrestack' ? 0.25 : obj.kind === 'tyre' ? 0.35 : obj.kind
      === 'sheep' ? 0.2 : obj.kind === 'cow' ? 0.1 : obj.kind === 'cushion' ? CUSHION_REST
      : RESTITUTION;
  return looseHit(obj, car, contact, rest);
}

/**
 * CHEVRONS + FLAGS (requirement: flat and driven over after 2 impacts): DISTINCT impacts (contacts
 * > 0.3 s apart; a contact spans several steps); the second leaves it flat
 * on the ground, out of the collisions.
 * @param ctx the cones context
 * @param obj the object
 */
function countChevronImpacts(ctx: ConesCtx, obj: Loose) {
  if ((obj.kind === 'chevron' || obj.kind === 'flag')) {
    if (ctx.clock - (obj._lastHit ?? -9) > 0.3) obj.impacts = (obj.impacts || 0) + 1;
    obj._lastHit = ctx.clock;
    if ((obj.impacts || 0) >= 2) { obj.flat = true; obj.down = 1; obj.vx *= 0.3; obj.vy *= 0.3; }
  }
}

/**
 * The front tyre on the side of the car an object is.
 * @param car the car
 * @param relX the object's x from the car, m
 * @param relY its y
 * @returns the tyre's index
 */
const frontTyreBy = (car: ConeCar, relX: number, relY: number): 0 | 1 =>
  (-Math.sin(car.heading) * relX + Math.cos(car.heading) * relY > 0 ? 0 : 1);

/**
 * What a car drives over rather than hits: a burst bale's straw, broken debris (a broken pallet's
 * nails may puncture a tyre, once a second at most), a tarp, a crash part or fence shred when this
 * meeting's roll says so (world/debris.ts: dragged a little), a flattened chevron or flag.
 * @param ctx the cones context
 * @param obj the object
 * @param car the car
 * @param relX the object's x from the car, m
 * @param relY its y
 * @returns true when driven over (no contact)
 */
function drivenOver(ctx: ConesCtx, obj: Loose, car: ConeCar, relX: number, relY: number): boolean {
  if (PRICKLY.has(obj.kind) && relX * relX + relY * relY < 4
    && ctx.clock - (obj._nailT ?? -9) > 1) {
    obj._nailT = ctx.clock;
    // nails and debris let a tyre down slowly (damage.ts applyBurst)
    if (debrisPunctures(obj.kind, 0, false, punctureScale(car))) {
      car.burstTyre = frontTyreBy(car, relX, relY);
      car.burstSlow = true;
    }
  }
  if (obj.kind === 'straw' || BROKEN.has(obj.kind)) return true;
  // a car tumbling fast goes over a light one (physics/tumble.ts)
  if (tumblesOverObject(car, obj.mass)) return true;
  if (obj.kind === 'tarp' || rollsOver(ctx, obj, car)) {
    // (a stone driven over stays where it lies: cones/stones.ts)
    if (!STONE_KINDS[obj.kind]) dragTarp(obj, car, relX, relY);
    return true;
  }
  return !!obj.flat;
}

// m/s: a car slower than this over a part makes no drive-over sound
const OVER_MIN_SPEED = 0.5;
/**
 * A car driving over a loose part: a small light impact. (only a car that is MOVING
 * drives over a part: a rolled cab or tanker lying still on a panel sounded the drive-over again
 * every cooldown, for ever.)
 * @param obj the part
 * @param car the car
 */
function noteOver(obj: Loose, car: ConeCar): void {
  if (Math.hypot(car.vx, car.vy) < OVER_MIN_SPEED) return;
  notePart(obj, 'over', 0, car);
}

// s with no car near a part before the next car near it is a new meeting (a new roll)
const MEETING_GAP_S = 0.3;
// m: the ground clearance a part's chance is set for (the hatch's ride height, cars.ts)
const CLEARANCE_REF_M = 0.14;
// m: a tyre lying flat is driven over only by a car with more clearance than this, more likely
// the higher (owner 11-08: not possible in most cars; a tractor's at 0.45 m: half the time) - an
// upright or stacked tyre never
const TYRE_CLEAR_M = 0.3;

/**
 * Whether a car near a thrown part goes over it this meeting: a roll made when a car first comes
 * near (within hitByCar's 4 m) after none for MEETING_GAP_S, kept while one stays, against the
 * part's chance for THIS car's ground clearance (owner 11-08: lower, more likely hit; higher, less;
 * a tyre lying flat only for a car above TYRE_CLEAR_M)
 * - the chance raised to the power of the hatch's ride height over the car's: an F1 car at 0.07 m
 * meets a half-chance part 3 times in 4, a tractor at 0.45 m clears it 4 times in 5; always and
 * never stay so.
 * @param ctx the cones context (its clock)
 * @param obj the part
 * @param car the car
 * @returns true when driven over
 */
function rollsOver(ctx: ConesCtx, obj: Loose, car: ConeCar): boolean {
  const lyingTyre = obj.kind === 'tyre' && obj.mode === 'flat';
  if (!obj.overChance && !lyingTyre) return false;
  const clearance = Math.max(0.03, car.spec.rideH ?? CLEARANCE_REF_M);
  const chance = lyingTyre ? Math.min(1, Math.max(0, (clearance - TYRE_CLEAR_M) / TYRE_CLEAR_M))
    : Math.pow(obj.overChance!, CLEARANCE_REF_M / clearance);
  // (no roll where the answer is sure: never, always)
  if (chance <= 0 || chance >= 1) return chance >= 1;
  if (ctx.clock - (obj._meetT ?? -9) > MEETING_GAP_S) obj._roll = Math.random();
  obj._meetT = ctx.clock;
  return obj._roll! < chance;
}

/**
 * DEBRIS that breaks: DISTINCT impacts (> 0.3 s apart, as the chevrons); at `breaks` it
 * becomes its flat patch, out of the collisions.
 * @param ctx the cones context
 * @param obj the object
 * @param rel closing speed
 */
function breakDebris(ctx: ConesCtx, obj: Loose, rel: number) {
  const debris = DEBRIS[obj.kind];
  if (!(debris && debris.breaks)) return;
  // 0.6 s: one pass through it pushes it along for ~0.4 s (measured) = ONE impact
  if (ctx.clock - (obj._lastHit ?? -9) > 0.6) obj.impacts = (obj.impacts || 0) + 1;
  obj._lastHit = ctx.clock;
  if ((obj.impacts || 0) >= debris.breaks && rel > 2) {
    obj.kind = debris.into!; obj.mode = 'flat'; obj.mass = 40;
    obj.vx *= 0.4; obj.vy *= 0.4; obj.down = 1;
    for (let dust = 0; dust < 4 && ctx.hits.length < 24; dust++)
      ctx.hits.push({
        x: obj.x + (Math.random() - 0.5) * 1.6, y: obj.y + (Math.random() - 0.5) * 1.6,
        speed: 14, kind: debris.into === 'sand' || debris.into === 'twigs' ? 'bale' : 'tyre'
      });
  }
}

/**
 * ANIMALS (S-C): a sheep hit hard POPS into fluff; a cow hit hard TIPS (and stays a 250 kg
 * solid).
 * @param ctx the cones context
 * @param obj the object
 * @param rel closing speed
 */
function hitAnimal(ctx: ConesCtx, obj: Loose, rel: number) {
  // (the sound's notes: a sheep nudged or burst, a cow struck)
  if (obj.kind === 'sheep') {
    noteWorldHit(rel > SHEEP_POP_V ? 'sheep-pop' : 'sheep', obj, rel, ctx.clock);
  }
  if (obj.kind === 'cow') noteWorldHit('cow', obj, rel, ctx.clock);
  if (obj.kind === 'sheep' && rel > SHEEP_POP_V) {
    obj.kind = 'fluff';
    obj.mode = 'flat';
    obj.mass = 40;
    obj.vx *= 0.3;
    obj.vy *= 0.3;
    obj.down = 1;
    for (let dust = 0; dust < 5 && ctx.hits.length < 24; dust++) ctx.hits.push({ x: obj.x
        + (Math.random() - 0.5) * 1.6, y: obj.y + (Math.random() - 0.5) * 1.6, speed: 16,
        kind: 'fluff' });
  }
  if (obj.kind === 'cow' && rel > COW_TIP_V && !obj.tipped) {
    obj.tipped = true;
    obj.spin += (Math.random() - 0.5) * 3;
  }
}

/**
 * Hitting an individual tyre can launch it into a roll or flip.
 * @param obj the tyre
 * @param speed its speed after the hit
 */
function launchTyre(obj: Loose, speed: number) {
  if (speed > 4.0 && Math.random() < 0.45) {
    obj.mode = 'roll';
    obj.down = 0;
  } else if (speed > 4.0 && Math.random() < 0.50) {
    obj.mode = 'flip';
    obj.flipPhase = 0;
    obj.flipSpeed = 12 + Math.random() * 8;
  } else {
    obj.mode = 'flat';
    obj.down = 1.0;
  }
}

/**
 * A bale hit hard bursts: straw everywhere, the car bogged in it.
 * @param ctx the cones context
 * @param obj the bale
 * @param car the car
 */
function burstBale(ctx: ConesCtx, obj: Loose, car: ConeCar) {
  obj.kind = 'straw';
  obj.mode = 'flat';
  obj.mass = 60;
  obj.vx *= 0.35;
  obj.vy *= 0.35;
  obj.down = 1;
  car.vx *= 1 - BALE_DRAG; car.vy *= 1 - BALE_DRAG;
  for (let dust = 0; dust < 5 && ctx.hits.length < 24; dust++) ctx.hits.push({ x: obj.x
      + (Math.random() - 0.5) * 2.4, y: obj.y + (Math.random() - 0.5) * 2.4, speed: 18,
      kind: 'bale' });
}

/**
 * What the hit does to the object itself: burst, launch, topple, and a dust record.
 * @param ctx the cones context
 * @param obj the loose object
 * @param car the car
 * @param newTyres receives the tyres a burst stack throws out
 * @param rel closing speed
 * @param speed the object's speed after the hit
 */
function afterHit(ctx: ConesCtx, obj: Loose, car: ConeCar, newTyres: Loose[], rel: number,
  speed: number) {
  // ---- Tyre stack shattering into 3 dynamic tyres (shared with object-object hits: burstStack)
  if (obj.kind === 'bale' && rel > BALE_BURST_V) {
    burstBale(ctx, obj, car);
  } else if (isStackKind(obj.kind) && stackBursts(rel)
    && mayBurst(ctx.prevMovers.length)) {
    burstStack(obj, newTyres);
  } else if (obj.kind === 'tyre') {
    launchTyre(obj, speed);
  }

  if (speed > TOPPLE_V && obj.down === 0 && TOPPLES.has(obj.kind)) {
    obj.down = 0.001;
    obj.ang = Math.atan2(obj.vy, obj.vx);
  }
  if (ctx.hits.length < 24) ctx.hits.push({ x: obj.x, y: obj.y, speed, kind: obj.kind });
}

/**
 * Where a car touches an object, by the object's shape.
 * @param obj the object
 * @param car the car
 * @param relX the object's x from the car, m
 * @param relY its y
 * @returns the contact, or null
 */
function contactOf(obj: Loose, car: ConeCar, relX: number, relY: number): Contact | null {
  if (isLongBox(obj)) return longContact(obj, car);
  return bodyContact(obj, car, relX, relY) || wheelsContact(obj, car, relX, relY);
}

/**
 * What a car's hit on a loose object gives the sound (crashqueue.ts): a part's sound, the tyre
 * thud, or the object's own sound by its material and the closing speed at it. (A
 * loose piece with no part sound - a trailer's load, a fence's shreds - plays its material's
 * sound like the same thing lying in the road, not nothing)
 * @param ctx the cones context
 * @param obj the object
 * @param car the car
 * @param rel closing speed at the object, m/s
 */
function noteHitSounds(ctx: ConesCtx, obj: Loose, car: ConeCar, rel: number): void {
  const isSilentPart = !!obj.part && !PART_KINDS[obj.kind];
  if (obj.part && !isSilentPart) notePart(obj, 'hit', rel, car);
  if (obj.kind === 'tyrestack' || obj.kind === 'tyre') noteTyreHit(obj, rel, ctx.clock, car);
  else if (!obj.part || isSilentPart) noteObjectHit(obj, rel, ctx.clock, car);
}

// m: how far from a car's middle a loose object is tested against it
const CAR_REACH_M = 4;
// m: a car reaches this far past a long car's nose (an object's radius and a little)
const NOSE_PAD_M = 1.5;

/**
 * How far from a car's middle a loose object is tested against it. A long car's nose is past
 * CAR_REACH_M: an object there is met only once inside the body (it reaches to the nose).
 * @param car the car
 * @returns metres
 */
export function carReachM(car: ConeCar): number {
  return Math.max(CAR_REACH_M, car.spec.len / 2 + NOSE_PAD_M);
}

/**
 * ONE CAR vs ONE OBJECT. Lifted out of step's loop unchanged except continue -> return, so a
 * single car behaves exactly as before (tools/objcheck, tyrewallcheck, balecheck).
 * @param ctx the cones context
 * @param obj the loose object
 * @param car the car
 * @param newTyres receives the tyres a burst stack throws out
 */
export function hitByCar(ctx: ConesCtx, obj: Loose, car: ConeCar, newTyres: Loose[]) {
  const relX = obj.x - car.x, relY = obj.y - car.y;
  const distSq = relX * relX + relY * relY;
  const reach = isLongBox(obj) ? LONG_REACH_M + (carReachM(car) - CAR_REACH_M)
    : carReachM(car);
  if (distSq > reach * reach) return;
  if (drivenOver(ctx, obj, car, relX, relY)) {
    // (a car rolling over a loose part: a small light impact, crashqueue.ts)
    if (obj.part && distSq < 4) noteOver(obj, car);
    // (a flattened board is a light panel under the wheels)
    else if (obj.kind === 'chevron' && obj.flat && distSq < 4) {
      noteOver(obj, car);
    }
    return;
  }
  const contact = contactOf(obj, car, relX, relY);
  if (!contact) return;
  noteHit(car, obj.kind);
  obj.hitBy = car;
  const rel = contact.rel;
  noteHitSounds(ctx, obj, car, rel);
  if (obj.kind === 'bale') noteWorldHit('bale', obj, rel, ctx.clock);
  const speed = transferMomentum(obj, car, contact);
  countChevronImpacts(ctx, obj);
  breakDebris(ctx, obj, rel);
  // hitting debris hard may puncture the front tyre on that side (a stone: once a distinct hit,
  // cones/stones.ts)
  const tyre = frontTyreBy(car, relX, relY);
  if (!STONE_KINDS[obj.kind] && debrisPunctures(obj.kind, rel, !!DEBRIS[obj.kind],
      punctureScale(car))) {
    car.burstTyre = tyre;
    car.burstSlow = true;
  }
  hitStone(ctx, obj, car, rel, tyre);
  hitAnimal(ctx, obj, rel);
  hitCushion(ctx, obj, rel);
  afterHit(ctx, obj, car, newTyres, rel, speed);
}
