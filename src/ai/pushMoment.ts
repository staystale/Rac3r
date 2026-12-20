// ai/pushMoment.ts - PUSH MOMENTS (?wideline; owner 12-20: "an aggression choice sort of push"). A
// driver may, at a corner, choose to push: carry a few percent more speed through it than its plan
// (a late brake and a faster bend, the plan's own braking followed to the higher speed). The draw
// is once a corner ~45 m out, like the mistakes', and is the driver's skill share x its aggression
// (the weak and the gentle seldom push); it is a smaller thing than a 'late' mistake, not an error.
// Never in the wet or snow, with the felt grip low, with a car close ahead, or in a mistake.
import { WEATHER } from "../world/weather.ts";
import { FIX } from "../core/fixes.ts";
import { debugValue } from "../core/debug.ts";
import type { Drv, AiPath } from "./driverCtx.ts";
import type { AiCar } from "./types.ts";

// the chance of a push at a corner for skill share 1 and aggression 1, and the speed it adds (the
// most, a draw takes 0.5 .. 1 of it); the felt grip under which it holds back; m ahead a car blocks
const PUSH_CHANCE = 0.5, PUSH_GAIN = 0.05, PUSH_FELT = 0.95, CAR_AHEAD_M = 25, CAR_SIDE_M = 4;

/** A repeatable draw 0..1 from the driver's seed, the corner and its lap. */
function draw(seed: number, corner: number, lap: number, salt: number): number {
  let hash = (seed * 2654435761 + corner * 40503 + lap * 9973 + salt * 7919) >>> 0;
  hash = Math.imul(hash ^ (hash >>> 15), 2246822519) >>> 0;
  hash = Math.imul(hash ^ (hash >>> 13), 3266489917) >>> 0;
  return ((hash ^ (hash >>> 16)) >>> 0) / 4294967296;
}

/** Whether a car is close ahead of this one in its way. */
function carAhead(car: AiCar, others: AiCar[]): boolean {
  const cos = Math.cos(car.heading), sin = Math.sin(car.heading);
  return others.some((other) => {
    const dx = other.x - car.x, dy = other.y - car.y, ahead = dx * cos + dy * sin;
    return ahead > 0 && ahead < CAR_AHEAD_M && Math.abs(-dx * sin + dy * cos) < CAR_SIDE_M;
  });
}

/** The push of the corner ahead, drawn once a corner: the speed it adds (0 for none). */
function pushDrawn(drv: Drv, chance: number, corner: number): number {
  const { traits, state } = drv;
  const odds = chance * (traits.brakeShare ?? 0) * traits.aggression;
  if (draw(traits.seed, corner, state.lap, 1) >= odds) return 0;
  return ((debugValue("WPUSHK") as number | undefined) ?? PUSH_GAIN)
    * (0.5 + 0.5 * draw(traits.seed, corner, state.lap, 2));
}

/** Whether this step holds the push back: a mistake, wet, a low felt grip, a car ahead. */
function pushHeld(drv: Drv, car: AiCar, others: AiCar[]): boolean {
  const { state } = drv;
  return !!state.mist || WEATHER.wetness > 0 || WEATHER.snow > 0
    || (state.feltGrip ?? 1) < PUSH_FELT || carAhead(car, others);
}

/**
 * The speed factor of the push in this step (1 for none): drawn per corner, held through it.
 * Only with ?wideline, on the racing line of a circuit or stage.
 * @param drv the driver
 * @param car the car
 * @param path the path it is on
 * @param nearIdx its place on it
 * @param ctx the drive context (cars)
 * @returns the factor on the target speed
 */
export function pushMomentStep(drv: Drv, car: AiCar, path: AiPath, nearIdx: number,
  ctx: { cars?: AiCar[] }): number {
  const { line, main, count, state } = drv;
  const chance = (debugValue("WPUSH") as number | undefined) ?? PUSH_CHANCE;
  if (!FIX.wideline || !chance || path !== main || !path.closed) return 1;
  const ahead = line.cid[(nearIdx + Math.round(45 / line.sp)) % count];
  if (ahead >= 0 && ahead !== state.pushCorner) {
    state.pushCorner = ahead;
    state.pushGain = pushDrawn(drv, chance, ahead);
  }
  if (!state.pushGain) return 1;
  // (through it: the push ends once the car has been in the corner and is out of it)
  if (line.cid[nearIdx] === state.pushCorner) state.pushInside = true;
  else if (state.pushInside) { state.pushGain = 0; state.pushInside = false; return 1; }
  return pushHeld(drv, car, ctx.cars ?? []) ? 1 : 1 + state.pushGain;
}
