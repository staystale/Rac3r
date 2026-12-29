// ai/clearLine.ts - ?linkedbends: THE QUICK LINE ON CLEAR ROAD, THE PACK LINE IN A PACK (12-29).
// A driver above AMATEUR has two lines through the level: the PACK line (the one every driver has
// today) and the QUICK line (ai/linkedLine.ts, by rank). Alone on the road it takes the quick
// line; with a car alongside, within PACK_AHEAD_S ahead or PACK_BEHIND_S behind it keeps to the
// pack line, which the others on it expect. The blend (0 pack .. 1 quick) moves only on the
// straights, never in a corner, and not at all from the grid to the exit of corner 2. The speed
// is always the plan of the line being driven (the lower of the two while blending).
import { debugValue } from '../core/debug.ts';
import { windowOf } from './firstcorner.ts';
import { planBrakeOf, profileOf } from './line.ts';
import type { Drv } from './driverCtx.ts';
import type { AiCar, RacingLine } from './types.ts';

// s of gap that count as a pack: a car ahead within, behind within; m a car is alongside (along),
// and across the road m a car still counts
const PACK_AHEAD_S = 1.5, PACK_BEHIND_S = 0.7, ALONGSIDE_M = 6, ACROSS_M = 5;
// s of clear road for the clear value to rise 0 to 1, and s for it to fall 1 to 0
const RISE_S = 1.5, FALL_S = 0.2;
// the blend's rate toward the clear value, a second: up (a gentle move over) and down
const BLEND_UP = 0.4, BLEND_DOWN = 1;
// the slowest speed the gaps are counted at, m/s; the opening's longest, m
const MIN_SPEED = 8, OPENING_MAX_M = 700;

/** What the quick line adds this think: lateral m, the line the bends are read on, the plan. */
export interface QuickView { lat: number; view: RacingLine | null; prof: Float64Array }

/**
 * Whether a car is close enough to hold me on the pack line.
 * @param car my car
 * @param speed my speed, m/s
 * @param others the other cars
 * @returns true when one is
 */
function isPacked(car: AiCar, speed: number, others: AiCar[]): boolean {
  const cosH = Math.cos(car.heading), sinH = Math.sin(car.heading);
  const pace = Math.max(MIN_SPEED, speed);
  for (const other of others) {
    if (other === car) continue;
    const dx = other.x - car.x, dy = other.y - car.y;
    const fwd = dx * cosH + dy * sinH, across = -dx * sinH + dy * cosH;
    if (Math.abs(across) > ACROSS_M) continue;
    if (Math.abs(fwd) < ALONGSIDE_M) return true;
    if (fwd > 0 ? fwd < PACK_AHEAD_S * pace : -fwd < PACK_BEHIND_S * pace) return true;
  }
  return false;
}

/**
 * Whether the opening still holds every driver on the pack line: from the grid to the exit of
 * corner 2.
 * @param drv the driver
 * @returns true until it has passed
 */
function inOpening(drv: Drv): boolean {
  const { state, line } = drv;
  if (state.qDone) return false;
  state.qFirst ??= state.i!;
  state.qWin ??= windowOf(drv, state.qFirst);
  const travelled = ((state.i! - state.qFirst + line.n) % line.n) * line.sp;
  if (travelled >= state.qWin.twoEnd || travelled > OPENING_MAX_M) state.qDone = true;
  return !state.qDone;
}

/**
 * The quick line's part in this think: the clear value, the blend and what they ask of the
 * lateral target and the plan.
 * @param drv the driver (drv.quick: its quick line, or none)
 * @param car my car
 * @param others the other cars
 * @param nearIdx my place on the line
 * @param speed my speed, m/s
 * @param dt the step, s
 * @param packPlan the pack line's speed plan
 * @returns the lateral target to add (m), the line to read the bends on and the plan
 */
export function quickStep(drv: Drv, car: AiCar, others: AiCar[], nearIdx: number, speed: number,
  dt: number, packPlan: Float64Array): QuickView {
  const none: QuickView = { lat: 0, view: null, prof: packPlan };
  const { quick, main, state, traits } = drv;
  // (tool dial LB_BLEND0: the quick line never taken, to prove the rest changes nothing)
  if (!quick || state.path !== main || debugValue('LB_BLEND0')) {
    state.qw = 0;
    return none;
  }
  if (inOpening(drv)) {
    state.qClear = 0;
    state.qw = 0;
    return none;
  }
  const clear = state.qClear ?? 0;
  state.qClear = isPacked(car, speed, others) ? Math.max(0, clear - dt / FALL_S)
    : Math.min(1, clear + dt / RISE_S);
  const blend = state.qw ?? 0;
  // (only on a straight: the pack line's corner windows are the corners)
  if (main.cid[nearIdx] < 0) {
    const rate = state.qClear > blend ? BLEND_UP : BLEND_DOWN;
    state.qw = blend + Math.max(-rate * dt, Math.min(rate * dt, state.qClear - blend));
  }
  const weight = state.qw ?? 0;
  if (weight <= 0) return none;
  const lat = weight * (quick.pts[nearIdx].off! - main.pts[nearIdx].off!) * traits.lineQ;
  return { lat, view: weight >= 0.5 ? quick : null, prof: quickPlan(drv, car.spec, packPlan) };
}

/**
 * The line and place the steering reads: on the quick line it steers along ITS heading, to the
 * same place across the road seen from that line.
 * @param view the quick line when it is driven, else null
 * @param path the pack line (the driver's path)
 * @param nearIdx my place on it
 * @param lineOff the pack line's offset here, m
 * @param latT the lateral target on the pack line, m
 * @returns the path, its offset and the target on it
 */
export function quickSteer<P>(view: RacingLine | null, path: P, nearIdx: number, lineOff: number,
  latT: number): { path: P | RacingLine; lineOff: number; latT: number } {
  if (!view) return { path, lineOff, latT };
  const viewOff = view.pts[nearIdx].off!;
  return { path: view, lineOff: viewOff, latT: latT + lineOff - viewOff };
}

/**
 * The line the plan's bends are read on: the quick line when driven, else the driver's own.
 * @param view the quick line or null
 * @param main the driver's line
 * @param path the driver's path
 * @returns the line and the path
 */
export const planPair = <P>(view: RacingLine | null, main: RacingLine, path: P) => (
  (view ? [view, view] : [main, path]) as [RacingLine, P | RacingLine]);

// the lower of two plans, made once for the pair
const LOWER = new WeakMap<Float64Array, { other: Float64Array; lower: Float64Array }>();

/**
 * The speed plan for the blend: the pack line's, the quick line's, or the lower of the two.
 * @param drv the driver
 * @param spec the car's spec
 * @param packPlan the pack line's plan
 * @returns the plan
 */
export function quickPlan(drv: Drv, spec: AiCar['spec'], packPlan: Float64Array): Float64Array {
  const { quick, traits, main, state } = drv, weight = state.qw ?? 0;
  if (!quick || weight <= 0) return packPlan;
  const quickPlanned = profileOf(quick, spec, main, planBrakeOf(quick, traits), traits.paceK,
    traits.tipShare);
  if (weight >= 1) return quickPlanned;
  const known = LOWER.get(packPlan);
  if (known && known.other === quickPlanned) return known.lower;
  const lower = new Float64Array(packPlan.length);
  for (let i = 0; i < lower.length; i++) lower[i] = Math.min(packPlan[i], quickPlanned[i]);
  LOWER.set(packPlan, { other: quickPlanned, lower });
  return lower;
}
