// world/wearstep.ts - WHEN THE WEAR CLOCK MOVES. Every body on the ground is stepped each sim step
// (world/wear.ts stepWear); the one wear clock moves once a step however many there are, so the
// ground wears, dries and re-wets at the same pace alone and in a full field. A step is new when a
// body comes round again: no body need be there throughout, and a tool stepping one car works too.

// the bodies stepped since the clock last moved
const STEPPED = new Set<object>();

/**
 * Notes a body being stepped.
 * @param body the body
 * @returns a new step has begun with it: the clock moves on
 */
export function isNewWearStep(body: object): boolean {
  const isNew = !STEPPED.size || STEPPED.has(body);
  if (isNew) STEPPED.clear();
  STEPPED.add(body);
  return isNew;
}

/** Forgets the bodies (the ground is fresh: a restart, another level). */
export const clearWearSteps = (): void => STEPPED.clear();
