// ai/openCare.ts - ?opencare (owner 12-30: the first corner "a bit of a disaster"): from the grid
// to corner 3's exit at most, a driver is more careful the more cars are round it, and fades back
// to full pace as the crowd thins or corner 3 is behind (no step). The care gives: (1) PACE, a
// small cut of the target speed (corners lower, the braking earlier) for every rank; (2) ROOM, more
// gap behind and room beside (firstcorner.ts backOf), and the gap test of an attack (laneFree)
// through the whole window, a dirty driver accepting a smaller gap; (3) TOUCH REACTION: a clean
// driver in contact with or about to rub another car lifts briefly and steers away from it for a
// moment, never into a car on its other side and never past the edge (the traffic step clamps the
// target), a dirty driver holds its line and keeps the throttle; (4) a car ahead stopped or sliding
// is seen earlier (awareness) and the free side taken, a lift if there is none. Dial OC_PARTS: 1
// pace, 2 room and gaps, 4 touch, 8 hazard (all by default). Drivers differ by firstcorner.ts
// ownOf.
import { debugValue } from '../core/debug.ts';
import { FIX } from '../core/fixes.ts';
import { lateralOf } from './rejoin.ts';
import { windowOf, packOf, ownOf } from './firstcorner.ts';
import { nearestIdx } from './line.ts';
import { coldFactor } from './coldPlan.ts';
import type { Drv } from './driverCtx.ts';
import type { AiCar } from './types.ts';

// the opening's care follows the pack: it rises over CARE_RISE_S, falls CARE_FALL_PER_S a second,
// and fades over FADE_M before corner 3's exit; the window's longest, m
const CARE_RISE_S = 0.5, CARE_FALL_PER_S = 0.25, FADE_M = 150, LONGEST_M = 900;
// the cut of the target speed at full care, and the care's room: the backing off it gives
// (firstcorner backOf) and the awareness
const PACE_CUT = 0.04, BACK_BASE = 0.6, BACK_SKILL = 0.3, AWARE_SHARE = 0.8;
// TOUCH: the clearance (m) under which two cars count as touching, the share of a driver's
// aggression at which a driver is dirty (no reaction) and at which it is clean, the steer-away m,
// the lift and how long each lasts (s)
const TOUCH_CLEAR_M = 0.15, DIRTY_FROM = 0.85, CLEAN_SPAN = 0.5;
const AWAY_M = 0.5, AWAY_S = 0.7, LIFT = 0.06, LIFT_S = 0.4, OTHER_SIDE_M = 4;
// HAZARD: a car ahead nearly stopped (m/s) or sliding (rad) seen within this m + seconds of speed;
// the room to clear it and the lift when no side has it
const STOPPED_V = 3, SLID_RAD = 1, SEE_M = 18, SEE_S = 1.6, CLEAR_M = 2.4, NO_SIDE_LIFT = 0.85;

/** What the care adds this think: the lateral target (m) and the speed factor. */
export interface Extra { lat: number; vMul: number }
const NONE: Extra = { lat: 0, vMul: 1 };
const parts = (): number => (debugValue('OC_PARTS') as number | undefined) ?? 15;

/**
 * Where the care's window ends: corner 3's exit counted from the pole slot (same for all cars).
 * @param drv the driver (its state keeps it)
 * @returns the pole slot's path index and the metres to corner 3's exit
 */
function windowFromPole(drv: Drv): { start: number; three: number } {
  const { state, level, line } = drv;
  if (!state.ocOpen) {
    const start = nearestIdx(line.pts, level.spawn.x, level.spawn.y);
    state.ocOpen = { start, three: Math.min(windowOf(drv, start).threeEnd, LONGEST_M) };
  }
  return state.ocOpen;
}

/**
 * The care now: the pack round the car, rising fast and falling slowly, faded out before corner 3's
 * exit; sets the window flag, the backing off and the awareness the traffic reads.
 * @param drv the driver
 * @param car my car
 * @param others the other cars
 * @param dt the step, s
 * @returns 0..1
 */
function careNow(drv: Drv, car: AiCar, others: AiCar[], dt: number): number {
  const { state, line, traits } = drv;
  const open = windowFromPole(drv), size = line.n;
  // (what it does today: the place is wrapped to plus or minus half a lap, so where corner 3's exit is
  // half a lap or more from the pole slot - 38 of 91 levels with a lap - the window never ends and the
  // care lasts all race. Kept on purpose: ending it was measured (Croughed Club, 10 paired seeds, dry
  // and wet, ranks 2 and 4): no lap time gained, about 48 s more off the road in all)
  const gone = (((state.i! - open.start + size + size / 2) % size) - size / 2) * line.sp;
  if (gone >= open.three) {
    state.ocEnd = true;
    state.ocOn = false;
    state.ocCare = 0;
    state.ocBack = 0;
    state.ocAware = 0;
    return 0;
  }
  state.ocOn = true;
  const pack = packOf(car, others), held = state.ocCare ?? 0;
  state.ocCare = held + Math.max(-CARE_FALL_PER_S * dt, Math.min(dt / CARE_RISE_S, pack - held));
  const fade = Math.max(0, Math.min(1, (open.three - gone) / FADE_M));
  const care = state.ocCare * fade * ownOf(traits);
  const skill = Math.max(0, Math.min(1, traits.skill));
  state.ocBack = parts() & 2 ? Math.min(1, care * (BACK_BASE + BACK_SKILL * skill)) : 0;
  state.ocAware = parts() & 2 ? care * AWARE_SHARE : 0;
  return care;
}

/**
 * The cars touching or about to rub me, and the cars beside me on each side.
 * @param car my car
 * @param others the other cars
 * @returns the side of the touching car (+ left, 0 none) and whether a car is beside on each side
 */
function touchScan(car: AiCar, others: AiCar[]): { side: number; left: boolean; right: boolean } {
  const cosH = Math.cos(car.heading), sinH = Math.sin(car.heading);
  let side = 0, left = false, right = false;
  for (const other of others) {
    if (other === car) continue;
    const dx = other.x - car.x, dy = other.y - car.y;
    const fwd = dx * cosH + dy * sinH, across = -dx * sinH + dy * cosH;
    const halfLen = (car.spec.len + other.spec.len) / 2;
    const halfWid = (car.spec.wid + other.spec.wid) / 2;
    if (Math.abs(fwd) < halfLen + TOUCH_CLEAR_M && Math.abs(across) < halfWid + TOUCH_CLEAR_M) {
      side = Math.sign(across) || 1;
    }
    if (Math.abs(fwd) < halfLen + 2 && Math.abs(across) < OTHER_SIDE_M) {
      if (across > 0) left = true;
      else right = true;
    }
  }
  return { side, left, right };
}

/**
 * The touch reaction: a clean driver lifts and steers away from the car it touches or is about to
 * rub, for a moment; a dirty one holds.
 * @param drv the driver
 * @param car my car
 * @param others the other cars
 * @returns the extra lateral (m) and the speed factor
 */
function touchStep(drv: Drv, car: AiCar, others: AiCar[]): Extra {
  const { state, traits } = drv;
  const clean = Math.max(0, Math.min(1, (DIRTY_FROM - traits.aggression) / CLEAN_SPAN));
  if (clean <= 0) return NONE;
  const scan = touchScan(car, others);
  if (scan.side) {
    // (a car on the side I would move to: no room to move over, the lift only)
    state.ocTouchT = state.t;
    state.ocSide = (scan.side > 0 ? scan.right : scan.left) ? 0 : scan.side;
  }
  const age = state.t - (state.ocTouchT ?? -9);
  if (age >= AWAY_S) return NONE;
  const lat = -(state.ocSide ?? 0) * AWAY_M * clean * (1 - age / AWAY_S);
  return { lat, vMul: age < LIFT_S ? 1 - LIFT * clean : 1 };
}

/**
 * A car ahead stopped or sliding: take the side with room, lift when neither has it.
 * @param drv the driver
 * @param car my car
 * @param others the other cars
 * @param speed my speed, m/s
 * @param nearIdx my place on the line
 * @returns the extra lateral (m) and the speed factor
 */
function hazardStep(drv: Drv, car: AiCar, others: AiCar[], speed: number, nearIdx: number): Extra {
  const cosH = Math.cos(car.heading), sinH = Math.sin(car.heading), reach = SEE_M + SEE_S * speed;
  for (const other of others) {
    if (other === car) continue;
    const dx = other.x - car.x, dy = other.y - car.y;
    const fwd = dx * cosH + dy * sinH, across = -dx * sinH + dy * cosH;
    if (fwd < 4 || fwd > reach || Math.abs(across) > 5) continue;
    const speedThere = Math.hypot(other.vx, other.vy);
    let slide = Math.abs(Math.atan2(other.vy, other.vx) - other.heading);
    slide = Math.min(slide, 2 * Math.PI - slide);
    const stopped = speedThere < STOPPED_V && drv.state.t > 3;
    if (!(stopped || (speedThere > 4 && slide > SLID_RAD))) continue;
    const away = across >= 0 ? -1 : 1, need = Math.max(0, CLEAR_M - Math.abs(across));
    const mine = drv.main.pts[nearIdx].off! + lateralOf(car, drv.state.path, nearIdx);
    const room = drv.line.hw - 1.2 - away * mine;
    if (room >= need) return { lat: away * need * (1 - fwd / reach), vMul: 1 };
    return { lat: 0, vMul: NO_SIDE_LIFT };
  }
  return NONE;
}

/**
 * What ?opencare and ?coldplan add to this think.
 * @param drv the driver
 * @param car my car
 * @param others the other cars
 * @param nearIdx my place on the line
 * @param speed my speed, m/s
 * @param dt the step, s
 * @returns the extra lateral target (m, added with the quick line's) and the speed factor
 */
export function carefulStep(drv: Drv, car: AiCar, others: AiCar[], nearIdx: number, speed: number,
  dt: number): Extra {
  const cold = coldFactor(drv.traits, car);
  if (!FIX.opencare || !FIX.firstcorner || drv.state.ocEnd || drv.state.i === null
    || drv.state.path !== drv.main) return cold === 1 ? NONE : { lat: 0, vMul: cold };
  const care = careNow(drv, car, others, dt);
  if (!drv.state.ocOn) return cold === 1 ? NONE : { lat: 0, vMul: cold };
  let lat = 0, vMul = cold * (parts() & 1 ? 1 - PACE_CUT * care : 1);
  if (parts() & 4) {
    const touch = touchStep(drv, car, others);
    lat += touch.lat;
    vMul *= touch.vMul;
  }
  if (parts() & 8) {
    const hazard = hazardStep(drv, car, others, speed, nearIdx);
    lat += hazard.lat;
    vMul *= hazard.vMul;
  }
  return { lat, vMul };
}
