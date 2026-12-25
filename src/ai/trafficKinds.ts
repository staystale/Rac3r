// ai/trafficKinds.ts - THE DRIVER each of your way's cars is as it joins the road (owner 11-10:
// "can cars on my side come up behind me still", "I want them too like a real road", "can we make
// a small % of the traffic speed and get in the way"): most cruise (ai/trafficSpawn.ts cruise,
// 90-110 km/h), the style's fastShare are quicker drivers at its fastKmh and SPEEDER_SHARE
// speeders (ai/
// trafficSpeeder.ts). Where one is put back is where a real road's would come into sight: one
// faster than you from behind (it comes past), one slower ahead (you catch it up) - MEASURED,
// tools/scratch/_trafficsides.mjs, you at ~100 km/h for 120 s: dealt only as a car you passed was
// put back, and kept behind only while catching you up, no one came past at the traffic's own
// speed (you passed no one, so no one was put back).
import { geo } from './trafficCtx.ts';
import type { TrafficCtx } from './trafficCtx.ts';
import { setSpeed } from './trafficSpawn.ts';
import { SPEEDER_KMH, SPEEDER_SHARE, makeSpeeder } from './trafficSpeeder.ts';
import { makePolice, policeShare } from './trafficPolice.ts';
import type { TrafficCar } from './types.ts';
import { RIG_SPEED, makeRig, rigShare } from './trafficRig.ts';
import { FIX } from '../core/fixes.ts';
import { TOW_SPEED_KMH, makeTower, towShareOf } from './trafficTow.ts';
import { DRIFT_SLOW_KMH, VERY_SLOW_KMH, newQuirk } from './trafficQuirk.ts';

// km/h a cruising car does on the whole (ai/trafficSpawn.ts cruise: 90-110)
const CRUISE_KMH = 100;

/** A driver: cruising, a quicker one, a speeder, the police. */
export type Kind = 'cruise' | 'fast' | 'speeder' | 'police' | 'rig' | 'drift' | 'wobble'
  | 'tower';

/**
 * The driver a car joining the road is: now and then the police, either way
 * (ai/trafficPolice.ts policeShare); the other way's every other one cruise, or with ?bothways
 * be any of ours.
 * @param ctx the traffic
 * @param dir its way (+1 yours)
 * @returns its kind
 */
export function dealKind(ctx: TrafficCtx, dir: number): Kind {
  if (ctx.rnd() < policeShare(ctx)) return 'police';
  // (now and then a lorry, either way - ai/trafficRig.ts)
  if (ctx.rnd() < rigShare(ctx)) return 'rig';
  if (dir < 0 && !FIX.bothways) return 'cruise';
  // (none coming at you on a road with no central reservation)
  if ((dir > 0 || geo(ctx).median != null) && ctx.rnd() < SPEEDER_SHARE) return 'speeder';
  const { driftShare, wobbleShare } = ctx.style.driving;
  if (ctx.rnd() < ctx.style.driving.fastShare) return 'fast';
  // (the odd drivers: no dice rolled for a style without them, so today's rolls are kept)
  if (driftShare > 0 && ctx.rnd() < driftShare) return 'drift';
  if (wobbleShare > 0 && ctx.rnd() < wobbleShare) return 'wobble';
  // (a pickup, van or 4x4 with a trailer: no dice rolled with the switch off)
  const towShare = towShareOf(ctx);
  if (towShare > 0 && ctx.rnd() < towShare) return 'tower';
  return 'cruise';
}

/**
 * A kind's speed on the whole, m/s.
 * @param ctx the traffic
 * @param kind the driver
 * @returns m/s
 */
export function kindSpeed(ctx: TrafficCtx, kind: Kind): number {
  if (kind === 'rig') return RIG_SPEED;
  if (kind === 'tower') return TOW_SPEED_KMH / 3.6;
  const [low, high] = kind === 'speeder' ? SPEEDER_KMH : kind === 'fast' ? ctx.style.driving.fastKmh
    : [CRUISE_KMH, CRUISE_KMH];
  return (low + high) / 2 / 3.6;
}

/**
 * The drunk drivers' levels without the asleep.
 * @param ctx the traffic
 * @returns the shares slight, very, asleep
 */
function awakeOnly(ctx: TrafficCtx): [number, number, number] {
  const [slight, very] = ctx.style.driving.drunkMix;
  return [slight, very, 0];
}

/**
 * A car just placed made its kind: a quicker driver's cruise raised to the style's fastKmh and
 * put moving at
 * it; a speeder's racing driver; a police car (cruising); a cruising car as it is.
 * @param ctx the traffic
 * @param slot the car
 * @param kind the driver
 */
export function applyKind(ctx: TrafficCtx, slot: TrafficCar, kind: Kind) {
  // (the other way's drunk drivers with no central reservation: none asleep, coming at you)
  const isFacing = (slot.dir ?? 1) < 0 && geo(ctx).median == null;
  if (kind === 'speeder') makeSpeeder(ctx, slot);
  else if (kind === 'rig') makeRig(ctx, slot);
  else if (kind === 'tower') makeTower(ctx, slot);
  else if (kind === 'police') makePolice(ctx, slot);
  else if (kind === 'drift' || kind === 'wobble') {
    slot.quirk = newQuirk(ctx.rnd, kind, isFacing ? awakeOnly(ctx) : ctx.style.driving.drunkMix);
    if (kind === 'drift') {
      slot.vWant -= (slot.quirk.level === 'very' ? VERY_SLOW_KMH : DRIFT_SLOW_KMH) / 3.6;
    }
    setSpeed(slot, slot.vWant);
  } else if (kind === 'fast') {
    const { fastKmh } = ctx.style.driving;
    slot.vWant = Math.max(slot.vWant, (fastKmh[0] + ctx.rnd() * (fastKmh[1] - fastKmh[0]))
      / 3.6);
    slot.quick = true;
    setSpeed(slot, slot.vWant);
  }
}
