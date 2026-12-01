// ai/driverJoker.ts: the circuit driver's joker tactics: who threatens, whether to take the
// joker this lap, and the approach to the switch point. Functions take the driver context.
import { GRAVITY } from "../cars.ts";
import { K_BRAKE, carGrip, profileOf } from "./line.ts";
import type { AiCar, DriveCtx, JokerCtx } from "./types.ts";
import type { Drv, AiPath } from "./driverCtx.ts";

// THE SPREAD of a planned lap (the joker's, the pit stop's with ?pittiming): the share of drivers
// by the end of each band - rarely the first (the field packed), most in the middle
const PLAN_SPREAD = [0.12, 0.35, 0.6, 0.82, 1.0];

/**
 * A lap drawn from PLAN_SPREAD from `first` to `last`, spread on within each band too (the joker's
 * laps 1 to 5: each band its own lap).
 * @param roll a random 0..1
 * @param first the first lap it may be
 * @param last the last
 * @returns the lap
 */
export function spreadLap(roll: number, first: number, last: number): number {
  let band = PLAN_SPREAD.findIndex((upTo) => roll < upTo);
  if (band < 0) band = PLAN_SPREAD.length - 1;
  // (where in its band the roll lies spreads it on over the band's laps: a long race's every lap)
  const from = band ? PLAN_SPREAD[band - 1] : 0;
  const within = (roll - from) / (PLAN_SPREAD[band] - from);
  const share = (band + Math.min(0.999, Math.max(0, within))) / PLAN_SPREAD.length;
  return first + Math.floor(share * (last - first + 1));
}

/**
 * TACTICS: a car close ahead (stuck behind it) / a rival close behind that has taken it already
 * (the joker; ?pittiming: its stop).
 * @param drv the driver
 * @param ctx what it reads (self, the cars)
 * @param taken whether a car has taken it (the joker by default)
 * @returns stuck behind one, and one to cover
 */
export function jokerThreats(drv: Drv, ctx: JokerCtx,
  taken = (other: AiCar) => (other._jokers || 0) > 0) {
  const selfCar = ctx.self; let ahead = false, coverIt = false;
  for (const other of ctx.cars || []) {
    const dx = other.x - selfCar.x, dy = other.y - selfCar.y, along = dx * Math.cos(
        selfCar.heading) + dy * Math.sin(selfCar.heading), gap = Math.hypot(dx, dy);
    if (along > 0 && gap < 30) ahead = true;
    if (along < 0 && gap < 25 && taken(other)) coverIt = true;
  }
  return { ahead, coverIt };
}

/** Decides, once per lap, whether this lap is the joker lap. */
export function decideJoker(drv: Drv, ctx: JokerCtx, lap: number, laps: number) {
  const { traits, rnd, branches, state } = drv;
  state.jDecLap = lap;
  if (!branches.joker || state.jokers > 0) { state.jWant = false; return; }
  // last chance (a low-skill driver may simply forget: +30 s)
  if (lap >= laps) {
    state.jWant = !state.jForget;
    return;
  }
  if (lap === state.jPlan) { state.jWant = true; return; }
  // TACTICS: stuck behind someone -> "jump" them with the joker (more likely the more
  // aggressive); a rival right behind who has
  // already jokered -> cover them now before they gain the clean air (more likely the more
  // defensive)
  const { ahead, coverIt } = jokerThreats(drv, ctx);
  state.jWant = (ahead && rnd() < 0.2 + 0.5 * traits.aggression) || (
      coverIt && rnd() < 0.2 + 0.5 * traits.defence);
}

/** Decides the joker once per lap, takes it at the switch point; returns the speed cap. */
export function jokerStep(drv: Drv, car: AiCar, ctx: DriveCtx, path: AiPath, nearIdx: number,
    lap: number, laps: number) {
  const { line, main, branches, count, state } = drv;
  const spec = car.spec;
  let jCap = Infinity;
  if (branches.joker && path === main) {
    const dSw = (((branches.joker.switchI! - nearIdx) % count) + count) % count * line.sp;
    if (dSw < 220 && state.jDecLap !== lap) decideJoker(drv, { ...ctx, self: car }, lap, laps);
    if (state.jWant) {
      const jokerSpeed = profileOf(branches.joker, spec, main)[0],
          brakeDecel = K_BRAKE * carGrip(spec).brakeG * GRAVITY * 0.8;
      jCap = Math.sqrt(jokerSpeed * jokerSpeed + 2 * brakeDecel * dSw);
      if (dSw <= 3) {
        state.path = branches.joker;
        state.i = 0;
        state.jokers++;
        state.jWant = false;
      }
    }
  }
  return jCap;
}
