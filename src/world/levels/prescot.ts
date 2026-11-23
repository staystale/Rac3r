// world/levels/prescot.ts - PRESCOT FREE (?prescot; Prescott, owner 11-23: "go: hand-clean the
// line and build it with Shelsley's machinery"), the second English hill climb, under HILL
// CLIMBS: the real long course (1,127 yards) traced from OpenStreetMap (venues/prescot.ts,
// tools/shelsleytrace.mjs --venue prescot: its line hand-cleaned - OSM's ways overlap and double
// back at Ettore's) at FULL SIZE - 1028 m, 44.5 m up (a mean 4.3 %, steepest ~15 % over 100 m in
// the height data). Its corners: Orchard, a long left at ~120-220 m; ETTORE'S, a right-hand loop
// at ~280-340 m that comes back past its own way in; the PARDON hairpin (left) at ~470-520 m; the
// Semi-circle; the Esses at ~680-790 m; the long right to the finish. Built as Shelsley Squalls
// (world/levels/shelsley.ts buildWoodedClimb): the road fitted as curves, out of sight past both
// lines, the woods across the map, bales on each corner's outside, spectators at Pardon and the
// Esses. What the player is meant to fail at: the two hairpins' braking and the loop's exit. North
// up.
import { buildWoodedClimb } from './shelsley.ts';
import { PRESCOT_RISE, PRESCOT_ROAD } from './venues/prescot.ts';
import type { Level } from '../types.ts';

// the spectators: m along the road, side (+1 the left), m past the edge, m long - outside Pardon
// and the Esses
const PRESCOT_CROWDS: [number, number, number, number][] = [[500, -1, 12, 10],
  [770, -1, 12, 9]];

/**
 * Builds PRESCOT FREE (on first use: world/load.ts buildLevel).
 * @returns the level
 */
export function buildPrescot(): Level {
  return buildWoodedClimb({ id: 'prescot-free', name: 'Prescot Free', road: PRESCOT_ROAD,
    rises: PRESCOT_RISE, curves: true, woods: true, crowds: PRESCOT_CROWDS });
}
