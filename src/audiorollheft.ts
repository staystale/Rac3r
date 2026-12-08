// audiorollheft.ts - A LORRY'S ROLL SOUNDS HEAVY (?rollsound; owner 12-08, on a rolled lorry and
// trailer: "there wasn't any crash sounds when it rolled over"). The roll's impacts are sized by
// the spin and the speed change, which a heavy body keeps small, so a 30 t rig going over made the
// same small thud and crunch as a hatchback (and its trailer's, a body of its own 10 m back, was
// heard like another car's at a third of the level). The sound side scales a rolling body's impact
// and roll-crunch sizes by its mass, and hears the player's own trailer as the player's. Nothing
// here touches the sim.

// kg: the mass at which nothing is scaled (a car), and the most a body's sizes are multiplied by
const CAR_KG = 1400, HEFT_MAX = 2.4;
// the mass's exponent: 7.5 t (a tractor alone) x2.1, 20 t and over x2.4
const HEFT_POW = 0.45;

/** A body as the roll sounds read it. */
export interface HeftBody { spec?: { mass?: number }; mods?: { mass?: number }; roll?: unknown;
  trailer?: HeftBody | null }

/**
 * How much bigger a rolling body's impacts sound than a car's: its mass over a car's, to a power.
 * A tractor that rolls with its trailer weighs both.
 * @param body the rolling body (a car, a tractor or a trailer)
 * @param withTrailer the trailer that rolls with it, if any
 * @returns 1 (a car or lighter) .. HEFT_MAX
 */
export function rollHeft(body: HeftBody, withTrailer?: HeftBody | null): number {
  const own = (body.spec?.mass ?? CAR_KG) * (body.mods?.mass ?? 1);
  const mass = own + (withTrailer?.spec?.mass ?? 0);
  return Math.max(1, Math.min(HEFT_MAX, (mass / CAR_KG) ** HEFT_POW));
}
