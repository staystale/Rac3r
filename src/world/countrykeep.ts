// world/countrykeep.ts - WHAT THE COUNTRYSIDE STAYS OUT OF (?openedge): the level's own ground
// outside its floor - its lanes (a venue's unused circuit, pit and access roads), its zones and
// its lap's road - as boxes, so no field is laid over them and they read as the rest of the real
// place in the fields (world/countryside.ts cuts every field and lane back from these).
import { LEVEL } from './state.ts';
import type { Box } from './countryfields.ts';

// m a field keeps from a lane's or a road's edge, and from a zone's: the hedge and a gap
const CLEAR_M = 8;

/** A place, m. */
interface Pt { x: number; y: number }

/**
 * Whether a box lies wholly inside another.
 * @param inner the box
 * @param outer the other box
 * @returns true when inner is inside outer
 */
const isInside = (inner: Box, outer: Box): boolean => inner.x0 >= outer.x0 && inner.x1 <= outer.x1
  && inner.y0 >= outer.y0 && inner.y1 <= outer.y1;

/**
 * The boxes of the level's own ground that reach outside its floor: each segment of each lane,
 * each zone (turned ones by their circle), and each point of the lap's road outside the floor.
 * @param floor the floor's box, m
 * @returns the boxes, each grown by CLEAR_M
 */
export function levelGroundBoxes(floor: Box): Box[] {
  const boxes: Box[] = [];
  const take = (low: Pt, high: Pt, grow: number) => {
    const box = { x0: low.x - grow, y0: low.y - grow, x1: high.x + grow, y1: high.y + grow };
    if (!isInside(box, floor)) boxes.push(box);
  };
  for (const lane of LEVEL.lanes || []) {
    const half = lane.width / 2 + CLEAR_M;
    for (let i = 0; i + 1 < lane.pts.length; i++) {
      const start = lane.pts[i], end = lane.pts[i + 1];
      take({ x: Math.min(start[0], end[0]), y: Math.min(start[1], end[1]) },
        { x: Math.max(start[0], end[0]), y: Math.max(start[1], end[1]) }, half);
    }
  }
  for (const zone of LEVEL.zones || []) {
    const reach = (zone.rot ? Math.hypot(zone.w, zone.h) : Math.max(zone.w, zone.h)) / 2;
    take({ x: zone.x - reach, y: zone.y - reach }, { x: zone.x + reach, y: zone.y + reach },
      CLEAR_M);
  }
  const road = LEVEL.subtrack;
  for (const point of road ? road.pts : []) {
    take(point, point, road!.width / 2 + CLEAR_M);
  }
  return boxes;
}
