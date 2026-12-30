// ai/coldPlan.ts - ?coldplan (owner 12-30): the corner and braking plan counts the grip the tyres
// have NOW. The plan's grip is the car's measured warm grip; on cold tyres (vehicle.ts tyreGrip:
// 0.86 at ambient, 0.97 at the warm temperature, 1 in the peak band, falling above it) a driver
// planning for the full grip arrives too fast. The target speed is scaled by the square root of the
// tyre grip (a corner's speed goes as sqrt(grip), a braking distance as 1 / grip), applied to the
// FINAL target so the corner gain and the felt grip neither cancel nor count it twice; at the peak
// band the factor is 1, so a warm lap is unchanged. Each driver judges its own tyres with an error
// of its own: a better driver is nearer right (small spread), a worse one wider and more often too
// optimistic; nobody ignores the cold completely.
import { FIX } from '../core/fixes.ts';
import { tyreGrip } from '../vehicle.ts';
import type { AiCar, Traits } from './types.ts';

// the spread of a driver's judgement of its grip: a share of the grip, best driver / weakest, and
// the share of that spread by which the mean error leans optimistic (too fast)
const SPREAD_BEST = 0.02, SPREAD_WEAK = 0.12, OPTIMISM = 0.6;
// the lowest grip a driver counts
const GRIP_FLOOR = 0.5;

/**
 * The factor on the target speed for the tyres' grip now (1 with the switch off or warm tyres).
 * @param traits the driver's traits (skill, seed)
 * @param car the car (its tyre temperatures and spec)
 * @returns 0.7..1
 */
export function coldFactor(traits: Traits, car: AiCar): number {
  const temps = (car as { tyreT?: number[] }).tyreT;
  if (!FIX.coldplan || !temps || !temps.length) return 1;
  const grip = tyreGrip(temps.reduce((sum, one) => sum + one, 0) / temps.length, car.spec as never);
  if (grip >= 0.999) return 1;
  const skill = Math.max(0, Math.min(1, traits.skill));
  const spread = SPREAD_WEAK + (SPREAD_BEST - SPREAD_WEAK) * skill;
  const mixed = Math.sin((traits.seed || 1) * 12.9898 + 7.13) * 43758.5453;
  const draw = mixed - Math.floor(mixed);
  const judged = Math.min(1, grip * (1 + spread * (2 * draw - 1 + OPTIMISM)));
  return Math.sqrt(Math.max(GRIP_FLOOR, judged));
}
