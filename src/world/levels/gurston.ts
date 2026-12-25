// world/levels/gurston.ts - GURSTON FROWN (Gurston Down; ?moreclimbs; a working name, a parody: the
// owner picks), the small Wiltshire hill climb on the chalk downs above Broad Chalke: the real
// course traced from OpenStreetMap (venues/gurston.ts, tools/shelsleytrace.mjs --venue gurston) at
// FULL SIZE - 968 m (the event's ~970 m), 44.6 m up (a mean 4.6 %, steepest ~10 %), and it STARTS
// DOWNHILL: the first ~150 m fall ~2 m (the 25 m height data) before the climb begins. A right
// hairpin at ~460-540 m and a left after it. Built as Shelsley Squalls (shelsley.ts
// buildWoodedClimb), but open downland: a tree here and there, no woods across the map. Crowds at
// the hairpin and the left after it. What the player is meant to fail at: braking for the hairpin
// from the long run. North up.
import { buildWoodedClimb } from './shelsley.ts';
import { GURSTON_RISE, GURSTON_ROAD } from './venues/gurston.ts';
import type { Level } from '../types.ts';

// the spectators: m along the road, side (+1 the left), m past the edge, m long
const GURSTON_CROWDS: [number, number, number, number][] = [[498, -1, 12, 10], [596, 1, 12, 9]];

// the country: bare chalk downland - a tree here and there, no woods across the map
const GURSTON_WOODS = { density: 0.08, farWoods: false };

/**
 * Builds GURSTON DOWN (?moreclimbs; on first use: world/load.ts buildLevel).
 * @returns the level
 */
export function buildGurston(): Level {
  return buildWoodedClimb({ id: 'gurston-frown', name: 'Gurston Frown', road: GURSTON_ROAD,
    rises: GURSTON_RISE, crowds: GURSTON_CROWDS, woods: GURSTON_WOODS });
}
