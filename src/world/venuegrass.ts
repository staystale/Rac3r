// world/venuegrass.ts - A VENUE'S LOOSE GROUND AND PARKED CARS (?grassovals): the grass track's own
// base and patches on a venue's lap (world/levels/grass-track.ts randomiseGrassTrack, reused as it
// is: every corner dirt, every straight short grass, small random patches over the racing
// surface), and real roster cars standing on the ground (Level.bays with a carId).
import { randomiseGrassTrack } from "./levels/grass-track.ts";
import type { Bay } from "./bays.ts";
import type { Level, Patch, Point, Subtrack } from "./types.ts";
import type { VenueSpec } from "./venue.ts";

/**
 * The fields a venue adds to its level for its grass base and its parked cars.
 * @param spec the venue
 * @param sub the race road
 * @param mown the patches the scenery laid (a pitch's mowing), kept with the random ones
 * @returns the level's patches and randomise (a grass base), its bays (parked cars), or nothing
 */
export function looseGroundFields(spec: VenueSpec, sub: Subtrack,
  mown: Patch[]): Partial<Level> {
  const out: Partial<Level> = {};
  if (spec.grassBase) {
    // one list the level and its re-roll share: the mowing, then this load's random patches
    const patches: Patch[] = [];
    const reroll = (): void => {
      const rolled: Patch[] = [];
      randomiseGrassTrack(sub, sub.sectors, rolled);
      patches.length = 0;
      patches.push(...mown, ...rolled);
    };
    reroll();
    out.patches = patches;
    out.randomise = reroll;
  }
  if (spec.parked) out.bays = spec.parked.map((entry): Bay => parkedBay(entry));
  return out;
}

/**
 * One parked car's bay: a car-sized rectangle at its place, nose along rot.
 * @param entry the car (game m)
 * @param entry.at where it stands
 * @param entry.rot which way its nose points, radians
 * @param entry.car the roster car's id
 * @param entry.paint its paint, when not the roster's own
 * @returns the bay
 */
function parkedBay(entry: { at: Point; rot: number; car: string; paint?: string }): Bay {
  return { x: entry.at[0], y: entry.at[1], heading: entry.rot, len: 4.6, wid: 2,
    kind: 'forward', lot: 'paddock', carId: entry.car,
    ...(entry.paint ? { carPaint: entry.paint } : {}) };
}
