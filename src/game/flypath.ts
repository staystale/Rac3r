// game/flypath.ts - THE STORY FLY'S PATH over a level (game/hubscene.ts, game/flyfields.ts): how
// the zoom goes between a view and the peak, and the metres the camera travels while it lands.

import { FIX } from '../core/fixes.ts';

// steps the landing's travel is summed over (the camera must arrive exactly on the held view)
export const TRAVEL_STEPS = 240;

/** @returns a share 0..1 eased in and out */
export const smooth = (share: number): number => {
  const clamped = Math.max(0, Math.min(1, share));
  return clamped * clamped * (3 - 2 * clamped);
};

/**
 * How far the climb or the landing is done at a share of its time, for the zoom and the view:
 * eased in and out; ?flyworld: its speed eased in and out too, so nothing starts or stops with a
 * jolt.
 * @returns 0..1
 */
export const easeFly = (share: number): number => {
  if (!FIX.flyworld) return smooth(share);
  const clamped = Math.max(0, Math.min(1, share));
  return clamped * clamped * clamped * (clamped * (clamped * 6 - 15) + 10);
};

/**
 * The land's speed on the screen at a share of the climb (of the landing: at 1 less the share), as
 * a share of the cruise. ?flyworld: it meets the cruise and the standstill with no jolt either.
 * @returns 0..1
 */
export const speedShare = (share: number): number => (FIX.flyworld ? smooth(share) : share * share);

/** @returns the zoom a share of the way from a view's own zoom to the peak */
export const zoomBetween = (base: number, peak: number, share: number): number =>
  Math.exp(Math.log(base) + (Math.log(peak) - Math.log(base)) * share);

/**
 * The metres the camera travels from the cruise to the landing: some time at the cruise, then the
 * landing slowing to a stop as the zoom comes down.
 * @param plan the cruise and the landing
 * @param plan.cruise css px / s
 * @param plan.cruiseMs ms at the cruise before the landing starts
 * @param plan.landMs ms the landing takes
 * @param ppmAt css px a metre at a share of the landing
 * @returns cumulative metres at each step of the move (TRAVEL_STEPS + 1 of them)
 */
export function travelMetres(plan: { cruise: number; cruiseMs: number; landMs: number },
  ppmAt: (landing: number) => number): number[] {
  const { cruise, cruiseMs, landMs } = plan;
  const table = [0], step = (cruiseMs + landMs) / TRAVEL_STEPS;
  for (let index = 1; index <= TRAVEL_STEPS; index++) {
    const time = (index - 0.5) * step, landing = Math.max(0, (time - cruiseMs) / landMs);
    const speed = cruise * speedShare(1 - landing);
    table.push(table[index - 1] + speed * (step / 1000) / ppmAt(landing));
  }
  return table;
}
