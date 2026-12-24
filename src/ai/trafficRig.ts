// ai/trafficRig.ts - ARTICULATED LORRIES IN THE HIGHWAY TRAFFIC (owner 12-08: "can
// lorries, along with their variation of trailers, by chance be on the road too? Maybe slightly
// under their real-world percentage ... I feel they might block roads"). A rig is the Scanyah or
// the Volvoh with a REAL trailer (physics/trailer.ts: the pin, the tipping, the load, the leak),
// stepped by the same code as the player's (game/rigstep.ts, handed in as StepArgs.stepRig). It
// joins as a kind of driver (ai/trafficKinds.ts): SHARE of the new vehicles by the road, the inside
// lane, 90 km/h (the UK limiter), a lane change only to overtake (ai/trafficLane.ts), and room: it
// is only made where 45 m ahead and 50 m behind are clear in its lane. The trailer is in
// ctx.cars (ai/trafficSpawn.ts rebuildCars), so it is drawn, collided and damaged like any body.
import { makeCar, reset } from '../vehicle.ts';
import { roadPose } from '../highway.ts';
import { attachTrailer, lineUpTrailer, type Tractor } from '../physics/trailer.ts';
import { FIX } from '../core/fixes.ts';
import { carryTrailer, releaseTrailer } from './trafficRigEase.ts';
import type { TrafficCtx } from './trafficCtx.ts';
import { styleShare } from './trafficStyle.ts';
import { dirOf, gearFor, lanesOf, roomAt, setSpeed } from './trafficSpawn.ts';
import type { TrafficCar, TrafficVehicle } from './types.ts';

// the share of the vehicles you SEE that are rigs, on every highway road type (the owner's pick
// on the phone: 8 %; UK motorways run 10-12 % HGVs)
const SEEN_RIG_SHARE = 0.08;

/**
 * The share of the vehicles seen that the style asks to be rigs.
 * @param ctx the traffic
 * @returns 0..1
 */
function seenRigShare(ctx: TrafficCtx): number {
  const { mix } = ctx.style;
  return styleShare(mix, 'rig') ?? SEEN_RIG_SHARE * mix.rig;
}
// the UK limiter, m/s
export const RIG_SPEED = 90 / 3.6;
// m clear ahead and behind its lane a rig needs where it is put
const ROOM_AHEAD_M = 45, ROOM_BEHIND_M = 50;
// the tractors, picked at random
const TRACTORS = ['scanyah-r450', 'volvoh-fh460'];
// the trailers by a rough real-world mix (the owner 12-08: military 1 %); a choice that is not on
// is the curtainsider
const TRAILER_MIX: [string, number][] = [
  ['curtain', 39], ['box', 15], ['flatbed-pallets', 5], ['flatbed-pipes', 5],
  ['flatbed-container', 5], ['tanker-fuel', 5], ['tanker-milk', 5], ['haulage-logs', 5],
  ['transporter-loaded', 5], ['military-tarp', 1],
];
// the tankers' 10 split fuel 5 / milk 3 / oil 2 (EST: UK bulk-liquid road tankers are
// mostly fuel, then milk and food liquids, then oils and chemicals; no per-liquid count is
// published, so the oil share is a judgement)
const OIL_TANKER_MIX = [['tanker-fuel', 5], ['tanker-milk', 3], ['tanker-oil', 2]];
const MIX: [string, number][] = TRAILER_MIX.flatMap((row) =>
  row[0] === 'tanker-fuel' ? OIL_TANKER_MIX as [string, number][]
    : row[0] === 'tanker-milk' ? [] : [row]);

// the dial is a share of the vehicles ON SCREEN, but a rig (90 km/h, under the cruising traffic) is
// on screen about 1.6 times as often as its share of the road, more on a single lane, and a few
// vehicles in view make any one reading jump. So the ask (the share the dealing aims at, of the
// moving vehicles on the road) is steered by what is MEASURED on screen: the on-screen vehicle
// seconds and the rig seconds among them, smoothed over SHARE_TAU_S, and the ask moved
// towards the dial over ASK_TAU_S. It starts at the measured ratio (a 5 % dial asked 3 %).
const START_ASK_PER_SCREEN = 0.6, SHARE_TAU_S = 120, ASK_TAU_S = 90;
// the ask's bounds, and the vehicle-seconds on screen read before the share is trusted
const ASK_MIN = 0.002, ASK_MAX = 0.3, TRUST_VEHICLE_S = 60;
// m/s under which a vehicle is standing (a breakdown, a queue): not one you see going by
const MOVING_MS = 3;

/**
 * The moving traffic now: how many vehicles, and how many of them rigs (a rig counts once).
 * @param ctx the traffic
 * @returns the counts
 */
function movingCount(ctx: TrafficCtx): { live: number; rigs: number } {
  let live = 0, rigs = 0;
  for (const slot of ctx.list) {
    if (slot.parked || Math.hypot(slot.car.vx, slot.car.vy) < MOVING_MS) continue;
    live++;
    if (slot.rig && !slot.tow) rigs++;
  }
  return { live, rigs };
}

/**
 * The share of new vehicles on this road that are rigs.
 * @param ctx the traffic
 * @returns 0..1
 */
export function rigShare(ctx: TrafficCtx): number {
  const cfg = ctx.level?._cfg;
  if (!cfg) return 0;
  // (the chance of a rig is what brings the MOVING traffic's rig count to the ask's
  // share of it (steerRigAsk steers the ask by what is on screen), counting the vehicle being
  // dealt: with an ask of 3 %, 0 rigs of 24 is a 75 % chance, 1 of 24 none - no rig clump blocks
  // the next, and no step of 1/24 overshoots)
  const { live, rigs } = movingCount(ctx);
  const ask = ctx.rigAsk ??= seenRigShare(ctx) * START_ASK_PER_SCREEN;
  return Math.max(0, Math.min(1, ask * (live + 1) - rigs));
}

/**
 * A trailer choice by the mix.
 * @param ctx the traffic
 * @returns its id
 */
export function pickTrailer(ctx: TrafficCtx): string {
  let roll = ctx.rnd() * MIX.reduce((sum, row) => sum + row[1], 0);
  for (const [choice, weight] of MIX) {
    roll -= weight;
    if (roll <= 0) return choice;
  }
  return 'curtain';
}

/**
 * Whether a rig fits where a slot is: nobody else of the traffic within the room in that lane.
 * @param ctx the traffic
 * @param slot the slot (its car is not counted)
 * @returns true when there is room
 */
function hasRoom(ctx: TrafficCtx, slot: TrafficCar): boolean {
  const others = ctx.list.filter((entry) => entry !== slot && !entry.parked);
  return roomAt(ctx, others, slot.s, 0, ROOM_AHEAD_M, ROOM_BEHIND_M, dirOf(slot));
}

/**
 * A slot just placed made a rig: its car replaced by a tractor with a trailer, in the inside lane,
 * doing the limiter's speed - only if the lane has the room.
 * @param ctx the traffic
 * @param slot the slot
 * @returns true when it is a rig now
 */
export function makeRig(ctx: TrafficCtx, slot: TrafficCar): boolean {
  if (!ctx.level) return false;
  if (!hasRoom(ctx, slot)) {
    ctx.rigsRefused = (ctx.rigsRefused ?? 0) + 1;
    return false;
  }
  ctx.rigsMade = (ctx.rigsMade ?? 0) + 1;
  const dir = dirOf(slot), model = TRACTORS[ctx.rnd() < 0.5 ? 0 : 1];
  const car: TrafficVehicle = makeCar(model);
  car.spec = { ...car.spec, id: model + '#t' };
  car.traffic = true;
  car.absOn = !!(car.spec.aids && car.spec.aids.abs);
  car.tcsOn = !!(car.spec.aids && car.spec.aids.tcs);
  const off = lanesOf(ctx, dir)[0], pose = roadPose(ctx.level, slot.s, off),
    heading = pose.h + (dir < 0 ? Math.PI : 0);
  reset(car, pose.x, pose.y, heading);
  Object.assign(slot, { car, lane: 0, laneT: 0, laneOff: off, off, vWant: RIG_SPEED, rig: true });
  setSpeed(slot, RIG_SPEED);
  gearFor(car, RIG_SPEED);
  const tractor = car as unknown as Tractor;
  tractor.trailerChoice = pickTrailer(ctx);
  const trailer = attachTrailer(tractor);
  if (trailer) (trailer as unknown as TrafficVehicle).traffic = true;
  return true;
}

/**
 * Whether a rig's trailer needs the real physics whatever is near: it has come off its pin,
 * is rolling or has taken damage (carried, it would be put back on its pin and mended).
 * @param slot the slot
 * @returns true when it does
 */
export function trailerHurt(slot: TrafficCar): boolean {
  const trailer = slot.rig ? (slot.car as unknown as Tractor).trailer : null;
  const dmg = (trailer as { dmg?: number[] } | null | undefined)?.dmg;
  return !!trailer && (!!trailer.pinFree || !!trailer.roll
    || !!dmg?.some((part) => part > 0.02));
}

/**
 * One step of every live rig's trailer: a real car's by the real step (game/rigstep.ts), a
 * carried one's lined up behind its cab (it wakes already in place) - with ?rigease its angle
 * kept and eased to the cab's path (ai/trafficRigEase.ts).
 * @param ctx the traffic
 * @param dt the step, s
 * @param stepRig the real step (the player's too), none: the trailers are only lined up
 */
export function stepRigs(ctx: TrafficCtx, dt: number,
  stepRig?: (car: Tractor, brake: number, dt: number) => void): void {
  for (const slot of ctx.list) {
    if (slot.parked || !slot.rig) continue;
    const tractor = slot.car as unknown as Tractor, trailer = tractor.trailer;
    if (!trailer) continue;
    if (slot.phys && stepRig) {
      stepRig(tractor, slot.car.brakeLight || 0, dt);
      if (FIX.rigease) releaseTrailer(trailer);
    } else if (FIX.rigease) carryTrailer(tractor, trailer, dt);
    else lineUpTrailer(tractor, trailer);
  }
}

/**
 * Reads the on-screen share of rigs and steers the dealing's ask towards SEEN_RIG_SHARE.
 * @param ctx the traffic
 * @param dt the step, s
 * @param vis the screen test (x, y, road distance)
 */
export function steerRigAsk(ctx: TrafficCtx, dt: number,
  vis: (x: number, y: number, dist: number) => boolean): void {
  let screen = 0, rigs = 0;
  for (const slot of ctx.list) {
    if (slot.parked || Math.hypot(slot.car.vx, slot.car.vy) < MOVING_MS) continue;
    const trailer = slot.rig ? (slot.car as unknown as Tractor).trailer : null;
    if (!vis(slot.car.x, slot.car.y, slot.s) && !(trailer && vis(trailer.x, trailer.y, slot.s)))
      continue;
    screen++;
    if (slot.rig && !slot.tow) rigs++;
  }
  const keep = Math.exp(-dt / SHARE_TAU_S);
  ctx.rigScreenS = (ctx.rigScreenS ?? 0) * keep + screen * dt;
  ctx.rigSeenS = (ctx.rigSeenS ?? 0) * keep + rigs * dt;
  if (ctx.rigScreenS < TRUST_VEHICLE_S) return;
  const target = seenRigShare(ctx), share = ctx.rigSeenS / ctx.rigScreenS;
  const ask = ctx.rigAsk ?? target * START_ASK_PER_SCREEN;
  ctx.rigAsk = Math.max(ASK_MIN, Math.min(ASK_MAX,
    ask * (1 + dt / ASK_TAU_S * Math.max(-1, Math.min(1, (target - share) / target)))));
}
