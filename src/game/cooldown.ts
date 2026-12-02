// game/cooldown.ts - THE AI'S COOL-DOWN LAP (owner 11-23: yes): an AI car that has taken
// its flag no longer races on at full pace while you finish - it cruises at COOL_MS, so it does
// not run its tank dry or strand itself in a jam
// (MEASURED, wA111: finished AI racing on at race pace ran dry on their lap after the flag while
// the race waited for you). It still drives its line and avoids the cars still racing; they pass
// it as the slower car it is.
import { game } from './state.ts';
import type { AiEntry } from './state.ts';

// m/s: the cool-down's cruise (~72 km/h)
const COOL_MS = 20;
// THE NORMAL DRIVER, SLOWER (owner: "They should just follow their normal behaviour, just
// slower"; MEASURED, tools/scratch/_cooltrace.mjs, Knobhill RX: the held throttle it replaced
// crawled cars out of the slow corners at 28-34 km/h with their plan at 86-113, the car behind
// closing to 6 m, and surged at the cruise as the throttle cut in and out): the NORMAL driver -
// its line, its pedals, its racecraft - with only a speed cap (the driver's own vMax, as the
// traffic's speeders), easing from its speed at the flag down to COOL_MS at COOL_EASE m/s per s
// so it does not brake hard in front of the cars still racing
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
 * The speed cap a finished AI car drives its normal driver to, easing from its
 * speed at the flag down to the cruise; none before its flag.
 * @param entry the AI entry (its coolFrom is written at the flag)
 * @returns m/s, or undefined for none
 */
export function coolCap(entry: AiEntry): number | undefined {
  if (!hasFinished(entry)) return undefined;
  const car = entry.car, now = game.flow?.t ?? 0;
  const from = entry.coolFrom ??= { speed: Math.hypot(car.vx, car.vy), t: now };
  return Math.max(COOL_MS, from.speed - COOL_EASE * (now - from.t));
}
