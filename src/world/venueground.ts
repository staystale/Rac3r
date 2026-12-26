// world/venueground.ts - A VENUE'S GROUND LOOK: a venue whose floor is not the plain green of
// its base surface (Laguna Seka's dry golden California grass) lays one outlined zone over its
// whole floor, the base surface drawn with an existing look (render/ground/art.ts: 'wheat', the
// ripe gold). It is the last zone, so every trap, paddock, park and pad paints over it and wins
// first in the physics: the car drives on the base surface as before.
import { SURFACES } from "./surfaces.ts";
import { outlineZone } from "./venuetraps.ts";
import type { VenueSpec } from "./venue.ts";
import type { Zone } from "./types.ts";

/**
 * The zone that gives a venue's floor its look (none for a venue that sets no groundArt).
 * @param spec the venue
 * @param bounds the floor's box, m (the scenery's bounds)
 * @returns the zone in a list, or an empty list
 */
export function floorLookZones(spec: VenueSpec,
  bounds: { x0: number; y0: number; x1: number; y1: number }): Zone[] {
  if (!spec.groundArt) return [];
  const { x0, y0, x1, y1 } = bounds;
  const zone = outlineZone([[x0, y0], [x1, y0], [x1, y1], [x0, y1]],
    SURFACES[spec.base || 'grass']);
  zone.art = spec.groundArt;
  return [zone];
}
