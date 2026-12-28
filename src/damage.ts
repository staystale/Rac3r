import { hitIsMetal, takeHitFactor } from './physics/punctures.ts';
import { punctureScale } from './physics/tyrelaw2.ts';
import { noteCrash, noteLayer, noteScrape } from './crashqueue.ts';
import { LAYER_TO } from './crashmaterials.ts';

import type { CarWreck, Streamer } from './vehicle.ts';
import type { RenderCar } from './render/types.ts';
import {
  pressureInit, startLeak, stepTyrePressure, pressureWreck, isFlat, isPunctured,
  type PressureCar, type PressureState,
} from './physics/tyrepressure.ts';
import { scrapeMetal, gougeImpact, type ScrapeCar } from './world/metalscrape.ts';
import {
  engineInit, stepEngine, crackOnHit, crackOnRoll,
  type EngineCar, type EngineState,
} from './physics/engineheat.ts';
import { noteEngineStart, type StartingCar } from './enginestart.ts';
import { checkEngineDeath } from './physics/enginedeath.ts';
import { levelStingers, tyresOnStinger } from './world/stingers.ts';
import { LEVEL } from './world/state.ts';
import { crashSpill, rollSpill } from './world/tankspill.ts';
import { loadRoll, loadStruck, takeStruck } from './physics/cargoloose.ts';
import { sumpAt, leakShares } from './physics/leakplaces.ts';
import { crashDebris, wheelBits, rollParts, crushedEngine, dragPull } from './world/debris.ts';
import { mendHanging, stepHanging, type HangCar } from './world/hanging.ts';
import { stepFaults, type FaultCar } from './physics/faults.ts';
import {
  takePost, postDeltaV, postShares, radiatorScale, type PostNote,
} from './physics/posthit.ts';
import { CORNER_OF_WHEEL, hasNoWheel } from './world/wheels.ts';
import { railGive } from './world/armcodent.ts';
import { noteRaceHit } from './ui/racerecord.ts';
import { ripWheel, rollRipWheels, takeWheelHit, wheelShares, type WheelHit }
  from './physics/openwheel.ts';
// the roll's crunch: a body hit's size as a crash's m/s is this base plus this per rad/s of spin
const ROLL_SIZE_BASE = 3, ROLL_SIZE_PER_W = 1.2;
// damage.ts — CAR DAMAGE. Bookkeeping on the sim step; vehicle.ts reads only
// car.wreck (multipliers, no-op by default — CLAUDE.md §2 rule 6), render.ts draws the crush /
// dents / chips / loose wheels, hud.ts the tyre diagram, the results the repair bill.
//
// USER: "full damage — but limited"; "damage resets with RESET — but is COUNTED
// cost-wise against you, paid at the end of a race in Story mode — shown in Test but never
// charged; repairs by pits in certain events (ask when); if an AI is too injured it should
// reset"; AI take damage by the same rules. Then, after seeing v1: "not ACCURATE enough to the
// 1/4 of the car damaged; WHEELS don't come OFF in large impacts; PAINT doesn't emit; damage
// seems really HARD to cause and unrealistic"; "cars don't DENT — they should clearly dent if
// hit" -> v2 (this file):
//
// HOW: every collision the game resolves (walls / barriers / props, other cars, heavy objects)
// changes the car's velocity in one step. main.ts snapshots the velocity around each and calls
// hit: under SCRAPE_DV nothing; SCRAPE_DV..DMG_FLOOR = a SCRAPE (sliding along a wall or a car:
// light damage by speed x time on that side + paint chips); above DMG_FLOOR an IMPACT, (dv -
// floor)^DMG_EXP, shared over the four corners by where it came from. Each corner keeps HOW it was
// hit: crushL (end-on: shortens the car) and crushS (side-on: pushes the side in), so the sprite
// crumples the right quarter the right way. Corners: 0 front / -y, 1 front / +y, 2 rear / -y, 3
// rear / +y (car frame: +x forward; +y = the lateral of contact.ts / render.ts; the car's RIGHT).
// EFFECTS (limited): axle grip down to -20 %, power down to -15 % (front), a steering PULL toward
// the harder-hit front, a PUNCTURE (a leak, below) from a heavy corner hit, and a WHEEL OFF from a
// big hit on a corner already near wrecked: that axle x0.45, a hard pull, the bare corner drags
// (rolling drag x5 per wheel). Never a DNF: the player RESETs (repairs), an AI that is tooInjured
// resets itself. The BILL counts every hit, repaired or not.
// CAR SYSTEMS C (physics/tyrepressure.ts): a puncture is a LEAK - a burst (a big hit, heat, a
// stinger) flat in half a second with a sharp pull, a slow one (debris, nails, a bush:
// car.burstSlow) over 10-30 s - and the axle grip, pull and drag follow the tyre's pressure, down
// to the rim; stepDamage runs the air, the stingers and metal on the ground
// (world/metalscrape.ts) each physics step.
// ENGINE (physics/engineheat.ts): a front hit cracks the radiator (and maybe the sump),
// the engine heats as the water goes, power fades when hot and it seizes; the power share it
// leaves is folded into car.wreck.power here.
// m/s of impact velocity change below which it is only a scrape (v1: 2.5 — "really hard to cause")
export const DMG_FLOOR = 1.5;
// m/s: a contact this small in one step is a car sliding along something
const SCRAPE_DV = 0.12;
// head-on: 20 km/h ~0.15 / front corner, 35 ~0.4, 50 ~0.8, 70+ wrecked (v1 0.026: ~half that)
const DMG_K = 0.035, DMG_EXP = 1.4;
// damage per (m/s x s) of scraping on the side touching: 20 m/s along a wall ~0.16 / s
const SCRAPE_K = 0.008;
// a single hit adding >= PUNCT_HIT to one corner may puncture it
const PUNCT_HIT = 0.25, PUNCT_P = 0.3;
// a single hit adding >= WHEEL_HIT to a corner that ends >= WHEEL_AT tears the wheel off
const WHEEL_HIT = 0.4, WHEEL_AT = 0.85;
// £ per 1.0 of corner damage (four wrecked corners ~ £6,000); a lost wheel +£400
export const REPAIR_PER = 1500;

/** One damage event for the particles (paint chips): the corner, its size, a scrape or not. */
export interface DamageEvent {
  c: number; amt: number; scrape?: boolean;
  // an impact's: what was hit was metal; the way the car was going into it (rad) and how fast
  metal?: boolean; aim?: number; speed?: number;
}
/** The damage state on a car (all four arrays by corner). */
export interface DamageState {
  dmg: number[]; crushL: number[]; crushS: number[]; roofDmg: number; wheelOff: boolean[];
}
/** A car as this file reads and writes it (the tyres' air: physics/tyrepressure.ts). */
export interface DamageCar extends Partial<DamageState>, PressureCar, Partial<EngineState> {
  vx: number; vy: number; heading: number;
  // BODY's toughness (carchassis.ts), x the damage a hit does; 1 as built
  mods?: { damageTaken?: number };
  dmgBill?: number; dmgHits?: number; dmgFlash?: number;
  // of dmgHits, the ground met while rolling over (missions/rolled.ts)
  dmgRolls?: number;
  // sim steps with any contact, a scrape too (the Test Centre missions' advisories read it)
  dmgTouches?: number;
  dmgEvents?: DamageEvent[]; wheelSpawn?: number[]; partLost?: string;
  streamers?: Streamer[] | null; wreck?: CarWreck;
  burstTyre?: number; burstSlow?: boolean; _hitKind?: string | null; _post?: PostNote | null;
  _wheelHit?: WheelHit | null;
  // crash debris (world/debris.ts): a bit per corner whose part / window is gone
  partsOff?: number; glassOut?: number; suspOff?: number[]; tearSize?: number[];
  _dsp?: RenderCar['_dsp'];   // the damaged sprite (render/cardamage.ts)
  _scrapeT?: number; _sideKick?: { dir: number; dv: number; carry?: number };
}
/** A car whose damage state has been made (damageInit has run). */
type DamagedCar = DamageCar & DamageState & PressureState & EngineState;

/**
 * BODY's multiplier on what a hit does (carchassis.ts), 1 as built.
 * @param car the car
 * @param key the damage it takes (punctures are QUALITY's alone: not BODY's)
 * @returns the multiplier
 */
const bodyK = (car: DamageCar, key: 'damageTaken'): number =>
  car.mods?.[key] ?? 1;

/**
 * Makes a car's damage state new: no damage, no punctures, every wheel on. Keeps the bill.
 * @param car the car
 */
export function damageInit(car: DamageCar): asserts car is DamagedCar {
  car.dmg = [0, 0, 0, 0];
  car.crushL = [0, 0, 0, 0];
  car.crushS = [0, 0, 0, 0];
  car.roofDmg = 0;
  car.wheelOff = [false, false, false, false];
  car.dmgBill = car.dmgBill || 0;
  car.partsOff = 0;
  car.partLost = '';
  car.glassOut = 0;
  car.suspOff = [0, 0, 0, 0];
  car.tearSize = [0, 0, 0, 0];
  mendHanging(car as DamageCar & HangCar);
  pressureInit(car);
  engineInit(car as DamageCar & EngineCar);
  derive(car as DamagedCar);
}
/**
 * RESET / RESTART / an AI's self-reset: the car is mended (the bill stays; resetBill clears it,
 * RESTART does).
 * @param car the car
 */
export function repair(car: DamageCar): void {
  const bill = car.dmgBill || 0, hits = car.dmgHits || 0;
  const wasDead = (car as { engDead?: boolean }).engDead === true;
  damageInit(car);
  // a dead engine is mended and starts again (enginestart.ts tells the sound)
  if (wasDead) noteEngineStart(car as unknown as StartingCar);
  car.dmgBill = bill;
  car.dmgHits = hits;
  car._dsp = null;
}
/**
 * Clears the repair bill and the hit count.
 * @param car the car
 */
export function resetBill(car: DamageCar): void {
  car.dmgBill = 0;
  car.dmgHits = 0;
  car.dmgRolls = 0;
}

/**
 * The corner shares for an impact from direction (fore, lateral).
 * @param fore unit, car frame, where it came FROM, along the car
 * @param lateral unit, car frame, across the car
 * @returns the four corners' shares, summing to 1
 */
const shares = (fore: number, lateral: number): number[] => {
  const weights = [[1, -1], [1, 1], [-1, -1], [-1, 1]]
    .map(([alongFore, alongLat]) => Math.max(0, alongFore * fore + alongLat * lateral) + 0.1),
    total = weights[0] + weights[1] + weights[2] + weights[3];
  return weights.map((x) => x / total);
};

/**
 * A SCRAPE (a hit under DMG_FLOOR): light damage on the corners by sliding speed x time.
 * @param car the car
 * @param dt the step, s
 * @param weights the corner shares
 * @param endW how end-on the contact is, 0..1
 * @param top the corner taking most
 * @returns the damage added, 0 when too slow
 */
function scrape(car: DamagedCar, dt: number, weights: number[], endW: number, top: number) {
  // SCRAPE: light damage by sliding speed x time on the side touching, a few paint chips now
  // and then (rate-limited)
  const speed = Math.hypot(car.vx, car.vy);
  if (speed < 3) return 0;
  const amt = SCRAPE_K * speed * dt;
  for (let corner = 0; corner < 4; corner++) {
    const add = amt * weights[corner] * 1.6;
    car.dmg[corner] = Math.min(1, car.dmg[corner] + add);
    car.crushS[corner] = Math.min(1, car.crushS[corner] + add * (1 - endW));
    car.crushL[corner] = Math.min(1, car.crushL[corner] + add * endW);
  }
  car.dmgBill = (car.dmgBill || 0) + amt * REPAIR_PER;
  car._scrapeT = (car._scrapeT || 0) + dt;
  if (car._scrapeT > 0.06) {
    car._scrapeT = 0;
    pushEvent(car, { c: top, amt: 0.04, scrape: true });
  }
  derive(car);
  return amt;
}

/**
 * Spreads a hard hit of size amt over the corners: damage, crush, punctures, lost wheels.
 * @param car the car
 * @param amt the hit's damage
 * @param weights the corner shares
 * @param endW how end-on the hit is, 0..1
 * @param rnd the random source
 * @param punctureK the scale on the puncture roll (what was hit)
 */
function hardHitCorners(
  car: DamagedCar, amt: number, weights: number[], endW: number, rnd: () => number,
  punctureK = 1,
) {
  for (let corner = 0; corner < 4; corner++) {
    const add = amt * weights[corner];
    car.dmg[corner] = Math.min(1, car.dmg[corner] + add);
    car.crushL[corner] = Math.min(1, car.crushL[corner] + add * endW);
    car.crushS[corner] = Math.min(1, car.crushS[corner] + add * (1 - endW));
    if (add >= PUNCT_HIT && !isPunctured(car, corner) && rnd() < PUNCT_P * punctureK) {
      startLeak(car, corner, true, rnd, true);
    }
    // a part off, a window broken (world/debris.ts)
    crashDebris(car, corner, add, endW, rnd);
    if (add >= WHEEL_HIT && car.dmg[corner] >= WHEEL_AT && !car.wheelOff[corner]
      && !hasNoWheel(car as unknown as { spec: object }, corner)) {
      car.wheelOff[corner] = true;
      // (its strut / wishbone; the car carries its spec and parts queue)
      wheelBits(car as Parameters<typeof wheelBits>[0], corner,
        Math.min(1, (add - WHEEL_HIT) / WHEEL_HIT));
      car.dmgBill = (car.dmgBill || 0) + 400;
      (car.wheelSpawn || (car.wheelSpawn = [])).push(corner);
    }
  }
  // (an end crushed past its engine throws it)
  crushedEngine(car as Parameters<typeof crushedEngine>[0], car.crushL);
}

/**
 * A hard hit's cracks: the radiator and the sump from the corners' shares.
 * @param car the car
 * @param size the hit's damage and the scale on the radiator's crack
 * @param weights the corner shares
 * @param rnd the random source
 */
function crackLeaks(car: DamagedCar & EngineCar, size: { amt: number; radiator: number },
  weights: number[], rnd: () => number): void {
  const { amt, radiator } = size;
  // (each at its own end of the car: a tail or side radiator, a mid or rear engine)
  const ends = leakShares(car.spec.id || '', weights);
  crackOnHit(car, amt * ends.radiator * radiator, rnd, amt * ends.sump * radiator);
}

/**
 * How a hit lands: a post hit hard enough to be an impact (physics/posthit.ts) by its closing
 * speed in the spot it struck, else the flat rule (the speed change, shared by direction).
 * @param post this step's post hit, or null
 * @param deltaV the speed change, m/s
 * @param fore where it came from along the car, unit
 * @param lateral where it came from across the car, unit
 * @returns the corner shares, the speed change it counts as, the scale on the radiator's crack
 */
function impactShape(post: PostNote | null, deltaV: number, fore: number, lateral: number):
    { weights: number[]; size: number; radiator: number } {
  if (post && postDeltaV(post) >= DMG_FLOOR) {
    return { weights: postShares(post), size: postDeltaV(post), radiator: radiatorScale(post) };
  }
  return { weights: shares(fore, lateral), size: deltaV, radiator: 1 };
}

/**
 * A hit into an open-wheeler's exposed wheel (physics/openwheel.ts): it may rip
 * the wheel off, and most of the hit lands on that corner.
 * @param car the car (its damage state made)
 * @param note this step's wheel hit, or null
 * @param weights the corner shares by the hit's direction
 * @param rnd the random source
 * @returns the corner shares
 */
function wheelImpact(car: DamagedCar, note: WheelHit | null, weights: number[],
    rnd: () => number): number[] {
  if (!note) return weights;
  ripWheel(car, note, rnd);
  return wheelShares(weights, note);
}

// WHICH WAY IT ROLLS (owner 11-08: "sometimes it seems to roll the wrong way"): m/s a car's
// sideways speed INTO the side it was hit on must reach for it to have slid into the thing - its
// base stopped, it
// trips over toward it - rather than been struck (shoved away, it trips over its far wheels).
// MEASURED (tools/scratch/_rollway.mjs): sliding sideways into Armco rolled AWAY from it 17 of 17.
// Tripping over it, the car keeps CARRY_SHARE of its sideways speed into it (roll.ts carryOver)
const SLID_INTO_MS = 2, CARRY_SHARE = 0.5;

/**
 * The roll a hard side hit may start: away from the impact (struck) or toward it when the car slid
 * into it, carrying on over it.
 * @param car the car
 * @param vx0 velocity x before the hit, m/s
 * @param vy0 velocity y before the hit, m/s
 * @param lateral the side the hit came from, car frame (+ = its +y side)
 * @param deltaV the hit's speed change, m/s
 * @returns the kick: the roll's direction (+1 = over toward its +y), its size, and (slid into
 *   it) the sideways speed it carries over
 */
function sideKick(car: DamageCar, vx0: number, vy0: number, lateral: number, deltaV: number) {
  const fromSide = Math.sign(lateral);
  const slideLat = -vx0 * Math.sin(car.heading) + vy0 * Math.cos(car.heading);
  return slideLat * fromSide > SLID_INTO_MS
    ? { dir: fromSide, dv: deltaV, carry: slideLat * CARRY_SHARE }
    : { dir: -fromSide, dv: deltaV };
}

/**
 * The share of a hit that landed at the engine's end (?crashspill): the front corners' for a
 * front engine, the rear corners' for a mid or rear one.
 * @param car the car
 * @param weights the four corner shares of the hit
 * @returns 0..1
 */
function engineShare(car: DamageCar, weights: number[]): number {
  const total = weights[0] + weights[1] + weights[2] + weights[3] || 1;
  const carId = (car as unknown as { spec?: { id?: string } }).spec?.id || '';
  const front = sumpAt(carId) > 0;
  return (front ? weights[0] + weights[1] : weights[2] + weights[3]) / total;
}

/**
 * How a contact met the thing: the speed into it (along the push the contact gave the car) and
 * along it, before the contact.
 * @param car the car, its velocity after the contact
 * @param before its velocity before, m/s
 * @returns the speeds, m/s
 */
function glanceOf(car: DamageCar, before: { vx: number; vy: number }) {
  const dvx = car.vx - before.vx, dvy = car.vy - before.vy, push = Math.hypot(dvx, dvy) || 1;
  const nx = dvx / push, ny = dvy / push;
  return { intoMs: Math.max(0, -(before.vx * nx + before.vy * ny)),
    alongMs: Math.abs(-before.vx * ny + before.vy * nx) };
}

/**
 * What this contact gives the sound (crashqueue.ts): an impact (or a struck wheel) is noted as a
 * crash; a touch under the impact floor, car speed 3 m/s or more, is
 * sliding contact (the scrape).
 * @param car the car
 * @param size the impact's speed change, m/s
 * @param kind what it hit
 * @param isWheelHit an open wheel was struck
 * @param before the car's velocity before the contact, m/s
 */
function noteContactSounds(car: DamageCar, size: number, kind: string | null,
  isWheelHit: boolean, before: { vx: number; vy: number }): void {
  const where = car as unknown as { x: number; y: number };
  // (a tyre or a tyre stack sounds from the object's own hit, crashqueue.ts noteTyreHit: a car
  // loses almost no speed to one)
  const isTyre = kind === 'tyre' || kind === 'tyrestack';
  if (isWheelHit || (size >= DMG_FLOOR && !isTyre)) {
    noteCrash({ car: where, size, kind, isWheelHit, glance: glanceOf(car, before) });
  }
  const slide = Math.hypot(car.vx, car.vy);
  if (size < DMG_FLOOR && slide >= 3) noteScrape(where, slide, kind);
}

/**
 * Counts a step of contact (a scrape too) on the car, for the Test Centre missions' advisories.
 * @param car the car
 * @param deltaV the collision's velocity change, m/s
 * @param hitKind what it hit
 */
function noteTouch(car: DamageCar, deltaV: number, hitKind: string | null): void {
  if (deltaV < SCRAPE_DV) return;
  car.dmgTouches = (car.dmgTouches || 0) + 1;
  // (?racereport: the race's notebook)
  noteRaceHit(car, hitKind);
}
/**
 * One resolved collision: the velocity change since (vx0, vy0) becomes a scrape or an impact.
 * @param car the car, its velocity already changed by the collision
 * @param vx0 velocity x before, m/s
 * @param vy0 velocity y before, m/s
 * @param dt the step, s
 * @param rnd the random source
 * @returns the damage added
 */
export function hit(
  car: DamageCar, vx0: number, vy0: number, dt = 1 / 120, rnd: () => number = Math.random,
): number {
  // what the car hit this step: metal on metal sparks (render/particles.ts), and it scales the
  // puncture roll (physics/punctures.ts)
  const metal = hitIsMetal(car);
  // an armco rail gives a little (world/armcodent.ts)
  const give = railGive(car._hitKind);
  // (what it hit, for the crash sound: takeHitFactor clears it)
  const hitKind = car._hitKind ?? null;
  const punctureK = takeHitFactor(car) * punctureScale(car);
  // a street light's post or a tree's trunk (physics/posthit.ts): by the closing speed, in the
  // spot it struck
  const post = takePost(car), wheelHit = takeWheelHit(car);
  const dvx = car.vx - vx0, dvy = car.vy - vy0, deltaV = Math.hypot(dvx, dvy);
  noteTouch(car, deltaV, hitKind);
  // (a car's impulse on a trailer, which its own small speed change hides)
  const struck = takeStruck(car as never);
  const struckLoad = () => loadStruck(car as never, dvx, dvy, struck, rnd, { vx: vx0, vy: vy0 });
  if (!(deltaV >= SCRAPE_DV)) {
    struckLoad();
    return 0;
  }
  if (!car.dmg) damageInit(car);
  const hurt = car as DamagedCar;
  const cosH = Math.cos(car.heading), sinH = Math.sin(car.heading);
  // where it came FROM, car frame, unit
  const fore = -(dvx * cosH + dvy * sinH) / deltaV, lateral = -(-dvx * sinH + dvy * cosH) / deltaV;
  const shape = impactShape(post, deltaV, fore, lateral), { size, radiator } = shape;
  const weights = wheelImpact(hurt, wheelHit, shape.weights, rnd);
  const endW = Math.abs(fore) / (Math.abs(fore) + Math.abs(lateral) + 1e-6);
  let top = 0;
  for (let corner = 1; corner < 4; corner++) if (weights[corner] > weights[top]) top = corner;
  noteContactSounds(car, size, hitKind, !!wheelHit, { vx: vx0, vy: vy0 });
  if (size < DMG_FLOOR) {
    struckLoad();
    return scrape(hurt, dt, weights, endW, top);
  }
  const amt = DMG_K * (size - DMG_FLOOR) ** DMG_EXP * give * bodyK(car, 'damageTaken');
  // a hard hit from the SIDE may trip the car over (roll.ts tripCheck): it is pushed, and rolls,
  // away from the impact - or over toward it when it slid into it
  if (Math.abs(lateral) > 0.6) car._sideKick = sideKick(car, vx0, vy0, lateral, deltaV);
  hardHitCorners(hurt, amt, weights, endW, rnd, punctureK);
  // the radiator (and the sump) sit behind the front: the harder-hit front corner's share
  crackLeaks(hurt as DamagedCar & EngineCar, { amt, radiator }, weights, rnd);
  // a big crash spills oil (world/oil.ts)
  // (?crashspill: more if the hit was at the engine's end of the car)
  crashSpill(car as never, amt, rnd, engineShare(car, weights), { fore, lateral });
  // (a trailer's load may come off: physics/cargoloose.ts)
  struckLoad();
  car.dmgBill = (car.dmgBill || 0) + amt * REPAIR_PER;
  car.dmgHits = (car.dmgHits || 0) + 1;
  car.dmgFlash = 1;
  // a fresh impact can knock stuck tape off (user)
  if (car.streamers && car.streamers.length && rnd() < 0.6) car.streamers.shift();
  pushEvent(car, { c: top, amt, metal, aim: Math.atan2(vy0, vx0), speed: Math.hypot(vx0, vy0) });
  checkEngineDeath(hurt as DamagedCar & EngineCar);
  derive(hurt);
  return amt;
}
/**
 * Queues a damage event for the particles, keeping the last 12.
 * @param car the car
 * @param event the event
 */
function pushEvent(car: DamageCar, event: DamageEvent) {
  const queue = car.dmgEvents || (car.dmgEvents = []);
  queue.push(event);
  if (queue.length > 12) queue.shift();
}

const TOE = 0.008, TOE_OFF = 0.02;
/**
 * A side's pull from its wheels gone: the most its two corners drag (world/debris.ts dragPull:
 * 0 with both wheels on.
 * @param car the car
 * @param front the side's front corner
 * @param rear its rear corner
 * @returns the pull's weight
 */
function sideDrag(car: DamagedCar, front: number, rear: number): number {
  const off = car.wheelOff;
  return Math.max(off[front] ? dragPull(car, front) : 0, off[rear] ? dragPull(car, rear) : 0);
}

/**
 * Works out car.wreck (the multipliers vehicle.ts reads) from the damage state.
 * @param car the car
 */
function derive(car: DamagedCar) {
  const dmg = car.dmg, off = car.wheelOff, air = pressureWreck(car);
  const front = (dmg[0] + dmg[1]) / 2, rear = (dmg[2] + dmg[3]) / 2;
  const offF = (off[0] ? 1 : 0) + (off[1] ? 1 : 0),
    offR = (off[2] ? 1 : 0) + (off[3] ? 1 : 0);
  car.wreck = {
    // the tyres' air sets each axle's grip (the mean of a flat 0.9, a rim 0.45, a full 1), bent
    // suspension takes 20 %
    gripF: (1 - 0.2 * front) * air.gripF * (offF ? 0.45 : 1),
    gripR: (1 - 0.2 * rear) * air.gripR * (offR ? 0.45 : 1),
    // a bent front takes 15 %; the engine's heat (physics/engineheat.ts) the rest, 0 seized
    power: (1 - 0.15 * Math.max(dmg[0], dmg[1])) * (car.engPowerK ?? 1),
    // a pull toward the harder-hit front (TOE 0.04 turned the car 40 deg in 3 s hands-off: 0.008
    // = 8 deg, a pull you correct), toward a soft tyre, and a missing wheel drags its corner
    toe: TOE * (dmg[1] - dmg[0]) + air.toe
      + TOE_OFF * (sideDrag(car, 1, 3) - sideDrag(car, 0, 2)),
    roll: 1 + 4 * (offF + offR),
    flatDrag: air.flatDrag, flatYaw: air.flatYaw,
  };
}

/**
 * One physics step of the car's systems: the stingers, the tyres' air, the engine,
 * then metal on the ground (rims, a body sliding on hard ground).
 * @param car the car
 * @param dt the step, s
 */
export function stepDamage(car: DamageCar & ScrapeCar & EngineCar & Partial<FaultCar>,
  dt: number): void {
  // a wheel on a stinger bursts (world/stingers.ts)
  for (const tyre of tyresOnStinger(car, levelStingers(LEVEL.id))) {
    burstCorner(car, CORNER_OF_WHEEL[tyre], true);
  }
  // the engine runs on every car from the start, hit or not
  if (!car.dmg) damageInit(car);
  // QUALITY's random faults (physics/faults.ts; none without a fault rate)
  if (car.mods) stepFaults(car as FaultCar, dt);
  const airMoved = stepTyrePressure(car, dt);
  if (stepEngine(car, dt) || airMoved) derive(car as DamagedCar);
  scrapeMetal(car);
  // (the parts left hanging drag - world/hanging.ts)
  stepHanging(car as DamageCar & ScrapeCar & HangCar, dt, Math.random);
}

/**
 * ROLLOVER impacts (roll.ts): the body meets the ground on a SIDE, the ROOF or back on its wheels.
 * @param car the car
 * @param kind 'side', 'roof' or 'wheels'
 * @param side +1 = +y, -1 = -y (for 'side')
 * @param weight how hard, the roll's own measure
 */
export function hitRoll(car: DamageCar, kind: string, side: number, weight: number): void {
  if (!car.dmg) damageInit(car);
  const hurt = car as DamagedCar;
  // (owner 11-08: "cars should maybe have a high damage from rolling" - x1.5 of 11-07)
  const amt = (0.15 + 0.03 * weight) * bodyK(car, 'damageTaken'),
    corners = side > 0 ? [1, 3] : [0, 2];
  if (kind === 'roof') {
    hurt.roofDmg = Math.min(1, (hurt.roofDmg || 0) + amt * 1.4);
    for (let corner = 0; corner < 4; corner++)
      hurt.dmg[corner] = Math.min(1, hurt.dmg[corner] + amt * 0.25);
  } else if (kind === 'side') for (const corner of corners) {
    hurt.dmg[corner] = Math.min(1, hurt.dmg[corner] + amt);
    hurt.crushS[corner] = Math.min(1, hurt.crushS[corner] + amt);
  } else
    // back on its wheels: a thump
    for (let corner = 0; corner < 4; corner++)
      hurt.dmg[corner] = Math.min(1, hurt.dmg[corner] + amt * 0.3);
  car.dmgBill = (car.dmgBill || 0) + amt * REPAIR_PER * (kind === 'wheels' ? 0.5 : 1.5);
  car.dmgHits = (car.dmgHits || 0) + 1;
  car.dmgRolls = (car.dmgRolls || 0) + 1;
  pushEvent(car, { c: kind === 'side' ? corners[0] : 0, amt: amt * 1.5 });
  noteRollCrunch(car, kind, weight);
  // metal meeting hard ground may break it (world/metalscrape.ts); the sump may crack
  gougeImpact(car as DamageCar & ScrapeCar);
  // (a roll is a hectic crash - the face that hit sheds the bits it carries)
  rollParts(car as Parameters<typeof rollParts>[0], kind, side, Math.min(1, amt / 0.3));
  // (a wheel may tear off too, an open car's far more often - physics/openwheel.ts)
  rollRipWheels(hurt, kind, side, Math.min(1, amt / 0.3), Math.random);
  // ... and a rolling car sprays some oil (world/oil.ts)
  if (kind !== 'wheels') {
    crackOnRoll(hurt as DamagedCar & EngineCar, Math.random);
    rollSpill(car as never, kind, side);
    loadRoll(car as never, kind, weight, Math.random);
  }
  checkEngineDeath(hurt as DamagedCar & EngineCar);
  derive(hurt);
}
/**
 * The body meeting the ground crunches: its roof or a side, not a tip or the wheels.
 * @param car the car
 * @param kind what met the ground: roof, side or wheels
 * @param weight the spin it did so at, rad/s
 */
function noteRollCrunch(car: DamageCar, kind: string, weight: number): void {
  if (kind !== 'roof' && kind !== 'side') return;
  noteLayer({ at: car as unknown as { x: number; y: number }, material: 'roll',
    size: Math.min(LAYER_TO, ROLL_SIZE_BASE + ROLL_SIZE_PER_W * weight) });
}
/**
 * A tyre that burst this step (physics/tyrewear.ts: heat or wear; cones: debris) becomes a puncture
 * on its corner: it leaks - at once from heat, slowly when the source set car.burstSlow (debris,
 * nails, a bush) - the HUD shows it, a reset mends it.
 * @param car the car
 * @returns true when a tyre burst this step
 */
export function applyBurst(car: DamageCar): boolean {
  const tyre = car.burstTyre, slow = !!car.burstSlow;
  if (tyre === undefined || tyre < 0) return false;
  car.burstTyre = -1;
  car.burstSlow = false;
  return burstCorner(car, CORNER_OF_WHEEL[tyre], !slow);
}
/**
 * A tyre punctures on its corner (a burst, a stinger, a slow leak): the axle's grip drops, the
 * HUD shows it, a reset mends it.
 * @param car the car
 * @param corner the damage corner
 * @param fast true for a burst (flat in half a second), false for a slow leak
 * @returns true when it was not punctured already
 */
function burstCorner(car: DamageCar, corner: number, fast: boolean): boolean {
  if (!car.dmg) damageInit(car);
  const hurt = car as DamagedCar;
  if (isPunctured(hurt, corner)) return false;
  car.dmgFlash = 1;
  // the tyre's own puff of air (physics/tyrepressure.ts), not a paint-chip hit
  startLeak(hurt, corner, fast);
  derive(hurt);
  return true;
}
/**
 * A scratch from pushing through a bush (world/bushes.ts): light damage on the corner of that
 * wheel, a light dent, a few paint chips.
 * @param car the car
 * @param tyre the wheel (vehicle.ts tyre index 0..3)
 * @param amt the damage to add, 0..1
 */
export function bushScratch(car: DamageCar, tyre: number, amt: number): void {
  if (!car.dmg) damageInit(car);
  const hurt = car as DamagedCar;
  const corner = CORNER_OF_WHEEL[tyre];
  hurt.dmg[corner] = Math.min(1, hurt.dmg[corner] + amt);
  // a light dent on that corner's side (branches push the panel in), so it shows
  hurt.crushS[corner] = Math.min(1, hurt.crushS[corner] + amt * 0.6);
  car.dmgBill = (car.dmgBill || 0) + amt * REPAIR_PER;
  pushEvent(car, { c: corner, amt: 0.04, scrape: true });
  derive(hurt);
}
/**
 * Is an AI car hurt badly enough to reset itself?
 * @param car the car
 * @returns true when wrecked, two tyres down or a wheel off
 */
export function tooInjured(car: DamageCar): boolean {
  const dmg = car.dmg;
  if (!dmg) return false;
  const hurt = car as DamagedCar;
  // two flat tyres or one on its rim (a slow leak still drives)
  const tyresGone = [0, 1, 2, 3].filter((corner) => isFlat(hurt, corner)).length >= 2
    || hurt.onRim.some(Boolean);
  return (dmg[0] + dmg[1] + dmg[2] + dmg[3]) / 4 > 0.6 || Math.max(...dmg) >= 0.98
    || tyresGone || hurt.wheelOff.some(Boolean) || !!hurt.engSeized;
}
