// game/flypath.ts - THE STORY FLY'S PATH over a level (game/hubscene.ts, game/flyfields.ts): how
// the zoom goes between a view and the peak, and the metres the camera travels while it lands.

// steps the landing's travel is summed over (the camera must arrive exactly on the held view)
export const TRAVEL_STEPS = 240;

/** @returns a share 0..1 eased in and out */
export const smooth = (share: number): number => {
  const clamped = Math.max(0, Math.min(1, share));
  return clamped * clamped * (3 - 2 * clamped);
};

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
    const speed = cruise * (1 - landing) * (1 - landing);
    table.push(table[index - 1] + speed * (step / 1000) / ppmAt(landing));
  }
  return table;
}
