// game/cooldown.ts - THE AI'S COOL-DOWN LAP (owner 11-23: yes): an AI car that has taken
// its flag no longer races on at full pace while you finish - its throttle held to a cruise under
// COOL_MS (braked gently down to it), so it does not run its tank dry or strand itself in a jam
// (MEASURED, wA111: finished AI racing on at race pace ran dry on their lap after the flag while
// the race waited for you). It still drives its line and avoids the cars still racing; they pass
// it as the slower car it is.
import { game } from './state.ts';
import { FIX } from '../core/fixes.ts';
import type { AiEntry } from './state.ts';
import type { CarInput } from '../vehicle.ts';

// m/s: the cool-down's cruise (~72 km/h) and the throttle it is held to; m/s over the cruise it is
// braked at, and how hard
const COOL_MS = 20, COOL_THROTTLE = 0.35, COOL_BRAKE_OVER = 4, COOL_BRAKE = 0.3;
// ?cooldownplain (owner: "They should just follow their normal behaviour, just slower"; MEASURED,
// tools/scratch/_cooltrace.mjs, Knobhill RX: the held throttle crawled cars out of the slow
// corners at 28-34 km/h with their plan at 86-113, the car behind closing to 6 m, and surged at
// the cruise as the throttle cut in and out): the NORMAL driver - its line, its pedals, its
// racecraft - with only a speed cap (the driver's own vMax, as the traffic's speeders), easing
// from its speed at the flag down to COOL_MS at COOL_EASE m/s per s so it does not brake hard
// in front of the cars still racing
const COOL_EASE = 3;

/**
 * Whether an AI car has taken its flag (the race flow's entry finished).
 * @param entry the AI entry
 * @returns it has finished
 */
function hasFinished(entry: AiEntry): boolean {
  const flow = game.flow as { entries?: { car: unknown; finish: number | null }[] } | null;
  const row = flow?.entries?.find((one) => one.car === entry.car);
  return !!row && row.finish != null;
}

/**
 * A finished AI car's controls held to the cool-down's cruise; else its own.
 * @param entry the AI entry (its coolOut is reused)
 * @param want the driver's controls this step
 * @returns the controls to drive with
 */
export function coolDown(entry: AiEntry, want: CarInput): CarInput {
  if (FIX.cooldownplain || !hasFinished(entry)) return want;
  const car = entry.car, speed = Math.hypot(car.vx, car.vy);
  const out = Object.assign(entry.coolOut ??= { steer: 0, throttle: 0, brake: 0, handbrake: 0 },
    want);
  out.throttle = speed > COOL_MS ? 0 : Math.min(want.throttle, COOL_THROTTLE);
  if (speed > COOL_MS + COOL_BRAKE_OVER) out.brake = Math.max(want.brake, COOL_BRAKE);
  return out;
}

/**
 * ?cooldownplain: the speed cap a finished AI car drives its normal driver to, easing from its
 * speed at the flag down to the cruise; none before its flag.
 * @param entry the AI entry (its coolFrom is written at the flag)
 * @returns m/s, or undefined for none
 */
export function coolCap(entry: AiEntry): number | undefined {
  if (!FIX.cooldownplain || !hasFinished(entry)) return undefined;
  const car = entry.car, now = game.flow?.t ?? 0;
  const from = entry.coolFrom ??= { speed: Math.hypot(car.vx, car.vy), t: now };
  return Math.max(COOL_MS, from.speed - COOL_EASE * (now - from.t));
}
