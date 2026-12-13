// game/rigstep.ts - A TRACTOR'S TRAILER FOR ONE STEP, for every rig on the road: the player's
// (game/sim.ts) and a highway lorry's in the traffic (ai/trafficRig.ts). The world's clamps and
// their damage on it, a tanker's leak, its ground, its load (strapped, thrown on a roll), its body
// and the pin (physics/trailer.ts) and its tipping and rolling with its cab or alone
// (physics/trailroll.ts). Moved here out of sim.ts's stepPlayerTrailer so a traffic rig runs the
// same code - the player's path is the same statements in the same order.
import { hit, hitRoll, repair } from '../damage.ts';
import { stepRoll } from '../roll.ts';
import { applyGround } from '../world/wear.ts';
import { clampWorld } from '../world/crossings.ts';
import { mirrorLamps, refitTrailer, stepTrailer, type Tractor, type Trailer }
  from '../physics/trailer.ts';
import { stepTankerLeak } from '../world/tankspill.ts';
import { stepRigRoll } from '../physics/trailroll.ts';
import { isTipping } from '../physics/tip.ts';
import { FIX } from '../core/fixes.ts';
import { game } from './state.ts';
import { stepLoad } from '../physics/cargoloose.ts';
import { throwLoad } from '../world/loadthrow.ts';

/** What a thrown load needs of the world: the cones and the traffic it may hit. */
export interface RigWorld { cones: unknown; traffic: unknown; rnd: () => number }

/**
 * One physics step of a tractor's trailer, after the tractor's own step.
 * @param car the tractor
 * @param brake the tractor's brake pedal, 0..1 (the trailer's brakes follow it)
 * @param dt the step, s
 * @param world the cones, the traffic and the random source the load's break-up uses
 */
export function stepRigTrailer(car: Tractor, brake: number, dt: number, world: RigWorld): void {
  const trailer = car.trailer;
  if (!trailer) return;
  // (its pose before the step, for the drawing's interpolation: game/loop.ts)
  trailer._p = { x: trailer.x, y: trailer.y, h: trailer.heading };
  const vx0 = trailer.vx, vy0 = trailer.vy;
  clampWorld(trailer, dt);
  hit(trailer, vx0, vy0);
  // (a tanker's leak: its litres out on the ground - world/tankspill.ts)
  stepTankerLeak(trailer as never, dt);
  applyGround(trailer, dt);
  stepLoad(car as never, trailer as never, dt, world.rnd);
  if (trailer.load) trailer.load.carsOk = true;
  throwLoad(trailer as never, world.cones as never, world.traffic as never);
  // (it rides the ground's height - on a hill or an elevated road its z stayed 0, and a car
  // 1.4 m or more above that passed over it: contact.ts apartInAir)
  trailer.zF = trailer.groundF;
  trailer.zR = trailer.groundR;
  trailer.z = (trailer.groundF + trailer.groundR) / 2;
  // (the trailer tips and rolls, with its cab or alone - physics/trailroll.ts)
  stepRigRoll(car, trailer, { vx: vx0, vy: vy0 }, () => stepTrailer(car, brake, dt),
    (body) => stepRoll(body, dt, (kind, side, weight) => hitRoll(body, kind, side, weight)), dt);
  mirrorLamps(car);
}

// the field's trailers, refilled in place by aiTrailers
const FIELD_TRAILERS: Trailer[] = [];

/**
 * The AI's trailers (?aitrailers): each tractor of the field that tows (game/grid.ts spawnAI).
 * @returns the bodies, a list reused by the next call
 */
export function aiTrailers(): Trailer[] {
  FIELD_TRAILERS.length = 0;
  if (!FIX.aitrailers) return FIELD_TRAILERS;
  for (const entry of game.ai) {
    const trailer = (entry.car as unknown as Tractor).trailer;
    if (trailer) FIELD_TRAILERS.push(trailer);
  }
  return FIELD_TRAILERS;
}

/**
 * Whether a field rig's trailer is up on two wheels (?aitrailers): its driver eases off as for its
 * own tipping cab.
 * @param car the AI tractor
 * @returns true when the trailer is in its two-wheel state
 */
export function trailerTipping(car: Tractor): boolean {
  return FIX.aitrailers && !!car.trailer && isTipping(car.trailer);
}

/**
 * An AI rig's reset (?aitrailers): its trailer as the race began (the player's reset: a new
 * trailer with its full load under ?cargoloose) and mended, lined up behind the cab at the next
 * step.
 * @param car the AI tractor, put back
 */
export function mendAiRig(car: Tractor): void {
  if (!FIX.aitrailers || !car.trailer) return;
  refitTrailer(car);
  if (car.trailer) repair(car.trailer as never);
}
